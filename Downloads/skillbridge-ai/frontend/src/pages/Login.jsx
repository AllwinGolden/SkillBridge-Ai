
import { useState } from "react";
import { authService } from "../services/authService";
import "../styles/Login.css";

export default function Login({
  onLogin,
  onSwitchRegister,
  onForgotPassword,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await authService.login({ email, password });
      onLogin(user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to sign in."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">

        {/* LEFT SIDE - VISUAL PANEL */}
        <section className="login-visual-section">
          <div className="login-visual-background">

            <div className="login-glow login-glow-one"></div>
            <div className="login-glow login-glow-two"></div>

            <div className="login-orbit login-orbit-one"></div>
            <div className="login-orbit login-orbit-two"></div>

            <div className="login-visual-content">

              <div className="login-visual-badge">
                <span className="login-online-dot"></span>
                YOUR CAREER JOURNEY STARTS HERE
              </div>

              <div className="login-visual-symbol">
                <div className="login-symbol-ring">
                  <div className="login-symbol-core">
                    <span>✦</span>
                  </div>
                </div>

                <div className="login-floating-card login-float-top">
                  <span>✧</span>
                  AI Powered
                </div>

                <div className="login-floating-card login-float-bottom">
                  <span>↗</span>
                  Career Growth
                </div>
              </div>

              <div className="login-visual-message">
                <span>YOUR FUTURE, REIMAGINED</span>

                <h2>
                  Build Skills.
                  <br />
                  <span>Bridge Dreams.</span>
                </h2>

                <p>
                  Discover your potential, strengthen your skills,
                  and move closer to the career you've always wanted.
                </p>
              </div>

              <div className="login-visual-pagination">
                <span className="active"></span>
                <span></span>
                <span></span>
              </div>

            </div>
          </div>
        </section>


        {/* RIGHT SIDE - LOGIN FORM */}
        <section className="login-form-section">

          <div className="login-form-inner">

            {/* BRAND */}
            <div className="login-brand">
              <div className="login-brand-logo">
                <span>✦</span>
              </div>

              <div className="login-brand-text">
                <h1>
                  SkillBridge <span>AI</span>
                </h1>
                <p>Your AI-powered career companion</p>
              </div>
            </div>


            {/* WELCOME */}
            <div className="login-heading">
              <span className="login-eyebrow">
                WELCOME BACK
              </span>

              <h2>Hello Again!</h2>

              <p>
                Sign in to continue your journey.
                Your next career opportunity starts here.
              </p>
            </div>


            {/* ERROR */}
            {error && (
              <div className="login-error" role="alert">
                <span className="login-error-icon">!</span>
                <span>{error}</span>
              </div>
            )}


            {/* LOGIN FORM */}
            <form onSubmit={submit} className="login-form">

              <div className="login-field">
                <label htmlFor="login-email">
                  Email Address
                </label>

                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                />
              </div>


              <div className="login-field">
                <label htmlFor="login-password">
                  Password
                </label>

                <div className="login-password-wrapper">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 3L21 21"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                        <path
                          d="M10.6 10.7A2 2 0 0013.3 13.4"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                        <path
                          d="M9.9 5.2A10.8 10.8 0 0112 5c5.2 0 8.5 4.5 9.5 6.3a1.4 1.4 0 010 1.4 15 15 0 01-3.1 3.7"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                        <path
                          d="M6.2 6.3A15 15 0 002.5 11.3a1.4 1.4 0 000 1.4C3.5 14.5 6.8 19 12 19c1.1 0 2.1-.2 3-.6"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinejoin="round"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="2.7"
                          stroke="currentColor"
                          strokeWidth="1.8"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>


              <div className="login-forgot-row">
                <button
                  type="button"
                  onClick={onForgotPassword}
                >
                  Forgot password?
                </button>
              </div>


              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}

                {!loading && (
                  <span className="login-submit-arrow">→</span>
                )}
              </button>

            </form>


            {/* REGISTER */}
            <div className="login-register">
              <span>Don't have an account?</span>

              <button
                type="button"
                onClick={onSwitchRegister}
              >
                Create Account
              </button>
            </div>


            {/* BOTTOM FOOTER */}
            <div className="login-footer">
              <span>Secure Access</span>
              <span className="login-footer-dot">•</span>
              <span>Powered by SkillBridge AI</span>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}
