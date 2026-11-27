
import { useEffect, useState } from "react";
import { resumeService } from "../services/resumeService";
import { jobService } from "../services/jobService";
import "../styles/SkillMatching.css";

export default function SkillMatching({ resumes = [] }) {
  const [jobs, setJobs] = useState([]);
  const [resumeId, setResumeId] = useState("");
  const [jobId, setJobId] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    jobService
      .list()
      .then((data) => {
        if (!cancelled) setJobs(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Failed to load job descriptions."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleMatch() {
    if (!resumeId || !jobId) {
      setError("Please select both a resume and a job.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await jobService.matchResume(resumeId, jobId);
      setResult(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Skill matching failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="skill-matching-page">
      <h2>Resume–Job Skill Matching</h2>
      <p>
        Compare your resume with a job description to identify
        matched and missing skills.
      </p>

      <div className="matching-form">
        <label htmlFor="resumeSelect">Select Resume</label>
        <select
          id="resumeSelect"
          value={resumeId}
          onChange={(e) => setResumeId(e.target.value)}
        >
          <option value="">Choose a resume</option>
          {resumes.map((resume) => (
            <option
              key={resume.resumeId}
              value={resume.resumeId}
            >
              {resume.originalFileName ||
                resume.fileName ||
                `Resume ${resume.resumeId}`}
            </option>
          ))}
        </select>

        <label htmlFor="jobSelect">Select Job Description</label>
        <select
          id="jobSelect"
          value={jobId}
          onChange={(e) => setJobId(e.target.value)}
        >
          <option value="">Choose a job</option>
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title} — {job.companyName}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleMatch}
          disabled={loading || !resumeId || !jobId}
        >
          {loading ? "Matching..." : "Match Resume"}
        </button>
      </div>

      {error && <p role="alert" className="matching-error">{error}</p>}

      {result && (
        <section className="matching-results">
          <h3>{result.jobTitle}</h3>
          <p>{result.companyName}</p>

          <div className="match-score">
            <span>Match Score</span>
            <strong>{result.matchPercentage}%</strong>
          </div>

          <p>
            Matched {result.matchedSkills.length} out of{" "}
            {result.totalRequiredSkills} required skills.
          </p>

          <h4>Matched Skills</h4>
          {result.matchedSkills.length > 0 ? (
            <div className="skill-list matched">
              {result.matchedSkills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          ) : (
            <p>No required skills matched.</p>
          )}

          <h4>Missing Skills</h4>
          {result.missingSkills.length > 0 ? (
            <div className="skill-list missing">
              {result.missingSkills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          ) : (
            <p>All required skills matched!</p>
          )}
        </section>
      )}
    </div>
  );
}
