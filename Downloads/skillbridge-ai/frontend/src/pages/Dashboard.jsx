
export default function Dashboard({
  firstName,
  resumeCount,
  analysisCount = 0,
  latestScore = null,
  onNavigate,
}) {
  const hasAnalysis = analysisCount > 0;
  const hasScore = latestScore !== null && latestScore !== undefined;

  let readinessTitle = "Let's begin";
  let readinessDescription = "Upload a resume to start your career improvement journey.";

  if (hasScore) {
    readinessTitle = `${latestScore}/100`;
    readinessDescription = "Your latest AI resume score. Review suggestions to improve.";
  } else if (hasAnalysis) {
    readinessTitle = "Reviewed";
    readinessDescription = "Your resume has been analysed. Review the feedback.";
  }

  return (
    <>
      <section className="welcome-section">
        <div>
          <p className="eyebrow">YOUR CAREER WORKSPACE</p>
          <h1>Welcome back, {firstName} <span>✦</span></h1>
          <p className="welcome-description">
            Your next opportunity starts with one small step.
          </p>
        </div>
        <div className="welcome-art">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-center">✦</div>
        </div>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span>Resumes Uploaded</span>
            <div className="stat-icon purple">▤</div>
          </div>
          <h2>{resumeCount}</h2>
          <p>Uploaded resumes in your account</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>AI Resume Review</span>
            <div className="stat-icon blue">✧</div>
          </div>
          <h2>{hasAnalysis ? "Complete" : "Not started"}</h2>
          <p>
            {hasAnalysis
              ? `${analysisCount} saved analysis${analysisCount === 1 ? "" : "es"}`
              : resumeCount > 0
                ? "Analyse a resume to get AI feedback"
                : "Upload a resume to begin"}
          </p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Career Readiness</span>
            <div className="stat-icon green">↗</div>
          </div>
          <h2>{readinessTitle}</h2>
          <p>{readinessDescription}</p>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Get started</h2>
            <p>Take the first step towards your dream job.</p>
          </div>
          <span className="step-count">3 STEPS</span>
        </div>

        <div className="action-grid">
          <div className="action-card">
            <div className="action-icon purple">↑</div>
            <span className="action-step">STEP 01</span>
            <h3>Upload your resume</h3>
            <p>Start with your latest resume in PDF format.</p>
            <button onClick={() => onNavigate("My Resumes")}>
              Go to resumes <span>→</span>
            </button>
          </div>

          <div className="action-card">
            <div className="action-icon blue">✧</div>
            <span className="action-step">STEP 02</span>
            <h3>Get AI insights</h3>
            <p>Discover strengths and areas to improve.</p>
            <button onClick={() => onNavigate("AI Analysis")}>
              Explore analysis <span>→</span>
            </button>
          </div>

          <div className="action-card">
            <div className="action-icon green">⌁</div>
            <span className="action-step">STEP 03</span>
            <h3>Plan your career</h3>
            <p>Explore practical next steps towards career growth.</p>
            <button onClick={() => onNavigate("Career Roadmap")}>
              View roadmap <span>→</span>
            </button>
          </div>
        </div>
      </section>

      <section className="tip-banner">
        <div className="tip-symbol">✦</div>
        <div>
          <h3>A little progress every day adds up.</h3>
          <p>Upload your resume to begin your personalized AI review.</p>
        </div>
        <button onClick={() => onNavigate("My Resumes")}>
          Get started →
        </button>
      </section>
    </>
  );
}
