
import { useEffect, useRef, useState } from "react";

export default function Navbar({
  activePage,
  userName,
  userEmail,
  profileImage,
  onNavigate,
  onLogout,
  theme,
  onThemeToggle,
})  {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
console.log("NAVBAR PROPS:", {
  onNavigate,
  activePage,
});
  const firstName =
    (userName || "User").trim().split(/\s+/)[0] || "User";

  useEffect(() => {
    function handleOutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);


function navigateTo(page) {
  console.log("Navbar clicked:", page);
  console.log("onNavigate function:", typeof onNavigate);

  setMenuOpen(false);
  onNavigate?.(page);
}


  return (
    <header className="topbar">
      <div className="breadcrumb">
        Workspace <span>/</span> <b>{activePage}</b>
      </div>

      <div className="topbar-user" ref={menuRef}>
        <div className="status-dot" />

{/*         <button */}
{/*           type="button" */}
{/*           className="navbar-theme-toggle" */}
{/*           onClick={onThemeToggle} */}
{/*           title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} */}
{/*           aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} */}
{/*         > */}
{/*           {theme === "dark" ? "☀" : "☾"} */}
{/*         </button> */}

        <button
          type="button"
          className="profile-trigger"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-label="Open profile menu"
        >
          <span className="profile-trigger-name">{userName || "User"}</span>

          {profileImage ? (
            <img
              className="avatar profile-avatar-image"
              src={profileImage}
              alt="Profile"
            />
          ) : (
            <span className="avatar">
              {firstName.charAt(0).toUpperCase()}
            </span>
          )}

          <span className="profile-chevron">
            {menuOpen ? "⌃" : "⌄"}
          </span>
        </button>

        {menuOpen && (
          <div className="profile-dropdown">
            <div className="profile-dropdown-header">
              {profileImage ? (
                <img
                  className="profile-dropdown-avatar"
                  src={profileImage}
                  alt="Profile"
                />
              ) : (
                <div className="profile-dropdown-avatar profile-avatar-fallback">
                  {firstName.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="profile-dropdown-info">
                <strong>{userName || "User"}</strong>
                <span>{userEmail || "Email not available"}</span>
                <small>
                  <span className="status-dot" /> Active account
                </small>
              </div>
            </div>

            <div className="profile-dropdown-divider" />

            <button
              type="button"
              className="profile-dropdown-item"
              onClick={() => navigateTo("Account Details")}
            >
              <span>♙</span>
              <span>Account Details</span>
              <span className="profile-item-arrow">›</span>
            </button>

            <button
              type="button"
              className="profile-dropdown-item"
              onClick={() => navigateTo("Edit Profile")}
            >
              <span>✎</span>
              <span>Edit Profile</span>
              <span className="profile-item-arrow">›</span>
            </button>

            <div className="profile-dropdown-divider" />

            <button
              type="button"
              className="profile-dropdown-item profile-logout"
              onClick={() => {
                setMenuOpen(false);
                onLogout?.();
              }}
            >
              <span>⇥</span>
              <span>Log out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
