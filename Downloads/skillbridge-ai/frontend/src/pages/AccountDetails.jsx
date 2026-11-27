
import "../styles/Account.css";

export default function AccountDetails({
  userName,
  userEmail,
  profileImage,
  onEditProfile,
  onChangePassword,
}) {
  const firstName = (userName || "User").trim().split(/\s+/)[0];

  return (
    <div className="account-page">
      <div className="account-heading">
        <div>
          <p className="account-eyebrow">YOUR ACCOUNT</p>
          <h1>Account Details</h1>
          <p className="account-subtitle">
            Manage your personal information and account preferences.
          </p>
        </div>
      </div>

      <section className="account-profile-card">
        <div className="account-profile-cover" />

        <div className="account-profile-content">
          {profileImage ? (
            <img
              className="account-profile-photo"
              src={profileImage}
              alt="Profile"
            />
          ) : (
            <div className="account-profile-photo account-profile-initial">
              {firstName.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="account-profile-identity">
            <h2>{userName || "User"}</h2>
            <p>{userEmail || "Email not available"}</p>
            <span className="account-status">
              <span /> Account active
            </span>
          </div>

          <button
            className="account-primary-button"
            onClick={onEditProfile}
          >
            ✎ &nbsp; Edit Profile
          </button>
        </div>
      </section>

      <div className="account-section-title">
        <div>
          <h2>Personal Information</h2>
          <p>Your registered account information.</p>
        </div>
      </div>

      <section className="account-info-grid">
        <div className="account-info-card">
          <span className="account-info-icon">♙</span>
          <div>
            <p>Full Name</p>
            <h3>{userName || "User"}</h3>
          </div>
        </div>

        <div className="account-info-card">
          <span className="account-info-icon">@</span>
          <div>
            <p>Email Address</p>
            <h3 className="account-email-value">
              {userEmail || "Email not available"}
            </h3>
            <small>Registered email</small>
          </div>
        </div>

        <div className="account-info-card">
          <span className="account-info-icon">♧</span>
          <div>
            <p>Account ID</p>
            <h3>{localStorage.getItem("userId") || "Not available"}</h3>
          </div>
        </div>

        <div className="account-info-card">
          <span className="account-info-icon">✦</span>
          <div>
            <p>Workspace</p>
            <h3>SkillBridge AI</h3>
            <small>Career development platform</small>
          </div>
        </div>
      </section>

      <section className="account-security-card">
        <div className="account-security-icon">♧</div>
        <div className="account-security-text">
          <h3>Account Security</h3>
          <p>Manage your password and keep your account secure.</p>
        </div>
        <button
          className="account-secondary-button"
          onClick={onChangePassword}
        >
          Change Password →
        </button>
      </section>
    </div>
  );
}
