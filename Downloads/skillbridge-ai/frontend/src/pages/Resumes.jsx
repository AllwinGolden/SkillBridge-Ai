import { useRef, useState } from "react";
import { resumeService } from "../services/resumeService";

export default function Resumes({ resumes, setResumes, onAnalyze }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const fileRef = useRef(null);

  async function refresh() {
    setLoading(true); setError("");
    try { setResumes(await resumeService.list()); }
    catch (err) { setError(err.response?.data?.message || err.message || "Could not load your resumes."); }
    finally { setLoading(false); }
  }

  function chooseFile(e) {
    const file = e.target.files?.[0];
    setSelectedFile(null); setError(""); setMessage("");
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a PDF file."); e.target.value = ""; return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be 5 MB or less."); e.target.value = ""; return;
    }
    setSelectedFile(file);
  }

  async function upload(e) {
    e.preventDefault();
    if (!selectedFile) { setError("Please choose a PDF resume first."); return; }
    setUploading(true); setError(""); setMessage("");
    try {
      const data = await resumeService.upload(selectedFile);
      setMessage(data.message || "Resume uploaded successfully!");
      setSelectedFile(null);
      if (fileRef.current) fileRef.current.value = "";
      setResumes(await resumeService.list());
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || err.message || "Resume upload failed.");
    } finally { setUploading(false); }
  }

  return (
    <section className="resume-page">
      <div className="page-heading"><p className="eyebrow">YOUR DOCUMENTS</p><h1>My Resumes</h1><p>Upload, review, and manage your resumes in one place.</p></div>
      <form className="upload-panel" onSubmit={upload}>
        <div className="upload-symbol">↑</div><h2>Upload your resume</h2><p>Choose a PDF file, up to 5 MB.</p>
        <label className="file-picker" htmlFor="resume-file"><span>Choose PDF file</span><input ref={fileRef} id="resume-file" type="file" accept=".pdf,application/pdf" onChange={chooseFile} /></label>
        {selectedFile && <div className="selected-file"><span>▤</span><div><strong>{selectedFile.name}</strong><small>{(selectedFile.size / 1024).toFixed(1)} KB</small></div></div>}
        {error && <div className="error-message" role="alert">{error}</div>}
        {message && <div className="success-message" role="status">{message}</div>}
        <button className="upload-button" type="submit" disabled={uploading || !selectedFile}>{uploading ? "Uploading..." : "Upload Resume"}</button>
      </form>
      <section className="resume-list-section">
        <div className="section-heading"><div><h2>Uploaded resumes</h2><p>Your saved PDF documents. Choose Analyze to get AI feedback.</p></div><button className="refresh-button" type="button" onClick={refresh} disabled={loading}>{loading ? "Loading..." : "↻ Refresh"}</button></div>
        {loading ? <div className="empty-resumes">Loading your resumes...</div> : resumes.length === 0 ? <div className="empty-resumes"><div>▤</div><h3>No resumes uploaded yet</h3><p>Your uploaded resumes will appear here.</p></div> : <div className="resume-list">{resumes.map((resume) => <div className="resume-row" key={resume.resumeId}><div className="resume-file-icon">PDF</div><div className="resume-file-info"><strong>{resume.fileName}</strong><small>Uploaded {resume.uploadedAt ? new Date(resume.uploadedAt).toLocaleString() : "recently"}</small></div><span className="resume-id">ID: {resume.resumeId}</span><button className="analyze-small-button" type="button" onClick={() => onAnalyze(resume)}>Analyze →</button></div>)}</div>}
      </section>
    </section>
  );
}
