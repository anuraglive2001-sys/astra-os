import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, DoorOpen, Eye, EyeOff, Moon, Sun } from "lucide-react";
import { AuthContext } from "./AuthContext.js";
import AssistantChat from "../components/AssistantChat.jsx";
import { isPublicSignupEnabled, supabase } from "../lib/supabase.js";

const authPanelWavePath =
  "M500 0 C500 22 470 38 470 60 C470 82 500 98 500 120 C500 142 530 158 530 180 C530 202 500 218 500 240 C500 262 470 278 470 300 C470 322 500 338 500 360 C500 382 530 398 530 420 C530 442 500 458 500 480 C500 502 470 518 470 540 C470 562 500 578 500 600 C500 622 530 638 530 660 C530 672 515 680 500 680 L1000 680 L1000 0 Z";
const authWaveSurfaceHorizontalPath =
  "M0 30 C20 30 40 50 60 50 C80 50 100 30 120 30 C140 30 160 50 180 50 C200 50 220 30 240 30 C260 30 280 50 300 50 C320 50 340 30 360 30 C380 30 400 50 420 50 C440 50 460 30 480 30 C500 30 520 50 540 50 C560 50 580 30 600 30 L600 30 Z";

async function fetchBusinessMemberships(userId) {
  try {
    const { data, error } = await supabase
      .from("business_members")
      .select("business_id, role, businesses!inner(id, name, slug)")
      .eq("user_id", userId);

    if (error) return { businesses: [], error };

    const businesses = (data || []).flatMap((membership) => {
      const business = Array.isArray(membership.businesses)
        ? membership.businesses[0]
        : membership.businesses;

      return business
        ? [{ ...business, role: membership.role }]
        : [];
    });

    return { businesses, error: null };
  } catch (error) {
    return {
      businesses: [],
      error: error instanceof Error
        ? error
        : new Error("Could not load business workspaces."),
    };
  }
}

function AuthFrame({
  children,
  mode,
  canRegister = false,
  canGuest = false,
  onEnterGuest,
  onToggleMode,
}) {
  const [dark, setDark] = useState(() => {
    try {
      const savedTheme = localStorage.getItem("astra-os-auth-theme-v2");
      return savedTheme === "light" ? false : true;
    } catch {
      return true;
    }
  });
  useEffect(() => {
    localStorage.setItem("astra-os-auth-theme-v2", dark ? "dark" : "light");
  }, [dark]);

  return (
    <main
      className={`auth-screen ${dark ? "auth-screen-dark" : ""}`}
      style={{ colorScheme: dark ? "dark" : "light" }}
    >
      <button
        aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
        className="auth-theme-toggle"
        onClick={() => setDark((value) => !value)}
        title={`Switch to ${dark ? "light" : "dark"} mode`}
        type="button"
      >
        {dark ? <Sun size={16} /> : <Moon size={16} />}
        <span>{dark ? "Light mode" : "Dark mode"}</span>
      </button>
      <section
        className={`auth-card ${mode ? `auth-card-split auth-card-${mode}` : ""}`}
      >
        {mode && (
          <aside className="auth-welcome-panel">
            <div className="auth-welcome-content">
              <span className="auth-welcome-kicker">ASTRA OS · BUSINESS CONTROL</span>
              <h2>
                {mode === "sign-in"
                  ? canRegister ? "New here?" : "Your workspace, in control."
                  : "Welcome back"}
              </h2>
              <p>
                {mode === "sign-in"
                  ? canRegister
                    ? "Create your account and bring your day-to-day operations together."
                    : "Sign in to continue to your business workspace."
                  : "Sign in to pick up where you left off and keep your business moving."}
              </p>
              {canRegister ? (
                <button
                  aria-label={mode === "sign-in" ? "Create an account" : "Sign in"}
                  className="auth-switch-button"
                  onClick={onToggleMode}
                  type="button"
                >
                  {mode === "sign-in" ? "Create an account" : "Back to sign in"}
                  <ArrowRight size={16} />
                </button>
              ) : (
                <span className="auth-welcome-note">
                  Account access is managed by your administrator.
                </span>
              )}
              <div className="auth-welcome-orbit" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            </div>
          </aside>
        )}
        <div className={`auth-form-panel ${mode ? "" : "auth-form-panel-single"}`}>
          <div className="auth-brand">
            <div className="brand-logo">A</div>
            <div>
              <b>ASTRA<span>OS</span></b>
              <small>BUSINESS CONTROL</small>
            </div>
          </div>
          {children}
          {canGuest && mode === "sign-in" && (
            <button
              aria-label="Continue as guest"
              className="guest-mode-button"
              onClick={onEnterGuest}
              type="button"
            >
              <DoorOpen size={19} aria-hidden="true" />
            </button>
          )}
          {mode && (
            <svg
              key={`${mode}-horizontal`}
              aria-hidden="true"
              className="auth-wave-surface auth-wave-surface-horizontal"
              preserveAspectRatio="none"
              viewBox="0 0 600 60"
            >
              <defs>
                <linearGradient id="astra-auth-wave-horizontal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#bd304a" />
                  <stop offset="100%" stopColor="#65182b" />
                </linearGradient>
              </defs>
              <path d={authWaveSurfaceHorizontalPath} fill="url(#astra-auth-wave-horizontal)" />
            </svg>
          )}
        </div>
        {mode && (
          <svg
            key={mode}
            aria-hidden="true"
            className="auth-panel-wave-background"
            preserveAspectRatio="none"
            viewBox="0 0 1000 680"
          >
            <defs>
              <linearGradient id="astra-auth-panel-red" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#d33b53" />
                <stop offset="56%" stopColor="#9f1d36" />
                <stop offset="100%" stopColor="#4b1725" />
              </linearGradient>
              <radialGradient id="astra-auth-panel-glow" cx="82%" cy="18%" r="62%">
                <stop offset="0%" stopColor="#ffa7ae" stopOpacity=".26" />
                <stop offset="100%" stopColor="#ffa7ae" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="astra-auth-panel-shade" cx="15%" cy="92%" r="70%">
                <stop offset="0%" stopColor="#611125" stopOpacity=".82" />
                <stop offset="100%" stopColor="#611125" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g transform={mode === "sign-up" ? "translate(1000 0) scale(-1 1)" : undefined}>
              <path d={authPanelWavePath} fill="url(#astra-auth-panel-red)" />
              <path d={authPanelWavePath} fill="url(#astra-auth-panel-glow)" />
              <path d={authPanelWavePath} fill="url(#astra-auth-panel-shade)" />
            </g>
          </svg>
        )}
      </section>
      <AssistantChat dark={dark} />
    </main>
  );
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [guestMode, setGuestMode] = useState(false);
  const [authLoading, setAuthLoading] = useState(Boolean(supabase));
  const [authError, setAuthError] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [canResendConfirmation, setCanResendConfirmation] = useState(false);
  const [authMode, setAuthMode] = useState("sign-in");
  const [authMethod, setAuthMethod] = useState("email");
  const [otpRequested, setOtpRequested] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [authForm, setAuthForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    otp: "",
  });
  const [authBusy, setAuthBusy] = useState(false);
  const [businessForm, setBusinessForm] = useState({ name: "", slug: "" });
  const [businessBusy, setBusinessBusy] = useState(false);
  const [businessError, setBusinessError] = useState("");
  const [businessState, setBusinessState] = useState({
    userId: null,
    businesses: [],
    loading: true,
    error: "",
  });
  const [businessReload, setBusinessReload] = useState(0);
  const [selectedBusinessId, setSelectedBusinessId] = useState(null);

  useEffect(() => {
    if (!supabase) return undefined;

    let active = true;
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        setAuthError("");
        setAuthMessage("");
        if (!nextSession) {
          setAuthMode("sign-in");
          setAuthMethod("email");
          setOtpRequested(false);
          setAuthForm((form) => ({ ...form, password: "", otp: "" }));
        }
        setSelectedBusinessId(null);
        setBusinessState({
          userId: nextSession?.user?.id || null,
          businesses: [],
          loading: Boolean(nextSession?.user?.id),
          error: "",
        });
      }
    );

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setAuthError(error.message);
        setSession(data.session);
        setAuthLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        setAuthError(error instanceof Error
          ? error.message
          : "Could not restore the existing session.");
        setAuthLoading(false);
      });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!supabase || !userId) return undefined;

    let active = true;
    fetchBusinessMemberships(userId).then(({ businesses, error }) => {
      if (!active) return;
      setBusinessState({
        userId,
        businesses,
        loading: false,
        error: error?.message || "",
      });
    });

    return () => {
      active = false;
    };
  }, [session?.user?.id, businessReload]);

  const signOut = useCallback(async () => {
    if (guestMode) {
      setGuestMode(false);
      return null;
    }
    if (!supabase) return null;
    try {
      const { error } = await supabase.auth.signOut();
      return error;
    } catch (error) {
      return error instanceof Error
        ? error
        : new Error("Unable to sign out. Please try again.");
    }
  }, [guestMode]);

  const handleSignOut = async () => {
    const error = await signOut();
    if (error) setAuthError(error.message);
  };

  const resendConfirmation = async () => {
    const email = authForm.email.trim();
    if (!email) {
      setAuthError("Enter your email address first.");
      return;
    }

    setAuthError("");
    setAuthMessage("");
    setAuthBusy(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: window.location.origin },
      });

      if (error) {
        setAuthError(error.message);
      } else {
        setAuthMessage("Confirmation email sent. Check your inbox and spam folder.");
      }
    } catch (error) {
      setAuthError(error instanceof Error
        ? error.message
        : "Could not resend the confirmation email.");
    } finally {
      setAuthBusy(false);
    }
  };

  const submitAuth = async (event) => {
    event.preventDefault();
    setAuthError("");
    setAuthMessage("");
    setCanResendConfirmation(false);
    if (authMode === "sign-up" && !isPublicSignupEnabled) {
      setAuthError("Public account creation is disabled. Ask an administrator for access.");
      return;
    }
    setAuthBusy(true);

    try {
      if (authMode === "sign-in" && authMethod === "phone") {
        const phone = authForm.phone.trim();

        if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
          setAuthError("Enter your mobile number in international format, for example +14155552671.");
          return;
        }

        if (!otpRequested) {
          const { error } = await supabase.auth.signInWithOtp({
            phone,
            options: { shouldCreateUser: isPublicSignupEnabled },
          });

          if (error) {
            setAuthError(error.message);
          } else {
            setOtpRequested(true);
            setAuthMessage(`A verification code was sent to ${phone}.`);
          }
          return;
        }

        const { error } = await supabase.auth.verifyOtp({
          phone,
          token: authForm.otp.trim(),
          type: "sms",
        });

        if (error) setAuthError(error.message);
      } else if (authMode === "sign-up") {
        const { data, error } = await supabase.auth.signUp({
          email: authForm.email.trim(),
          password: authForm.password,
          options: {
            data: { full_name: authForm.fullName.trim() },
            emailRedirectTo: window.location.origin,
          },
        });

        if (error) {
          setAuthError(error.message);
        } else if (!data.session) {
          setAuthMessage("Account created. Verify your email, then sign in.");
          setCanResendConfirmation(true);
          setAuthMode("sign-in");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authForm.email.trim(),
          password: authForm.password,
        });

        if (error) {
          if (
            error.code === "email_not_confirmed" ||
            error.message.toLowerCase().includes("email not confirmed")
          ) {
            setAuthError("Confirm your email before signing in. Check your inbox or resend the confirmation email below.");
            setCanResendConfirmation(true);
          } else {
            setAuthError(error.message);
          }
        }
      }
    } catch (error) {
      setAuthError(error instanceof Error
        ? error.message
        : "Authentication failed. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const createBusiness = async (event) => {
    event.preventDefault();
    setBusinessError("");
    setBusinessBusy(true);

    try {
      const { data: businessId, error: createError } = await supabase.rpc(
        "create_business",
        {
          p_name: businessForm.name.trim(),
          p_slug: businessForm.slug.trim().toLowerCase(),
        }
      );

      if (createError) {
        setBusinessError(createError.message);
        return;
      }

      const userId = session.user.id;
      const { businesses, error: membershipsError } =
        await fetchBusinessMemberships(userId);

      if (membershipsError) {
        setBusinessError(membershipsError.message);
        return;
      }

      setBusinessState({ userId, businesses, loading: false, error: "" });
      setSelectedBusinessId(businessId);
    } catch (error) {
      setBusinessError(error instanceof Error
        ? error.message
        : "Could not create the business workspace.");
    } finally {
      setBusinessBusy(false);
    }
  };

  const isDemo = !supabase || guestMode;
  const userId = session?.user?.id || null;
  const businessStateIsCurrent = businessState.userId === userId;
  const businesses = businessStateIsCurrent ? businessState.businesses : [];
  const activeBusiness = businesses.find(
    (business) => business.id === selectedBusinessId
  ) || (businesses.length === 1 ? businesses[0] : null);
  const businessLoading = Boolean(userId) && (
    !businessStateIsCurrent || businessState.loading
  );

  const selectBusiness = (businessId) => {
    setSelectedBusinessId(businessId);
  };

  const switchBusiness = useCallback(() => setSelectedBusinessId(null), []);

  const contextValue = useMemo(() => ({
    isDemo,
    isGuest: guestMode,
    isAuthenticated: Boolean(session),
    businessId: activeBusiness?.id || null,
    businessName: activeBusiness?.name || "ASTRA TECH",
    businessRole: guestMode
      ? "Developer guest"
      : activeBusiness?.role || (isDemo ? "Demo workspace" : ""),
    canSwitchBusiness: businesses.length > 1,
    signOut,
    switchBusiness,
  }), [
    isDemo,
    guestMode,
    session,
    activeBusiness,
    businesses.length,
    signOut,
    switchBusiness,
  ]);

  if (isDemo) {
    return (
      <AuthContext.Provider value={contextValue}>
        {children}
      </AuthContext.Provider>
    );
  }

  if (authLoading) {
    return (
      <AuthFrame>
        <p className="auth-message" role="status">Checking your session…</p>
      </AuthFrame>
    );
  }

  if (!session) {
    return (
      <AuthFrame
        mode={authMode}
        canRegister={isPublicSignupEnabled && authMethod === "email"}
        canGuest={import.meta.env.DEV}
        onEnterGuest={() => {
          setAuthForm((form) => ({ ...form, password: "", otp: "" }));
          setAuthError("");
          setAuthMessage("");
          setGuestMode(true);
        }}
        onToggleMode={() => {
          setAuthError("");
          setAuthMessage("");
          setCanResendConfirmation(false);
          setAuthMode((mode) => mode === "sign-in" ? "sign-up" : "sign-in");
        }}
      >
        <div className="auth-heading">
          <h1>{authMode === "sign-in" ? "Sign in to ASTRA OS" : "Create your account"}</h1>
          <p>Use your ASTRA OS account to continue.</p>
        </div>

        {authError && <p className="auth-error" role="alert">{authError}</p>}
        {authMessage && <p className="auth-message" role="status">{authMessage}</p>}

        {authMode === "sign-in" && (
          <div className="auth-method-tabs" role="group" aria-label="Sign-in method">
            <button
              className={authMethod === "email" ? "active" : ""}
              onClick={() => {
                setAuthMethod("email");
                setOtpRequested(false);
                setAuthForm((form) => ({ ...form, otp: "" }));
                setAuthError("");
                setAuthMessage("");
              }}
              aria-pressed={authMethod === "email"}
              type="button"
            >
              Email &amp; password
            </button>
            <button
              className={authMethod === "phone" ? "active" : ""}
              onClick={() => {
                setAuthMethod("phone");
                setOtpRequested(false);
                setAuthForm((form) => ({ ...form, otp: "" }));
                setAuthError("");
                setAuthMessage("");
              }}
              aria-pressed={authMethod === "phone"}
              type="button"
            >
              Mobile OTP
            </button>
          </div>
        )}

        <form className="auth-form" onSubmit={submitAuth}>
          {authMode === "sign-up" && authMethod === "email" && (
            <label>
              Full name
              <input
                autoComplete="name"
                required
                value={authForm.fullName}
                onChange={(event) => setAuthForm((form) => ({
                  ...form,
                  fullName: event.target.value,
                }))}
              />
            </label>
          )}
          {authMethod === "email" ? (
            <>
              <label>
                Email
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={authForm.email}
                  onChange={(event) => setAuthForm((form) => ({
                    ...form,
                    email: event.target.value,
                  }))}
                />
              </label>
              <label>
                Password
                <div className="auth-password-field">
                  <input
                    type={passwordVisible ? "text" : "password"}
                    autoComplete={authMode === "sign-in" ? "current-password" : "new-password"}
                    minLength={8}
                    required
                    value={authForm.password}
                    onChange={(event) => setAuthForm((form) => ({
                      ...form,
                      password: event.target.value,
                    }))}
                  />
                  <button
                    aria-label={passwordVisible ? "Hide password" : "Show password"}
                    aria-pressed={passwordVisible}
                    className="auth-password-toggle"
                    onClick={() => setPasswordVisible((visible) => !visible)}
                    title={passwordVisible ? "Hide password" : "Show password"}
                    type="button"
                  >
                    {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {authMode === "sign-up" && <small>Use at least 8 characters.</small>}
              </label>
            </>
          ) : (
            <>
              <label>
                Mobile number
                <input
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  pattern="\+[1-9]\d{7,14}"
                  placeholder="+14155552671"
                  required
                  disabled={otpRequested}
                  value={authForm.phone}
                  onChange={(event) => setAuthForm((form) => ({
                    ...form,
                    phone: event.target.value,
                  }))}
                />
                <small>Use international format, including the country code.</small>
              </label>
              {otpRequested && (
                <>
                  <label>
                    Verification code
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      value={authForm.otp}
                      onChange={(event) => setAuthForm((form) => ({
                        ...form,
                        otp: event.target.value,
                      }))}
                    />
                  </label>
                  <button
                    className="auth-mode-toggle"
                    onClick={() => {
                      setOtpRequested(false);
                      setAuthForm((form) => ({ ...form, otp: "" }));
                      setAuthError("");
                      setAuthMessage("");
                    }}
                    type="button"
                  >
                    Change mobile number
                  </button>
                </>
              )}
            </>
          )}
          <button className="btn btn-primary full-width" disabled={authBusy} type="submit">
            {authBusy
              ? "Please wait…"
              : authMethod === "phone"
                ? otpRequested ? "Verify code" : "Send verification code"
                : authMode === "sign-in" ? "Sign in" : "Create account"}
          </button>
        </form>

        {canResendConfirmation && authMode === "sign-in" && authMethod === "email" && (
          <button
            className="auth-mode-toggle"
            disabled={authBusy}
            onClick={resendConfirmation}
            type="button"
          >
            {authBusy ? "Sending confirmation…" : "Resend confirmation email"}
          </button>
        )}

      </AuthFrame>
    );
  }

  if (businessLoading) {
    return (
      <AuthFrame>
        <p className="auth-message" role="status">Loading your business workspaces…</p>
      </AuthFrame>
    );
  }

  if (businessState.error) {
    return (
      <AuthFrame>
        <div className="auth-heading">
          <h1>Workspace unavailable</h1>
          <p>ASTRA OS could not load your business memberships.</p>
        </div>
        <p className="auth-error" role="alert">{businessState.error}</p>
        <button
          className="btn btn-primary full-width"
          onClick={() => {
            setBusinessState((state) => ({ ...state, loading: true, error: "" }));
            setBusinessReload((version) => version + 1);
          }}
          type="button"
        >
          Try again
        </button>
        <button className="auth-mode-toggle" onClick={handleSignOut} type="button">
          Sign out
        </button>
      </AuthFrame>
    );
  }

  if (!activeBusiness && businesses.length > 0) {
    return (
      <AuthFrame>
        <div className="auth-heading">
          <h1>Select a workspace</h1>
          <p>Choose the business you want to manage.</p>
        </div>
        <div className="workspace-options">
          {businesses.map((business) => (
            <button
              className="workspace-option"
              key={business.id}
              onClick={() => selectBusiness(business.id)}
              type="button"
            >
              <b>{business.name}</b>
              <small>{business.role.replaceAll("_", " ")}</small>
            </button>
          ))}
        </div>
        <button className="auth-mode-toggle" onClick={handleSignOut} type="button">
          Sign out
        </button>
      </AuthFrame>
    );
  }

  if (!activeBusiness) {
    return (
      <AuthFrame>
        <div className="auth-heading">
          <h1>Create a business workspace</h1>
          <p>Your account is ready. Set up the first business workspace.</p>
        </div>
        {businessError && <p className="auth-error" role="alert">{businessError}</p>}
        <form className="auth-form" onSubmit={createBusiness}>
          <label>
            Business name
            <input
              required
              minLength={2}
              maxLength={120}
              value={businessForm.name}
              onChange={(event) => {
                const name = event.target.value;
                setBusinessForm((form) => ({
                  name,
                  slug: form.slug || name.toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, ""),
                }));
              }}
            />
          </label>
          <label>
            Workspace slug
            <input
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              value={businessForm.slug}
              onChange={(event) => setBusinessForm((form) => ({
                ...form,
                slug: event.target.value.toLowerCase(),
              }))}
            />
            <small>Lowercase letters and numbers separated by single hyphens.</small>
          </label>
          <button className="btn btn-primary full-width" disabled={businessBusy} type="submit">
            {businessBusy ? "Creating workspace…" : "Create workspace"}
          </button>
        </form>
        <button className="auth-mode-toggle" onClick={handleSignOut} type="button">
          Sign out
        </button>
      </AuthFrame>
    );
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

