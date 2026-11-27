
import { useState } from "react";
import { authService } from "../services/authService";
import "../styles/Register.css";

export default function Register({ onSwitchLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data = await authService.register({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      setSuccess(
        data.message ||
        "Account created successfully. You can sign in now."
      );

      setTimeout(onSwitchLogin, 700);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to create account."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="register-page">

      <div className="register-container">

        {/* LEFT SIDE - REGISTER FORM */}
        <section className="register-form-section">

          <div className="register-form-inner">

            {/* BRAND */}
            <div className="register-brand">
              <div className="register-brand-logo">
                <span>✦</span>
              </div>

              <div className="register-brand-text">
                <h1>
                  SkillBridge <span>AI</span>
                </h1>
                <p>Your AI-powered career companion</p>
              </div>
            </div>

            {/* HEADING */}
            <div className="register-heading">
              <span className="register-eyebrow">
                GET STARTED TODAY
              </span>

              <h2>Create Account</h2>

              <p>
                Start your journey towards a better career.
                Create your account and unlock your potential.
              </p>
            </div>

            {/* ERROR */}
            {error && (
              <div className="register-error" role="alert">
                <span className="register-message-icon">!</span>
                <span>{error}</span>
              </div>
            )}

            {/* SUCCESS */}
            {success && (
              <div className="register-success" role="status">
                <span className="register-message-icon">✓</span>
                <span>{success}</span>
              </div>
            )}

            {/* REGISTER FORM */}
            <form onSubmit={submit} className="register-form">

              <div className="register-field">
                <label htmlFor="register-name">
                  Full Name
                </label>

                <input
                  id="register-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  autoComplete="name"
                />
              </div>

              <div className="register-field">
                <label htmlFor="register-email">
                  Email Address
                </label>

                <input
                  id="register-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                />
              </div>

              <div className="register-field">
                <label htmlFor="register-password">
                  Password
                </label>

                <div className="register-password-wrapper">
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    minLength={8}
                    required
                    autoComplete="new-password"
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none">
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
                      <svg viewBox="0 0 24 24" fill="none">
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

                <small className="register-password-hint">
                  Password must contain at least 8 characters.
                </small>
              </div>

              <button
                type="submit"
                className="register-submit"
                disabled={loading}
              >
                {loading ? "Creating account..." : "Create Account"}

                {!loading && (
                  <span className="register-submit-arrow">→</span>
                )}
              </button>

            </form>

            {/* LOGIN NAVIGATION */}
            <div className="register-login-link">
              <span>Already have an account?</span>

              <button
                type="button"
                onClick={onSwitchLogin}
              >
                Sign In
              </button>
            </div>

            {/* FOOTER */}
            <div className="register-footer">
              <span>Secure Registration</span>
              <span className="register-footer-dot">•</span>
              <span>Powered by SkillBridge AI</span>
            </div>

          </div>
        </section>


        {/* RIGHT SIDE - CAREER VISUAL */}
        <section className="register-visual-section">

          <div className="register-visual-background">

            <div className="register-visual-glow register-glow-one"></div>
            <div className="register-visual-glow register-glow-two"></div>

            {/* TOP BADGE */}
            <div className="register-visual-top">
              <span className="register-visual-star">✦</span>
              YOUR NEXT CHAPTER BEGINS HERE
            </div>

            {/* CENTRAL CAREER GRAPHIC */}
            <div className="register-growth-visual">

              <div className="register-growth-orbit register-orbit-one"></div>
              <div className="register-growth-orbit register-orbit-two"></div>

              <div className="register-growth-center">
                <span>↗</span>
              </div>

              <div className="register-growth-node register-node-one">
                <span>01</span>
                <small>Learn</small>
              </div>

              <div className="register-growth-node register-node-two">
                <span>02</span>
                <small>Grow</small>
              </div>

              <div className="register-growth-node register-node-three">
                <span>03</span>
                <small>Achieve</small>
              </div>

              <div className="register-growth-line"></div>

            </div>

            {/* MESSAGE */}
            <div className="register-visual-message">

              <span>ONE PLATFORM. ENDLESS POSSIBILITIES.</span>

              <h2>
                Start Your
                <br />
                <span>Success Story.</span>
              </h2>

              <p>
                Learn new skills, prepare for interviews,
                explore opportunities and build the career
                you deserve with AI-powered guidance.
              </p>

            </div>

            {/* BOTTOM FEATURE */}
            <div className="register-visual-footer">

              <div className="register-feature">
                <span className="register-feature-icon">✧</span>
                <div>
                  <strong>AI Powered Learning</strong>
                  <small>Personalized career guidance</small>
                </div>
              </div>

              <div className="register-feature-divider"></div>

              <div className="register-feature">
                <span className="register-feature-icon">↗</span>
                <div>
                  <strong>Career Growth</strong>
                  <small>Build your future confidently</small>
                </div>
              </div>

            </div>

          </div>
        </section>

      </div>
    </div>
  );
}
