
const items = [
  { name: "Dashboard", icon: "▦" },
  { name: "My Resumes", icon: "▤" },
  { name: "Job Descriptions", icon: "▣" },
  { name: "Skill Matching", icon: "⇄" },
  { name: "Multi-Job Comparison", icon: "⇄" },
  { name: "Mock Interviews", icon: "👔" },
  { name: "Interview History", icon: "◷" },
  { name: "AI Analysis", icon: "✧" },
  { name: "Analysis History", icon: "◷" },
  { name: "Career Roadmap", icon: "⌁" },
  { name: "Career Mentor", icon: "✦" },
  { name: "Settings", icon: "⚙" },
];

export default function Sidebar({ activePage, onNavigate, onLogout, theme,
                                                                      onThemeToggle, }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">S</div>
        <span>
          SkillBridge <b>AI</b>
        </span>
      </div>

      <p className="menu-label">WORKSPACE</p>

      <nav className="sidebar-nav">
        {items.map((item) => (
          <button
            key={item.name}
            className={`nav-item ${
              activePage === item.name ? "active" : ""
            }`}
            onClick={() => onNavigate(item.name)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.name}</span>

            {item.name === "AI Analysis" && (
              <span className="new-badge">AI</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <div className="help-icon">✦</div>
          <h4>Your career, upgraded.</h4>
          <p>Build skills. Improve your resume. Get job-ready.</p>
        </div>

        <button className="logout-button" onClick={onLogout}>
          ↪ &nbsp; Log out
        </button>
      </div>
    </aside>
  );
}
