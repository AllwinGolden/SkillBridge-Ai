import { useState } from "react";
import api from "../api/axios";

export default function Settings({ userName, userEmail, onProfileUpdated }) {
  const [name, setName] = useState(userName || "");
  const [email, setEmail] = useState(userEmail || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function save(e) {
    e.preventDefault(); setError(""); setSuccess("");
    const userId = localStorage.getItem("userId");
    if (!userId) { setError("Your user ID is missing. Please sign out and sign in again."); return; }
    setSaving(true);
    try {
      const response = await api.put(`/auth/users/${userId}`, { name: name.trim(), email: email.trim() });
      const data = response.data || {};
      const savedName = data.name || name.trim();
      const savedEmail = data.email || email.trim();
      localStorage.setItem("userName", savedName);
      localStorage.setItem("userEmail", savedEmail);
      onProfileUpdated({ name: savedName, email: savedEmail });
      setSuccess(data.message || "Profile updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || err.message || "Could not update profile.");
    } finally { setSaving(false); }
  }

  return <section className="settings-page"><div className="page-heading"><p className="eyebrow">ACCOUNT PREFERENCES</p><h1>Settings</h1><p>Manage the profile details associated with your account.</p></div><form className="settings-panel panel" onSubmit={save}><div className="form-group"><label htmlFor="settings-name">Full name</label><input id="settings-name" value={name} onChange={(e) => setName(e.target.value)} required /></div><div className="form-group"><label htmlFor="settings-email">Email address</label><input id="settings-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>{error && <div className="error-message" role="alert">{error}</div>}{success && <div className="success-message" role="status">{success}</div>}<button className="primary-action" type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button><p className="muted-copy">Password changes are not included on this screen.</p></form></section>;
}
