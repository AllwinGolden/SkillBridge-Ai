import { useEffect, useState } from "react";
import "./App.css";
import "./styles/GlobalTheme.css";
import "./styles/Analysis.css";
import "./styles/Auth.css";
import "./styles/Dashboard.css";
import "./styles/Resumes.css";
import "./styles/CareerRoadmap.css";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Resumes from "./pages/Resumes";
import Analysis from "./pages/Analysis";
import CareerRoadmap from "./pages/CareerRoadmap";
import Settings from "./pages/Settings";
import ProtectedRoute from "./components/ProtectedRoute";
import { authService } from "./services/authService.js";
import { resumeService } from "./services/resumeService.js";
import DashboardLayout from "./layouts/DashBoardLayout.jsx";
import AnalysisHistory from "./pages/AnalysisHistory.jsx";
import "./styles/AnalysisHistory.css";
import AccountDetails from "./pages/AccountDetails.jsx";
import EditProfile from "./pages/EditProfile.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import "./styles/ChangePassword.css";
import ChangePassword from "./pages/ChangePassword.jsx";
import SkillMatching from "./pages/SkillMatching.jsx";
import JobDescriptions from "./pages/JobDescriptions.jsx";
import CareerMentor from "./pages/CareerMentor";
import "./styles/CareerMentor.css";
import { careerMentorService } from "./services/careerMentorService";
import MockInterviews from "./pages/MockInterviews";
import InterviewHistory from "./pages/InterviewHistory";
import "./styles/InterviewHistory.css";
import MultiJobComparison from "./pages/MultiJobComparison";
function App() {
  const [authenticated, setAuthenticated] = useState(
    Boolean(localStorage.getItem("token"))
  );
  const [authPage, setAuthPage] = useState("login");
  const [activePage, setActivePage] = useState("Dashboard");

const [theme, setTheme] = useState(() => {
  return localStorage.getItem("skillbridge-theme") || "dark";
});

useEffect(() => {
  localStorage.setItem("skillbridge-theme", theme);
}, [theme]);

  const [userName, setUserName] = useState(
    localStorage.getItem("userName") || "User"
  );
  const [userEmail, setUserEmail] = useState(
    localStorage.getItem("userEmail") || ""
  );

  const getUserProfileImage = () => {
    const userId = localStorage.getItem("userId");
    if (!userId) return "";
    return localStorage.getItem(`profileImage_${userId}`) || "";
  };
const [mentorSessionId, setMentorSessionId] = useState(null);
  const [profileImage, setProfileImage] = useState(getUserProfileImage);
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [analysisCount, setAnalysisCount] = useState(0);
  const [latestScore, setLatestScore] = useState(null);

  // Load the logged-in user's resumes.
  useEffect(() => {
    if (!authenticated) {
      setResumes([]);
      setAnalysisCount(0);
      setLatestScore(null);
      return;
    }

    let cancelled = false;

    resumeService
      .list()
      .then((data) => {
        if (!cancelled) setResumes(data);
      })
      .catch((err) => {
        if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          authService.logout();
          setAuthenticated(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  // Load analysis history and calculate dashboard information.
  useEffect(() => {
    if (!authenticated || resumes.length === 0) {
      setAnalysisCount(0);
      setLatestScore(null);
      return;
    }

    let cancelled = false;

    async function loadDashboardAnalysis() {
      try {
        const histories = await Promise.all(
          resumes.map(async (resume) => {
            try {
              const data = await resumeService.history(resume.resumeId);
              return Array.isArray(data.history) ? data.history : [];
            } catch (error) {
              console.error(
                `Failed to load history for resume ${resume.resumeId}:`,
                error
              );
              return [];
            }
          })
        );

        if (cancelled) return;

        const allRecords = histories.flat();
        setAnalysisCount(allRecords.length);

        const getTimestamp = (record) => {
          const value =
            record.analyzedAt ??
            record.createdAt ??
            record.created_at;

          if (!value) return 0;

          const timestamp = new Date(value).getTime();
          return Number.isNaN(timestamp) ? 0 : timestamp;
        };

        const sortedRecords = [...allRecords].sort(
          (a, b) => getTimestamp(b) - getTimestamp(a)
        );

        const latest = sortedRecords[0];

        const score =
          latest?.analysis?.overallScore ??
          latest?.overallScore ??
          latest?.analysis?.score ??
          null;

        setLatestScore(
          score !== null &&
            score !== undefined &&
            Number.isFinite(Number(score))
            ? Number(score)
            : null
        );
      } catch (error) {
        console.error("Failed to load dashboard analysis:", error);
      }
    }

    loadDashboardAnalysis();

    return () => {
      cancelled = true;
    };
  }, [authenticated, resumes]);

  function handleLogin(data) {
    const userId = data.id ?? localStorage.getItem("userId");

    setUserName(data.name || localStorage.getItem("userName") || "User");
    setUserEmail(data.email || localStorage.getItem("userEmail") || "");

    setProfileImage(
      userId ? localStorage.getItem(`profileImage_${userId}`) || "" : ""
    );

    setAuthenticated(true);
    setActivePage("Dashboard");
  }

  function handleProfileSave({ name, email, profileImage: newPhoto }) {
    const userId = localStorage.getItem("userId");

    localStorage.setItem("userName", name);
    localStorage.setItem("userEmail", email);

    if (userId) {
      const imageKey = `profileImage_${userId}`;

      if (newPhoto) {
        localStorage.setItem(imageKey, newPhoto);
      } else {
        localStorage.removeItem(imageKey);
      }
    }

    setUserName(name);
    setUserEmail(email);
    setProfileImage(newPhoto || "");
    navigate("Account Details");
  }

  function logout() {
    authService.logout();
    setAuthenticated(false);
    setProfileImage("");
    setAuthPage("login");
    setActivePage("Dashboard");
    setResumes([]);
    setSelectedResume(null);
    setAnalysisCount(0);
    setLatestScore(null);
  }

  function navigate(page) {
    setActivePage(page);

    if (page !== "AI Analysis") {
      setSelectedResume(null);
    }
  }

  async function handleStartTaskLearning(roadmapId, taskId) {
    try {
      const data = await careerMentorService.startTaskSession(
        roadmapId,
        taskId
      );

      setMentorSessionId(data.sessionId);
      setActivePage("Career Mentor");
    } catch (error) {
      console.error("Failed to start task learning:", error);
      alert(
        error.response?.data?.message ||
          "Unable to start the learning session."
      );
    }
  }

  function openAnalysis(resume) {
    setSelectedResume(resume);
    setActivePage("AI Analysis");
  }

  if (!authenticated) {
    if (authPage === "forgot-password") {
      return (
        <ForgotPassword onBackToLogin={() => setAuthPage("login")} />
      );
    }

    if (authPage === "register") {
      return <Register onSwitchLogin={() => setAuthPage("login")} />;
    }

    return (
      <Login
        onLogin={handleLogin}
        onSwitchRegister={() => setAuthPage("register")}
        onForgotPassword={() => setAuthPage("forgot-password")}
      />
    );
  }

  return (
    <ProtectedRoute authenticated={authenticated}>
      <DashboardLayout
        theme={theme}
        onThemeToggle={() =>
          setTheme((current) => current === "dark" ? "light" : "dark")
        }
        activePage={activePage}
        userName={userName}
        userEmail={userEmail}
        profileImage={profileImage}
        onNavigate={navigate}
        onLogout={logout}
      >
        {activePage === "Account Details" && (
          <AccountDetails
            userName={userName}
            userEmail={userEmail}
            profileImage={profileImage}
            onEditProfile={() => navigate("Edit Profile")}
            onChangePassword={() => navigate("Change Password")}
          />
        )}

        {activePage === "Change Password" && (
          <ChangePassword
            onBack={() => navigate("Account Details")}
            onForgotPassword={() => {
              authService.logout();
              setAuthPage("forgot-password");
              setAuthenticated(false);
            }}
          />
        )}

        {activePage === "Edit Profile" && (
          <EditProfile
            userName={userName}
            userEmail={userEmail}
            profileImage={profileImage}
            onSave={handleProfileSave}
            onCancel={() => navigate("Account Details")}
          />
        )}

        {activePage === "Dashboard" && (
          <Dashboard
            firstName={(userName || "User").trim().split(/\s+/)[0]}
            resumeCount={resumes.length}
            analysisCount={analysisCount}
            latestScore={latestScore}
            onNavigate={navigate}
          />
        )}

        {activePage === "My Resumes" && (
          <Resumes
            resumes={resumes}
            setResumes={setResumes}
            onAnalyze={openAnalysis}
          />
        )}

        {activePage === "AI Analysis" && (
          <Analysis
            key={selectedResume?.resumeId || "analysis"}
            resumes={resumes}
            initialResume={selectedResume}
            onGoToResumes={() => navigate("My Resumes")}
          />
        )}

        {activePage === "Analysis History" && (
          <AnalysisHistory resumes={resumes} />
        )}
    {activePage === "Job Descriptions" && (
      <JobDescriptions />
    )}

    {activePage === "Skill Matching" && (
      <SkillMatching resumes={resumes} />
    )}

{activePage === "Multi-Job Comparison" && (
  <MultiJobComparison
    resumes={resumes}
  />
)}

{activePage === "Mock Interviews" && (
  <MockInterviews />
)}

{activePage === "Interview History" && (
  <InterviewHistory
    onResumeInterview={(interviewId) => {
      localStorage.setItem(
        "skillbridge_active_mock_interview_id",
        String(interviewId)
      );

      navigate("Mock Interviews");
    }}
  />
)}
       {activePage === "Career Roadmap" && (
         <CareerRoadmap
           resumes={resumes}
           onStartTaskLearning={handleStartTaskLearning}
         />
       )}
    {activePage === "Career Mentor" && (
      <CareerMentor
        resumes={resumes}
        initialSessionId={mentorSessionId}
      />
    )}

        {activePage === "Settings" && (
          <Settings
            userName={userName}
            userEmail={userEmail}
            onProfileUpdated={({ name, email }) => {
              setUserName(name);
              setUserEmail(email);
            }}
          />
        )}
      </DashboardLayout>
    </ProtectedRoute>
  );
}

export default App;
