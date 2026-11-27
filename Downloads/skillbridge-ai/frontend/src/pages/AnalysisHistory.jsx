
import { useEffect, useState } from "react";
import { resumeService } from "../services/resumeService";
import "../styles/AnalysisHistory.css";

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

export default function AnalysisHistory({ resumes = [] }) {
  const [historyByResume, setHistoryByResume] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadAllHistory() {
      setLoading(true);

      const entries = await Promise.all(
        resumes.map(async (resume) => {
          try {
            // Reuse the same service used by the working Analysis page.
            const data = await resumeService.history(resume.resumeId);

            return [
              String(resume.resumeId),
              {
                records: Array.isArray(data?.history) ? data.history : [],
                failed: false,
              },
            ];
          } catch (error) {
            console.error(
              `Could not load history for resume ${resume.resumeId}:`,
              error
            );

            return [
              String(resume.resumeId),
              { records: [], failed: true },
            ];
          }
        })
      );

      if (!cancelled) {
        setHistoryByResume(Object.fromEntries(entries));
        setLoading(false);
      }
    }

    loadAllHistory();

    return () => {
      cancelled = true;
    };
  }, [resumes]);

  const totalRecords = Object.values(historyByResume).reduce(
    (total, item) => total + item.records.length,
    0
  );

  return (
    <section className="analysis-history-page">
      <div className="history-page-heading">
        <div>
          <p className="history-eyebrow">YOUR PREVIOUS REPORTS</p>
          <h1>Analysis History</h1>
          <p className="history-subtitle">
            Every resume and all its saved AI analysis records.
          </p>
        </div>

        <div className="history-total">
          <strong>{totalRecords}</strong>
          <span>ANALYSES</span>
        </div>
      </div>

      {loading ? (
        <div className="history-message">
          Loading your saved analysis records...
        </div>
      ) : resumes.length === 0 ? (
        <div className="history-empty">
          <span className="history-empty-icon">▤</span>
          <h3>No saved resumes yet</h3>
          <p>Upload a resume and analyze it to see its history here.</p>
        </div>
      ) : (
        <div className="resume-history-list">
          {resumes.map((resume) => {
            const saved = historyByResume[String(resume.resumeId)];
            const records = saved?.records || [];

            return (
              <section
                className="resume-history-card"
                key={resume.resumeId}
              >
                <div className="resume-history-header">
                  <div className="history-resume-icon">▤</div>

                  <div className="history-resume-info">
                    <h2>{resume.fileName || `Resume ${resume.resumeId}`}</h2>
                    <p>Resume ID: {resume.resumeId}</p>
                  </div>

                  <div className="history-record-count">
                    {saved?.failed
                      ? "LOAD FAILED"
                      : `${records.length} RECORD${records.length === 1 ? "" : "S"}`}
                  </div>
                </div>

                {saved?.failed ? (
                  <p className="history-resume-empty history-error">
                    Unable to load this resume's history. Refresh the page
                    and try again.
                  </p>
                ) : !saved ? (
                  <p className="history-resume-empty">
                    Loading records...
                  </p>
                ) : records.length === 0 ? (
                  <p className="history-resume-empty">
                    No analysis records for this resume yet.
                  </p>
                ) : (
                  <div className="history-record-list">
                    {records.map((record, index) => {
                      const date =
                        record.createdAt ||
                        record.analyzedAt ||
                        record.created_at ||
                        record.timestamp;

                      const status =
                        record.status ||
                        (record.failed ? "Failed" : "Completed");

                      return (
                        <div
                          className="history-record"
                          key={
                            record.id ??
                            record.analysisId ??
                            `${resume.resumeId}-${index}`
                          }
                        >
                          <div
                            className={
                              status.toLowerCase() === "completed"
                                ? "history-status-icon"
                                : "history-status-icon history-status-other"
                            }
                          >
                            {status.toLowerCase() === "completed" ? "✓" : "•"}
                          </div>

                          <div className="history-record-info">
                            <h3>Analysis #{index + 1}</h3>
                            <p>{formatDate(date)}</p>
                            {record.overallScore != null && (
                              <p className="history-score">
                                Resume score: {record.overallScore}/100
                              </p>
                            )}
                          </div>

                          <span
                            className={
                              status.toLowerCase() === "completed"
                                ? "history-completed"
                                : "history-completed history-status-other"
                            }
                          >
                            {status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}
