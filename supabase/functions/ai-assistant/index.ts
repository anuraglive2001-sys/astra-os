type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const corsHeaders = (origin: string | null) => ({
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Origin": origin || "*",
  "Cache-Control": "no-store",
  "Content-Type": "application/json; charset=utf-8",
  "Vary": "Origin",
});

const jsonResponse = (
  body: Record<string, unknown>,
  status: number,
  origin: string | null,
) => new Response(JSON.stringify(body), {
  status,
  headers: corsHeaders(origin),
});

function isAllowedOrigin(origin: string | null) {
  if (!origin) return true;

  const configuredOrigins = Deno.env.get("ALLOWED_ORIGINS");
  if (configuredOrigins) {
    return configuredOrigins
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean)
      .includes(origin);
  }

  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

function parseMessages(input: unknown): ChatMessage[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > 12) {
    return null;
  }

  const messages: ChatMessage[] = [];
  let totalCharacters = 0;

  for (const item of input) {
    if (
      !item ||
      (item.role !== "user" && item.role !== "assistant") ||
      typeof item.content !== "string"
    ) {
      return null;
    }

    const content = item.content.trim();
    if (!content || content.length > 2_000) return null;
    totalCharacters += content.length;
    if (totalCharacters > 8_000) return null;

    const previous = messages[messages.length - 1];
    if (previous?.role === item.role) {
      previous.content = `${previous.content}\n${content}`;
    } else {
      messages.push({ role: item.role, content });
    }
  }

  if (messages[0]?.role !== "user" || messages[messages.length - 1]?.role !== "user") {
    return null;
  }

  return messages;
}

async function hashIp(ip: string, key: string) {
  const bytes = new TextEncoder().encode(`${key}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");

  if (!isAllowedOrigin(origin)) {
    return jsonResponse({ error: "This application origin is not allowed." }, 403, null);
  }

  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders(origin) });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Use POST to send a chat message." }, 405, origin);
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 20_000) {
    return jsonResponse({ error: "The message is too large." }, 413, origin);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Request body must be valid JSON." }, 400, origin);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse({ error: "Request body must contain a messages array." }, 400, origin);
  }

  const messages = parseMessages((body as { messages?: unknown }).messages);
  if (!messages) {
    return jsonResponse({
      error: "Send up to 12 user/assistant messages, with no message over 2,000 characters.",
    }, 400, origin);
  }

  const geminiApiKey = Deno.env.get("GEMINI_API_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!geminiApiKey || !supabaseUrl || !serviceRoleKey) {
    return jsonResponse({
      error: "The AI assistant is not configured. Set its Supabase function secrets first.",
    }, 503, origin);
  }

  const ip = request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  let quotaResponse: Response;
  try {
    const ipHash = await hashIp(ip, geminiApiKey);
    quotaResponse = await fetch(
      `${supabaseUrl}/rest/v1/rpc/consume_ai_assistant_quota`,
      {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ p_ip_hash: ipHash }),
      },
    );
  } catch {
    return jsonResponse({ error: "Could not check the assistant usage limit." }, 503, origin);
  }

  if (!quotaResponse.ok) {
    return jsonResponse({ error: "Assistant rate limiting is not configured correctly." }, 503, origin);
  }

  let withinQuota: unknown;
  try {
    withinQuota = await quotaResponse.json();
  } catch {
    return jsonResponse({ error: "The assistant usage limit returned an invalid response." }, 503, origin);
  }
  if (withinQuota !== true) {
    return jsonResponse({
      error: "This network has reached its limit of 20 assistant messages per hour. Try again later.",
    }, 429, origin);
  }

  const model = Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";
  const geminiContents = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);

  let geminiResponse: Response;
  try {
    geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiApiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are ASTRA OS AI Assistant. Help with general questions and explain how to use ASTRA OS. Reply in the language the user uses. You cannot see or control the user's dashboard, accounts, or records, so never claim that you can. Never request passwords, one-time codes, API keys, payment card details, or other secrets. Remind users not to share sensitive information when relevant.",
            }],
          },
          contents: geminiContents,
          generationConfig: { maxOutputTokens: 900, temperature: 0.6 },
        }),
        signal: controller.signal,
      },
    );
  } catch {
    return jsonResponse({ error: "Could not reach Gemini. Check the AI service and try again." }, 502, origin);
  } finally {
    clearTimeout(timeout);
  }

  if (!geminiResponse.ok) {
    if (geminiResponse.status === 429) {
      return jsonResponse({ error: "Gemini is busy or its quota was reached. Try again later." }, 429, origin);
    }
    if (geminiResponse.status === 401 || geminiResponse.status === 403) {
      return jsonResponse({ error: "Gemini rejected its API key. Check the Supabase GEMINI_API_KEY secret." }, 503, origin);
    }
    return jsonResponse({ error: `Gemini returned an error (${geminiResponse.status}).` }, 502, origin);
  }

  let result: {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  try {
    result = await geminiResponse.json();
  } catch {
    return jsonResponse({ error: "Gemini returned an unreadable response." }, 502, origin);
  }

  const reply = result.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  if (!reply) {
    return jsonResponse({ error: "Gemini did not return a response. Rephrase and try again." }, 502, origin);
  }

  return jsonResponse({ reply }, 200, origin);
});
