
import React, { useEffect, useState } from "react";
import { jobService } from "../services/jobService";
import { multiJobComparisonService } from "../services/multiJobComparisonService";
import "../styles/MultiJobComparison.css";
const MultiJobComparison = ({ resumes }) => {
  const [jobs, setJobs] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [selectedJobIds, setSelectedJobIds] = useState([]);
  const [comparison, setComparison] = useState(null);

  const [loadingJobs, setLoadingJobs] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadJobs = async () => {
      try {
        setLoadingJobs(true);
        const data = await jobService.list();
        setJobs(data);
      } catch (err) {
        console.error("Failed to load jobs:", err);
        setError("Unable to load job descriptions.");
      } finally {
        setLoadingJobs(false);
      }
    };

    loadJobs();
  }, []);

  const handleJobSelection = (jobId) => {
    setSelectedJobIds((previous) =>
      previous.includes(jobId)
        ? previous.filter((id) => id !== jobId)
        : [...previous, jobId]
    );

    setComparison(null);
    setError("");
  };

  const handleCompare = async () => {
    if (!selectedResumeId) {
      setError("Please select a resume.");
      return;
    }

    if (selectedJobIds.length < 2) {
      setError("Please select at least two jobs.");
      return;
    }

    try {
      setError("");
      setComparing(true);
      setComparison(null);

      const result =
        await multiJobComparisonService.compareJobs(
          selectedResumeId,
          selectedJobIds
        );

      setComparison(result);
    } catch (err) {
      console.error("Job comparison failed:", err);

      setError(
        err.response?.data?.message ||
        "Unable to compare selected jobs."
      );
    } finally {
      setComparing(false);
    }
  };

  const bestMatch = comparison?.comparisons?.find(
    (item) => item.jobId === comparison.bestMatchJobId
  );

  return (
    <div className="container-fluid py-4 multi-job-comparison">
      <div className="mb-4">
        <h2 className="fw-bold">Multi-Job Comparison</h2>
        <p className="text-muted">
          Compare your resume against multiple job opportunities
          and identify your best career match.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Resume Selection */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h5 className="fw-semibold mb-3">
            <i className="bi bi-file-earmark-person me-2"></i>
            Select Your Resume
          </h5>

          <select
            className="form-select"
            value={selectedResumeId}
            onChange={(e) => {
              setSelectedResumeId(e.target.value);
              setComparison(null);
            }}
            disabled={comparing}
          >
            <option value="">Choose a resume</option>

            {resumes.map((resume) => (
              <option
                key={resume.resumeId}
                value={resume.resumeId}
              >
                {resume.fileName}
              </option>
            ))}
          </select>

          {resumes.length === 0 && (
            <small className="text-muted d-block mt-2">
              No resumes found. Please upload a resume first.
            </small>
          )}
        </div>
      </div>

      {/* Job Selection */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
         <div className="multi-job-header">
            <div>
              <h5 className="fw-semibold mb-1">
                Select Job Opportunities
              </h5>
              <small className="text-muted">
                Select at least two jobs to compare.
              </small>
            </div>

            <span className="badge bg-primary">
              {selectedJobIds.length} Selected
            </span>
          </div>

          {loadingJobs ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary"></div>
              <p className="text-muted mt-2">Loading jobs...</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="alert alert-info mb-0">
              No job descriptions available. Add jobs first.
            </div>
          ) : (
           <div className="multi-job-list">
              {jobs.map((job) => {
                const selected = selectedJobIds.includes(job.id);

                return (
                  <div className="col-md-6 col-xl-4" key={job.id}>
                    <div
                      className={`card h-100 ${
                        selected
                          ? "border-primary shadow-sm"
                          : "border"
                      }`}
                    >
                      <div className="card-body">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`job-${job.id}`}
                            checked={selected}
                            disabled={comparing}
                            onChange={() =>
                              handleJobSelection(job.id)
                            }
                          />

                          <label
                            className="form-check-label fw-semibold"
                            htmlFor={`job-${job.id}`}
                          >
                            {job.title}
                          </label>
                        </div>

                        <p className="text-muted mt-2 mb-2">
                          <i className="bi bi-building me-2"></i>
                          {job.companyName || "Company not specified"}
                        </p>

                        <div className="mt-3">
                          <small className="text-muted fw-semibold">
                            Required Skills
                          </small>

                          <div className="d-flex flex-wrap gap-2 mt-2">
                            {(Array.isArray(job.requiredSkills)
                              ? job.requiredSkills
                              : []
                            ).slice(0, 5).map((skill, index) => (
                              <span
                                key={index}
                                className="badge bg-light text-dark border"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-4">
            <button
              className="btn btn-primary px-4"
              onClick={handleCompare}
              disabled={
                comparing ||
                loadingJobs ||
                selectedJobIds.length < 2 ||
                !selectedResumeId
              }
            >
              {comparing ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Comparing...
                </>
              ) : (
                <>
                  <i className="bi bi-arrow-left-right me-2"></i>
                  Compare Selected Jobs
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Comparison Results */}
      {comparison && (
        <div className="mt-4">
          <h4 className="fw-bold mb-3">
            Comparison Results
          </h4>

          {bestMatch && (
            <div className="alert alert-success mb-4">
              <h5 className="fw-bold">
                <i className="bi bi-trophy-fill me-2"></i>
                Best Match
              </h5>
              <h4>{bestMatch.jobTitle}</h4>
              <p className="mb-0">
                {bestMatch.companyName} · {bestMatch.matchPercentage}% Match
              </p>
            </div>
          )}

          <div className="row g-4">
            {comparison.comparisons?.map((item) => {
              const isBestMatch =
                item.jobId === comparison.bestMatchJobId;

              return (
                <div
                  className="col-md-6 col-xl-4"
                  key={item.jobId}
                >
                  <div
                    className={`card h-100 shadow-sm ${
                      isBestMatch ? "border-success border-2" : "border-0"
                    }`}
                  >
                    <div className="card-body p-4">
                      {isBestMatch && (
                        <span className="badge bg-success mb-3">
                          Best Match
                        </span>
                      )}

                      <h5 className="fw-bold">
                        {item.jobTitle}
                      </h5>

                      <p className="text-muted">
                        {item.companyName}
                      </p>

                      <h2 className="text-primary fw-bold">
                        {item.matchPercentage ?? 0}%
                      </h2>

                      <div className="progress mb-3" style={{ height: "9px" }}>
                        <div
                          className="progress-bar"
                          role="progressbar"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, item.matchPercentage ?? 0)
                            )}%`,
                          }}
                        ></div>
                      </div>

                      <p className="small text-muted">
                        {item.matchedSkills?.length || 0} matched out of{" "}
                        {item.totalRequiredSkills ?? 0} required skills
                      </p>

                      <hr />

                      <h6 className="text-success fw-semibold">
                        <i className="bi bi-check-circle me-2"></i>
                        Matched Skills
                      </h6>

                      <div className="d-flex flex-wrap gap-2 mb-3">
                        {item.matchedSkills?.length ? (
                          item.matchedSkills.map((skill, index) => (
                            <span
                              key={index}
                              className="badge bg-success-subtle text-success"
                            >
                              {skill}
                            </span>
                          ))
                        ) : (
                          <small className="text-muted">
                            No matched skills
                          </small>
                        )}
                      </div>

                      <h6 className="text-danger fw-semibold">
                        <i className="bi bi-x-circle me-2"></i>
                        Missing Skills
                      </h6>

                      <div className="d-flex flex-wrap gap-2">
                        {item.missingSkills?.length ? (
                          item.missingSkills.map((skill, index) => (
                            <span
                              key={index}
                              className="badge bg-danger-subtle text-danger"
                            >
                              {skill}
                            </span>
                          ))
                        ) : (
                          <small className="text-muted">
                            No missing skills
                          </small>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiJobComparison;
