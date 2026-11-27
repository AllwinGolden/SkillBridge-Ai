import { useEffect, useState } from "react";
import { resumeService } from "../services/resumeService";

function asList(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) return value.split(/\n|•/).map((x) => x.trim()).filter(Boolean);
  return [];
}
function ScoreRing({ score }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  return <div className="score-ring" style={{ "--score": `${safeScore * 3.6}deg` }}><div><strong>{safeScore}</strong><span>/ 100</span></div></div>;
}

export default function Analysis({ resumes, initialResume, onGoToResumes }) {
  const [resumeId, setResumeId] = useState(initialResume?.resumeId ? String(initialResume.resumeId) : "");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (initialResume?.resumeId) setResumeId(String(initialResume.resumeId));
  }, [initialResume?.resumeId]);


async function loadHistory(id) {
  if (!id) {
    setHistory([]);
    setResult(null);
    return;
  }

  setHistoryLoading(true);

  try {
    const data = await resumeService.history(id);
    const records = Array.isArray(data.history) ? data.history : [];

    setHistory(records);

    // Restore the most recent saved analysis after refresh.
    if (records.length > 0) {
      const latest = records[0];
      const savedResult = latest.analysis ?? latest;

      setResult(savedResult);
    } else {
      setResult(null);
    }
  } catch (err) {
    setHistory([]);
    setResult(null);
    console.error("Failed to load analysis history:", err);
  } finally {
    setHistoryLoading(false);
  }
}


  useEffect(() => { if (resumeId) loadHistory(resumeId); else setHistory([]); }, [resumeId]);

  async function analyze() {
    if (!resumeId) { setError("Upload a resume first, then select it here."); return; }
    setLoading(true); setError(""); setMessage(""); setResult(null);
    try {
      const data = await resumeService.analyze(resumeId);
      setResult(data.analysis || data);
      setMessage(data.message || "Resume analysis completed.");
      await loadHistory(resumeId);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || err.message || "Analysis failed. Please try again.");
    } finally { setLoading(false); }
  }

  const analysis = result || {};
  const score = analysis.overallScore ?? analysis.score ?? 0;
  const groups = [
    { title: "Strengths", className: "analysis-positive", items: asList(analysis.strengths) },
    { title: "Areas to improve", className: "analysis-warning", items: asList(analysis.weaknesses) },
    { title: "Missing skills", className: "analysis-neutral", items: asList(analysis.missingSkills) },
    { title: "Improvement suggestions", className: "analysis-suggestions", items: asList(analysis.improvementSuggestions) },
  ];

  return (
    <section className="analysis-page">
      <div className="page-heading"><p className="eyebrow">AI-POWERED FEEDBACK</p><h1>Resume Analysis</h1><p>Review your resume and get practical, AI-generated suggestions.</p></div>
      <div className="analysis-control panel">
        <div><label htmlFor="analysis-resume">Select a resume</label><select id="analysis-resume" value={resumeId} onChange={(e) => { setResumeId(e.target.value); setResult(null); setMessage(""); setError(""); }}><option value="">Choose uploaded resume</option>{resumes.map((r) => <option key={r.resumeId} value={r.resumeId}>{r.fileName} (ID: {r.resumeId})</option>)}</select></div>
        <button className="primary-action" onClick={analyze} disabled={loading || !resumeId}>{loading ? "Analyzing resume..." : "✧ Analyze Resume"}</button>
      </div>
      {!resumes.length && <div className="empty-resumes"><h3>No resume available</h3><p>Upload a PDF resume before starting analysis.</p><button className="primary-action" onClick={onGoToResumes}>Go to My Resumes →</button></div>}
      {error && <div className="error-message analysis-message" role="alert">{error}</div>}
      {message && !error && <div className="success-message analysis-message" role="status">{message}</div>}
      {result && <div className="analysis-results">
        <div className="analysis-overview panel"><div><p className="eyebrow">YOUR RESUME SCORE</p><h2>Resume overview</h2><p>{analysis.summary || "Your analysis is complete. Review the detailed feedback below to identify your next improvements."}</p></div><ScoreRing score={score} /></div>
        <div className="analysis-grid">{groups.map((group) => <section className={`analysis-card ${group.className}`} key={group.title}><h3>{group.title}</h3>{group.items.length ? <ul>{group.items.map((item, i) => <li key={`${group.title}-${i}`}>{typeof item === "string" ? item : JSON.stringify(item)}</li>)}</ul> : <p>No items returned for this section.</p>}</section>)}</div>
      </div>}
      <section className="analysis-history panel"><div className="section-heading"><div><h2>Analysis history</h2><p>Previous analysis records for the selected resume.</p></div><span className="step-count">{history.length} RECORDS</span></div>
        {!resumeId ? <p className="muted-copy">Select a resume to view its history.</p> : historyLoading ? <p className="muted-copy">Loading analysis history...</p> : history.length === 0 ? <p className="muted-copy">No previous analysis found for this resume.</p> : <div className="history-list">{history.map((item, index) => <div className="history-row" key={item.id ?? item.analysisId ?? index}><div><strong>Analysis #{index + 1}</strong><small>{item.createdAt || item.analyzedAt || item.created_at || "Saved analysis"}</small></div><span>{item.overallScore != null ? `Score: ${item.overallScore}/100` : "Completed"}</span></div>)}</div>}
      </section>
    </section>
  );
}
