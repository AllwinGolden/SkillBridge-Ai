
import { useEffect, useState } from "react";
import "../styles/Account.css";

export default function EditProfile({
  userName,
  userEmail,
  profileImage,
  onSave,
  onCancel,
}) {
  const [name, setName] = useState(userName || "");
  const [email] = useState(userEmail || "");
  const [photo, setPhoto] = useState(profileImage || "");
  const [error, setError] = useState("");

  useEffect(() => {
    setName(userName || "");
    setPhoto(profileImage || "");
  }, [userName, profileImage]);

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose a valid image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image must be smaller than 2 MB.");
      return;
    }

    setError("");
    const reader = new FileReader();

    reader.onload = () => {
      setPhoto(String(reader.result));
    };

    reader.onerror = () => {
      setError("Unable to read this image. Please try again.");
    };

    reader.readAsDataURL(file);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Name cannot be empty.");
      return;
    }

    onSave({ name: trimmedName, email, profileImage: photo });
  }

  return (
    <div className="account-page">
      <div className="account-heading">
        <div>
          <p className="account-eyebrow">YOUR ACCOUNT</p>
          <h1>Edit Profile</h1>
          <p className="account-subtitle">
            Update your name and profile photo.
          </p>
        </div>
      </div>

      <form className="account-edit-card" onSubmit={handleSubmit}>
        <div className="account-edit-photo">
          {photo ? (
            <img src={photo} alt="Profile preview" />
          ) : (
            <div className="account-edit-photo-fallback">
              {(name.trim()[0] || "U").toUpperCase()}
            </div>
          )}

          <label className="account-secondary-button account-upload-label">
            Upload Photo
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              hidden
            />
          </label>

          {photo && (
            <button
              type="button"
              className="account-remove-photo"
              onClick={() => setPhoto("")}
            >
              Remove photo
            </button>
          )}
        </div>

        <div className="account-edit-field">
          <label htmlFor="profileName">Full Name</label>
          <input
            id="profileName"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter your full name"
            maxLength={100}
            required
          />
        </div>

        <div className="account-edit-field">
          <label htmlFor="profileEmail">Email Address</label>
          <input
            id="profileEmail"
            type="email"
            value={email}
            readOnly
          />
          <small>Email editing is not enabled yet.</small>
        </div>

        {error && <p className="account-edit-error">{error}</p>}

        <div className="account-edit-actions">
          <button
            type="button"
            className="account-secondary-button"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button type="submit" className="account-primary-button">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
