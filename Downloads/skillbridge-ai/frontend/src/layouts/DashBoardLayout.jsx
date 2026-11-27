
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "../styles/DashBoardLayout.css";
import FloatingChatbot from "../components/FloatingChatbot";
import { CareerMentorChatProvider } from "../context/CareerMentorChatContext";
export default function DashboardLayout({
  theme,
    onThemeToggle,
  activePage,
  userName,
  userEmail,
  profileImage,
  onNavigate,
  onLogout,
  children,
}) {
  console.log("LAYOUT RECEIVED:", typeof onNavigate);

  function handleNavigate(page) {
    console.log("DashboardLayout received page:", page);

    if (typeof onNavigate === "function") {
      onNavigate(page);
    } else {
      console.error("DashboardLayout: onNavigate is missing!");
    }
  }

  console.log("LAYOUT DEBUG:", {
    onNavigateType: typeof onNavigate,
    activePage,
  });

  console.log("PASSING TO NAVBAR:", typeof handleNavigate);

  return (
    <CareerMentorChatProvider>
      <div className="dashboard-layout" data-theme={theme}>
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigate}
          onLogout={onLogout}
          theme={theme}
            onThemeToggle={onThemeToggle}
        />

        <FloatingChatbot />

        <main className="dashboard-main">
          <Navbar
            activePage={activePage}
            userName={userName}
            userEmail={userEmail}
            profileImage={profileImage}
            onNavigate={handleNavigate}
            onLogout={onLogout}
            theme={theme}
            onThemeToggle={onThemeToggle}
          />

          <div className="dashboard-content">
            {children}

            <footer className="dashboard-footer">
              <span>© 2026 SkillBridge AI</span>
              <span>Built for your next career move ✦</span>
            </footer>
          </div>
        </main>
      </div>
    </CareerMentorChatProvider>
  );
}
