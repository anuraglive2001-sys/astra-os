import { useEffect, useRef, useState } from "react";
import {
  Bot, LoaderCircle, MessageSquarePlus, Mic, MicOff, Send, X,
} from "lucide-react";
import { supabase } from "../lib/supabase.js";

const assistantImage = "/chatbot-robot.png";
const quickPrompts = [
  "Help me get started",
  "How do I create a booking?",
  "How do I add a provider?",
];

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "The assistant could not respond.";
}

export default function AssistantChat({ dark = false }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceLanguage, setVoiceLanguage] = useState("hi-IN");
  const recognitionRef = useRef(null);
  const endOfMessagesRef = useRef(null);
  const textareaRef = useRef(null);

  const speechRecognitionAvailable = typeof window !== "undefined" && Boolean(
    window.SpeechRecognition || window.webkitSpeechRecognition
  );

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy, error, open]);

  useEffect(() => () => {
    recognitionRef.current?.abort();
  }, []);

  const stopListening = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
  };

  const startNewChat = () => {
    if (busy) return;
    if (listening) stopListening();
    setMessages([]);
    setDraft("");
    setError("");
  };

  const selectPrompt = (prompt) => {
    setDraft(prompt);
    setError("");
    textareaRef.current?.focus();
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Voice input is not supported in this browser. Try a recent version of Chrome or Edge.");
      return;
    }

    setError("");
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = voiceLanguage;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results[event.resultIndex]?.[0]?.transcript?.trim();
        if (transcript) {
          setDraft((current) => `${current.trim()}${current.trim() ? " " : ""}${transcript}`);
        }
      };
      recognition.onerror = (event) => {
        setError(event.error === "not-allowed"
          ? "Microphone access is blocked. Allow microphone access in your browser settings."
          : `Voice input failed: ${event.error}.`);
        setListening(false);
      };
      recognition.onend = () => {
        recognitionRef.current = null;
        setListening(false);
      };
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch (recognitionError) {
      recognitionRef.current = null;
      setListening(false);
      setError(getErrorMessage(recognitionError));
    }
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || busy) return;

    if (!supabase) {
      setError("Connect Supabase and deploy the AI assistant function before sending messages.");
      return;
    }

    const userMessage = { role: "user", content };
    const previousHistory = messages.slice(-11);
    while (previousHistory.length && previousHistory[0].role !== "user") {
      previousHistory.shift();
    }
    const requestMessages = [...previousHistory, userMessage];
    const nextMessages = [...messages, userMessage].slice(-24);
    setMessages(nextMessages);
    setDraft("");
    setError("");
    setBusy(true);

    try {
      const { data, error: invokeError } = await supabase.functions.invoke(
        "ai-assistant",
        { body: { messages: requestMessages } }
      );

      if (invokeError) {
        let message = invokeError.message;
        if (invokeError.context instanceof Response) {
          try {
            const details = await invokeError.context.clone().json();
            if (typeof details.error === "string") message = details.error;
          } catch {
            message = invokeError.message;
          }
        }
        throw new Error(message);
      }

      if (typeof data?.reply !== "string" || !data.reply.trim()) {
        throw new Error("The assistant returned an empty response. Please try again.");
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.reply.trim() },
      ].slice(-24));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`assistant-widget ${dark ? "assistant-widget-dark" : ""} ${open ? "assistant-open" : ""}`}>
      {open && (
        <section
          aria-label="ASTRA AI assistant"
          aria-modal="false"
          className="assistant-panel"
          role="dialog"
        >
          <header className="assistant-header">
            <div className="assistant-header-avatar">
              <Bot size={21} aria-hidden="true" />
            </div>
            <div>
              <h2>ASTRA AI</h2>
              <span><span className="assistant-brand-dot" />Your ASTRA OS guide</span>
            </div>
            <button
              aria-label="Start a new chat"
              className="assistant-new-chat"
              disabled={busy || (!messages.length && !draft && !error)}
              onClick={startNewChat}
              title="New chat"
              type="button"
            >
              <MessageSquarePlus size={16} />
            </button>
            <button
              aria-label="Close assistant"
              className="assistant-close"
              onClick={() => {
                if (listening) stopListening();
                setOpen(false);
              }}
              type="button"
            >
              <X size={18} />
            </button>
          </header>

          <div className="assistant-messages" aria-live="polite">
            {!messages.length && (
              <div className="assistant-welcome">
                <div className="assistant-welcome-icon"><Bot size={22} /></div>
                <b>Your ASTRA copilot is ready</b>
                <p>Ask how to use ASTRA OS or choose a quick question below. I can’t view your business records.</p>
                <div className="assistant-suggestions" aria-label="Suggested questions">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => selectPrompt(prompt)}
                      type="button"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
                <small>
                  Messages are sent to Gemini and aren’t saved by this app. Never share passwords, OTPs, API keys or payment details.
                </small>
              </div>
            )}
            {messages.map((message, index) => (
              <div
                className={`assistant-message-row assistant-message-row-${message.role}`}
                key={`${message.role}-${index}`}
              >
                {message.role === "assistant" && (
                  <span className="assistant-message-avatar" aria-hidden="true">
                    <Bot size={14} />
                  </span>
                )}
                <div className={`assistant-message assistant-message-${message.role}`}>
                  {message.content}
                </div>
              </div>
            ))}
            {busy && (
              <div className="assistant-typing" role="status">
                <LoaderCircle size={16} /> ASTRA is thinking…
              </div>
            )}
            {error && <p className="assistant-error" role="alert">{error}</p>}
            <div ref={endOfMessagesRef} />
          </div>

          <form className="assistant-compose" onSubmit={sendMessage}>
            <textarea
              aria-label="Message the AI assistant"
              maxLength={2000}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Ask anything…"
              rows={2}
              ref={textareaRef}
              value={draft}
            />
            <div className="assistant-compose-actions">
              <label className="assistant-language">
                <span>Voice</span>
                <select
                  aria-label="Voice input language"
                  onChange={(event) => setVoiceLanguage(event.target.value)}
                  value={voiceLanguage}
                >
                  <option value="hi-IN">Hindi</option>
                  <option value="en-IN">English</option>
                </select>
              </label>
              <div className="assistant-compose-buttons">
                <button
                  aria-label={listening ? "Stop voice input" : "Start voice input"}
                  className={`assistant-icon-button ${listening ? "is-listening" : ""}`}
                  disabled={!speechRecognitionAvailable || busy}
                  onClick={listening ? stopListening : startListening}
                  title={speechRecognitionAvailable
                    ? listening ? "Stop voice input" : "Start voice input"
                    : "Voice input is not supported in this browser"}
                  type="button"
                >
                  {listening ? <MicOff size={17} /> : <Mic size={17} />}
                </button>
                <button
                  aria-label="Send message"
                  className="assistant-send"
                  disabled={!draft.trim() || busy}
                  type="submit"
                >
                  {busy ? <LoaderCircle size={17} /> : <Send size={17} />}
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      <button
        aria-expanded={open}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
        className="assistant-launcher"
        onClick={() => setOpen((value) => !value)}
        title="Ask ASTRA AI"
        type="button"
      >
        <span className="assistant-spaceship" aria-hidden="true">
          <span className="assistant-ship-wing assistant-ship-wing-left" />
          <span className="assistant-ship-wing assistant-ship-wing-right" />
          <span className="assistant-ship-engine" />
          <span className="assistant-ship-body">
            <span className="assistant-ship-window">
              <img src={assistantImage} alt="" />
            </span>
            <span className="assistant-ship-glint" />
          </span>
        </span>
        <span className="assistant-droid" aria-hidden="true">
          <img src={assistantImage} alt="" />
          <span className="assistant-droid-legs">
            <span className="assistant-droid-leg assistant-droid-leg-left" />
            <span className="assistant-droid-leg assistant-droid-leg-right" />
          </span>
        </span>
        <span className="assistant-brand-dot assistant-launcher-dot" aria-hidden="true" />
      </button>
    </div>
  );
}
