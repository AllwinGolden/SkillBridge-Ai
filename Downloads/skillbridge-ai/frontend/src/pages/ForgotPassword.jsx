
import { useEffect, useRef, useState } from "react";
import { authService } from "../services/authService";
import "../styles/ForgotPassword.css";

export default function ForgotPassword({ onBackToLogin }) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Toast notification state
  const [toast, setToast] = useState(null);
  const [toastLeaving, setToastLeaving] = useState(false);

  const toastTimer = useRef(null);
  const toastRemoveTimer = useRef(null);

  function clearMessages() {
    setMessage("");
    setError("");
  }

  function showToast(message, type = "success") {
    clearTimeout(toastTimer.current);
    clearTimeout(toastRemoveTimer.current);

    setToastLeaving(false);
    setToast({ message, type });

    toastTimer.current = setTimeout(() => {
      setToastLeaving(true);

      toastRemoveTimer.current = setTimeout(() => {
        setToast(null);
        setToastLeaving(false);
      }, 300);
    }, 3700);
  }

  useEffect(() => {
    return () => {
      clearTimeout(toastTimer.current);
      clearTimeout(toastRemoveTimer.current);
    };
  }, []);

  // STEP 1: REQUEST OTP
  async function requestOtp(e) {
    e.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const result = await authService.forgotPassword(email.trim());

      showToast(
        "Verification code sent successfully to your registered email.",
        "success"
      );

      setMessage("");
      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to request a verification code."
      );
    } finally {
      setLoading(false);
    }
  }

  // STEP 2: VERIFY OTP
  async function verifyOtp(e) {
    e.preventDefault();
    clearMessages();
    setLoading(true);

    try {
      const result = await authService.verifyOtp(
        email.trim(),
        otp.trim()
      );

      setResetToken(result.resetToken);
      setStep(3);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Invalid or expired verification code."
      );
    } finally {
      setLoading(false);
    }
  }

  // STEP 3: RESET PASSWORD
  async function resetPassword(e) {
    e.preventDefault();
    clearMessages();

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await authService.resetPassword(
        email.trim(),
        resetToken,
        newPassword
      );

      setMessage(result.message || "Password reset successfully.");
      setStep(4);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to reset password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="recovery-page">

      {/* TOP-RIGHT TOAST NOTIFICATION */}
      {toast && (
        <div
          className={`recovery-toast ${toast.type} ${
            toastLeaving ? "leaving" : ""
          }`}
          role="status"
          aria-live="polite"
        >
          <div className="recovery-toast-icon">
            {toast.type === "success" ? "✓" : "!"}
          </div>

          <div className="recovery-toast-content">
            <strong>
              {toast.type === "success" ? "Success" : "Notification"}
            </strong>

            <span>{toast.message}</span>
          </div>

          <div className="recovery-toast-progress"></div>
        </div>
      )}

      <section className="recovery-card">

        {/* BRAND */}
        <div className="recovery-brand">
          <div className="recovery-logo">S</div>
          <span>
            SkillBridge <strong>AI</strong>
          </span>
        </div>

        {/* PROGRESS */}
        <div className="recovery-progress">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className={`recovery-progress-step ${
                step >= item ? "active" : ""
              }`}
            >
              <span>
                {step > item || step === 4 ? "✓" : item}
              </span>

              <small>
                {item === 1
                  ? "Email"
                  : item === 2
                  ? "Verify"
                  : "Reset"}
              </small>
            </div>
          ))}
        </div>

        {/* STEP 1: EMAIL */}
        {step === 1 && (
          <>
            <div className="recovery-icon">✉</div>

            <h1>Forgot your password?</h1>

            <p className="recovery-subtitle">
              Enter your registered email and we'll send you
              a verification code.
            </p>

            <form onSubmit={requestOtp} className="recovery-form">
              <label htmlFor="recovery-email">
                Email address
              </label>

              <input
                id="recovery-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />

              <button type="submit" disabled={loading}>
                {loading
                  ? "Sending code..."
                  : "Send verification code"}
              </button>
            </form>
          </>
        )}

        {/* STEP 2: VERIFY OTP */}
        {step === 2 && (
          <>
            <div className="recovery-icon">✧</div>

            <h1>Check your email</h1>

            <p className="recovery-subtitle">
              Enter the 6-digit verification code sent to{" "}
              <strong>{email}</strong>.
            </p>

            <form onSubmit={verifyOtp} className="recovery-form">
              <label htmlFor="recovery-otp">
                Verification code
              </label>

              <input
                id="recovery-otp"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, ""))
                }
                placeholder="Enter 6-digit code"
                autoComplete="one-time-code"
                required
              />

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
              >
                {loading ? "Verifying..." : "Verify code"}
              </button>

              <button
                type="button"
                className="recovery-secondary"
                disabled={loading}
                onClick={() => {
                  setOtp("");
                  setStep(1);
                  clearMessages();
                }}
              >
                Change email address
              </button>
            </form>
          </>
        )}

        {/* STEP 3: NEW PASSWORD */}
        {step === 3 && (
          <>
            <div className="recovery-icon">♧</div>

            <h1>Create new password</h1>

            <p className="recovery-subtitle">
              Choose a strong password for your SkillBridge AI account.
            </p>

            <form onSubmit={resetPassword} className="recovery-form">
              <label htmlFor="new-password">
                New password
              </label>

              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                minLength={8}
                required
              />

              <label htmlFor="confirm-password">
                Confirm new password
              </label>

              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                placeholder="Re-enter new password"
                autoComplete="new-password"
                minLength={8}
                required
              />

              <button type="submit" disabled={loading}>
                {loading ? "Updating password..." : "Reset password"}
              </button>
            </form>
          </>
        )}

        {/* STEP 4: COMPLETED */}
        {step === 4 && (
          <div className="recovery-complete">
            <div className="recovery-success">✓</div>

            <h1>Password updated!</h1>

            <p className="recovery-subtitle">
              Your password has been changed successfully.
              You can now sign in with your new password.
            </p>

            <button onClick={onBackToLogin}>
              Back to sign in
            </button>
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <p className="recovery-error" role="alert">
            {error}
          </p>
        )}

        {/* NORMAL STATUS MESSAGE */}
        {message && step !== 4 && (
          <p className="recovery-message" role="status">
            {message}
          </p>
        )}

        {/* BACK BUTTON */}
        {step !== 4 && (
          <button
            type="button"
            className="recovery-back"
            onClick={onBackToLogin}
            disabled={loading}
          >
            ← Back to sign in
          </button>
        )}

        {/* FOOTER */}
        <p className="recovery-footer">
          Secure account recovery <span>•</span> SkillBridge AI
        </p>

      </section>
    </main>
  );
}
