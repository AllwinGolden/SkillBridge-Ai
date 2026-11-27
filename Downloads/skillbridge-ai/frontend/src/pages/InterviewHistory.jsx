
import { useEffect, useState } from "react";
import { mockInterviewService } from "../services/mockInterviewService";
import "../styles/InterviewHistory.css";

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatLabel(value) {
  if (!value) return "Unknown";
  return value.charAt(0) + value.slice(1).toLowerCase();
}

function getStatusClass(status) {
  switch (status?.toUpperCase()) {
    case "COMPLETED":
      return "ih-status-completed";
    case "TERMINATED":
      return "ih-status-terminated";
    case "IN_PROGRESS":
      return "ih-status-progress";
    default:
      return "ih-status-other";
  }
}

export default function InterviewHistory({ onResumeInterview }) {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      setLoading(true);
      setError("");

      try {
        const data = await mockInterviewService.getHistory();

        if (!cancelled) {
          setInterviews(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Failed to load interview history:", err);

        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Unable to load interview history. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleViewReport(interviewId) {
    setReportLoading(true);
    setReportError("");
    setSelectedInterview(null);

    try {
      const data =
        await mockInterviewService.getInterviewById(interviewId);

      setSelectedInterview(data);
    } catch (err) {
      console.error("Failed to load interview report:", err);

      setReportError(
        err.response?.data?.message ||
        "Unable to load this interview report."
      );
    } finally {
      setReportLoading(false);
    }
  }

  const completedCount = interviews.filter(
    (item) => item.status?.toUpperCase() === "COMPLETED"
  ).length;

  const terminatedCount = interviews.filter(
    (item) => item.status?.toUpperCase() === "TERMINATED"
  ).length;

  const inProgressCount = interviews.filter(
    (item) => item.status?.toUpperCase() === "IN_PROGRESS"
  ).length;

  return (
    <section className="interview-history-page">
      <div className="ih-heading">
        <div>
          <p className="ih-eyebrow">YOUR INTERVIEW JOURNEY</p>
          <h1>Interview History</h1>
          <p className="ih-subtitle">
            Review your previous mock interviews, performance and reports.
          </p>
        </div>

        <div className="ih-total">
          <strong>{interviews.length}</strong>
          <span>TOTAL INTERVIEWS</span>
        </div>
      </div>

      <div className="ih-stats">
        <div className="ih-stat-card">
          <span className="ih-stat-icon">▤</span>
          <div>
            <strong>{interviews.length}</strong>
            <span>Total Interviews</span>
          </div>
        </div>

        <div className="ih-stat-card">
          <span className="ih-stat-icon completed">✓</span>
          <div>
            <strong>{completedCount}</strong>
            <span>Completed</span>
          </div>
        </div>

        <div className="ih-stat-card">
          <span className="ih-stat-icon terminated">✕</span>
          <div>
            <strong>{terminatedCount}</strong>
            <span>Terminated</span>
          </div>
        </div>

        <div className="ih-stat-card">
          <span className="ih-stat-icon progress">◷</span>
          <div>
            <strong>{inProgressCount}</strong>
            <span>In Progress</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="ih-message">
          <div className="ih-spinner" />
          Loading your interview history...
        </div>
      ) : error ? (
        <div className="ih-empty ih-error">
          <h3>Unable to load history</h3>
          <p>{error}</p>
        </div>
      ) : interviews.length === 0 ? (
        <div className="ih-empty">
          <span className="ih-empty-icon">🎯</span>
          <h3>No interview history yet</h3>
          <p>
            Complete your first mock interview to see your history here.
          </p>
        </div>
      ) : (
        <div className="ih-list">
          {interviews.map((interview) => (
            <article className="ih-card" key={interview.id}>
              <div className="ih-card-top">
                <div className="ih-role-icon">🎯</div>

                <div className="ih-role-info">
                  <h2>{interview.jobRole || "Untitled Interview"}</h2>
                  <p>
                    Interview #{interview.id} ·{" "}
                    {formatDate(interview.createdAt)}
                  </p>
                </div>

                <span
                  className={`ih-status ${getStatusClass(interview.status)}`}
                >
                  {formatLabel(interview.status)}
                </span>
              </div>

              <div className="ih-meta">
                <div>
                  <span>INTERVIEW TYPE</span>
                  <strong>{formatLabel(interview.interviewType)}</strong>
                </div>

                <div>
                  <span>DIFFICULTY</span>
                  <strong>{formatLabel(interview.difficulty)}</strong>
                </div>

                <div>
                  <span>QUESTIONS</span>
                  <strong>{interview.questions?.length ?? 0}</strong>
                </div>

                <div>
                  <span>FINAL SCORE</span>
                  <strong>
                    {interview.totalScore != null
                      ? interview.totalScore
                      : "Not available"}
                  </strong>
                </div>
              </div>

              <div className="ih-card-footer">
                <span className="ih-date">
                  Started: {formatDate(interview.startedAt)}
                </span>

               {interview.status?.toUpperCase() === "IN_PROGRESS" ? (
                 <button
                   className="ih-report-button"
                   onClick={() => onResumeInterview(interview.id)}
                 >
                   Resume Interview <span>→</span>
                 </button>
               ) : interview.status?.toUpperCase() === "COMPLETED" ? (
                 <button
                   className="ih-report-button"
                   onClick={() => handleViewReport(interview.id)}
                   disabled={reportLoading}
                 >
                   View Report <span>→</span>
                 </button>
               ) : (
                 <span className="ih-date">Interview cannot be resumed</span>
               )}
              </div>
            </article>
          ))}
        </div>
      )}

      {reportError && (
        <div className="ih-report-error">{reportError}</div>
      )}

      {reportLoading && (
        <div className="ih-message">
          Loading interview report...
        </div>
      )}

      {selectedInterview && (
        <div className="ih-report-overlay">
          <div className="ih-report-modal">
            <div className="ih-report-header">
              <div>
                <p className="ih-eyebrow">INTERVIEW REPORT</p>
                <h2>{selectedInterview.jobRole}</h2>
                <p>
                  Interview #{selectedInterview.id}
                </p>
              </div>

              <button
                className="ih-close-button"
                onClick={() => setSelectedInterview(null)}
              >
                ✕
              </button>
            </div>

            <div className="ih-report-summary">
              <div>
                <span>STATUS</span>
                <strong>
                  {formatLabel(selectedInterview.status)}
                </strong>
              </div>

              <div>
                <span>TYPE</span>
                <strong>
                  {formatLabel(selectedInterview.interviewType)}
                </strong>
              </div>

              <div>
                <span>SCORE</span>
                <strong>
                  {selectedInterview.totalScore != null
                    ? selectedInterview.totalScore
                    : "Unavailable"}
                </strong>
              </div>
            </div>

            {selectedInterview.overallFeedback && (
              <div className="ih-feedback">
                <h3>Overall Feedback</h3>
                <p>{selectedInterview.overallFeedback}</p>
              </div>
            )}

            <h3 className="ih-questions-title">
              Questions & Evaluations
            </h3>

            <div className="ih-question-list">
              {(selectedInterview.questions || []).map(
                (question, index) => (
                  <div className="ih-question" key={question.id}>
                    <div className="ih-question-heading">
                      <strong>
                        Question {index + 1}
                      </strong>
                      <span>{formatLabel(question.category)}</span>
                    </div>

                    <p>{question.question}</p>

                    {question.answerText && (
                      <div className="ih-answer">
                        <span>Your Answer</span>
                        <p>{question.answerText}</p>
                      </div>
                    )}

                    {question.score != null && (
                      <div className="ih-question-score">
                        Score: {question.score}
                      </div>
                    )}

                    {question.feedback && (
                      <div className="ih-answer">
                        <span>AI Feedback</span>
                        <p>{question.feedback}</p>
                      </div>
                    )}
                  </div>
                )
              )}
            </div>

            <button
              className="ih-close-report"
              onClick={() => setSelectedInterview(null)}
            >
              Close Report
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
