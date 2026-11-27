
import { useState } from "react";
import { authService } from "../services/authService";

export default function ChangePassword({ onBack, onForgotPassword }) { 
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("New password must be different from the current password.");
      return;
    }

    setLoading(true);

    try {
      const result = await authService.changePassword(
        currentPassword,
        newPassword
      );

      setSuccess(result.message || "Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to change password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="change-password-page">
      <div className="change-password-card">
        <button
          type="button"
          className="change-password-back"
          onClick={onBack}
        >
          ← Back to Account Details
        </button>

        <div className="change-password-icon">🔐</div>

        <h1>Change Password</h1>
        <p className="change-password-subtitle">
          Keep your SkillBridge AI account secure with a strong password.
        </p>

        {error && (
          <div className="change-password-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="change-password-success" role="status">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="change-password-field">
            <label htmlFor="current-password">Current Password</label>
            <input
              id="current-password"
              type={showPasswords ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              autoComplete="current-password"
              required
            />
          </div>

          <div className="change-password-field">
            <label htmlFor="new-password-change">New Password</label>
            <input
              id="new-password-change"
              type={showPasswords ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password (min. 8 characters)"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div className="change-password-field">
            <label htmlFor="confirm-password-change">
              Confirm New Password
            </label>
            <input
              id="confirm-password-change"
              type={showPasswords ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <label className="change-password-show">
            <input
              type="checkbox"
              checked={showPasswords}
              onChange={(e) => setShowPasswords(e.target.checked)}
            />
            Show passwords
          </label>

          <button
            type="submit"
            className="change-password-submit"
            disabled={loading}
          >
            {loading ? "Updating password..." : "Update Password"}
          </button>

<p className="change-password-forgot">
  Forgot your current password?{" "}
  <button
    type="button"
    onClick={onForgotPassword}
    disabled={loading}
  >
    Reset it using email OTP
  </button>
</p>

        </form>
      </div>
    </div>
  );
}
