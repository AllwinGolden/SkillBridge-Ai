
import { useEffect, useState } from "react";
import { jobService } from "../services/jobService";
import "../styles/JobDescriptions.css";

const initialForm = {
  title: "",
  companyName: "",
  description: "",
  requiredSkills: "",
};

export default function JobDescriptions() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadJobs() {
    setLoading(true);
    setError("");

    try {
      const data = await jobService.list();
      setJobs(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load job descriptions."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  function handleEdit(job) {
    setEditingId(job.id);
    setForm({
      title: job.title || "",
      companyName: job.companyName || "",
      description: job.description || "",
      requiredSkills: job.requiredSkills || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      title: form.title.trim(),
      companyName: form.companyName.trim(),
      description: form.description.trim(),
      requiredSkills: form.requiredSkills
        .split(/[,;\n]+/)
        .map((skill) => skill.trim())
        .filter(Boolean)
        .filter(
          (skill, index, list) =>
            list.findIndex(
              (item) =>
                item.toLowerCase() === skill.toLowerCase()
            ) === index
        )
        .join(", "),
    };

    if (!payload.requiredSkills) {
      setError("Please enter at least one required skill.");
      return;
    }

    setSaving(true);

    try {
      if (editingId !== null) {
        await jobService.update(editingId, payload);
        setSuccess("Job description updated successfully.");
      } else {
        await jobService.create(payload);
        setSuccess("Job description added successfully.");
      }

      resetForm();
      await loadJobs();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save the job description."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(job) {
    const confirmed = window.confirm(
      `Delete "${job.title}" at ${job.companyName}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await jobService.delete(job.id);

      if (editingId === job.id) {
        resetForm();
      }

      setJobs((previous) =>
        previous.filter((item) => item.id !== job.id)
      );

      setSuccess("Job description deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete the job description."
      );
    }
  }

  return (
    <main className="jobs-page">
      <header className="jobs-header">
        <div>
          <span className="jobs-eyebrow">CAREER WORKSPACE</span>
          <h1>Job Descriptions</h1>
          <p>
            Manage job opportunities and the skills employers expect.
          </p>
        </div>

        <div className="jobs-count">
          <strong>{jobs.length}</strong>
          <span>Saved Jobs</span>
        </div>
      </header>

      {error && (
        <div className="jobs-message jobs-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="jobs-message jobs-success" role="status">
          {success}
        </div>
      )}

      <section className="job-form-card">
        <div className="job-section-heading">
          <div>
            <h2>{editingId !== null ? "Edit Job" : "Add a Job"}</h2>
            <p>Enter the role details and required technical skills.</p>
          </div>
          <span className="job-form-icon">＋</span>
        </div>

        <form onSubmit={handleSubmit} className="job-form">
          <div className="job-form-grid">
            <div className="job-field">
              <label htmlFor="jobTitle">Job Title *</label>
              <input
                id="jobTitle"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Java Full Stack Developer"
                required
                maxLength={150}
              />
            </div>

            <div className="job-field">
              <label htmlFor="companyName">Company Name *</label>
              <input
                id="companyName"
                name="companyName"
                value={form.companyName}
                onChange={handleChange}
                placeholder="Accenture"
                required
                maxLength={150}
              />
            </div>
          </div>

          <div className="job-field">
            <label htmlFor="jobDescription">Job Description *</label>
            <textarea
              id="jobDescription"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the role and responsibilities..."
              rows={4}
              required
            />
          </div>

          <div className="job-field">
            <label htmlFor="requiredSkills">Required Skills *</label>
            <textarea
              id="requiredSkills"
              name="requiredSkills"
              value={form.requiredSkills}
              onChange={handleChange}
              placeholder="Java, Spring Boot, React, MySQL, REST API"
              rows={3}
              required
            />
            <small>
              Separate skills with commas, semicolons, or new lines.
            </small>
          </div>

          <div className="job-form-actions">
            {editingId !== null && (
              <button
                type="button"
                className="job-btn job-btn-secondary"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              className="job-btn job-btn-primary"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId !== null
                  ? "Update Job"
                  : "Save Job"}
            </button>
          </div>
        </form>
      </section>

      <section className="saved-jobs-section">
        <div className="job-section-heading">
          <div>
            <h2>Your Saved Jobs</h2>
            <p>Choose a job later to compare it with your resume.</p>
          </div>
        </div>

        {loading ? (
          <p className="jobs-empty">Loading job descriptions...</p>
        ) : jobs.length === 0 ? (
          <div className="jobs-empty">
            <span>▤</span>
            <h3>No jobs added yet</h3>
            <p>Add your first job description using the form above.</p>
          </div>
        ) : (
          <div className="jobs-list">
            {jobs.map((job) => (
              <article className="saved-job-card" key={job.id}>
                <div className="saved-job-top">
                  <div className="company-avatar">
                    {(job.companyName || "J")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="saved-job-title">
                    <h3>{job.title}</h3>
                    <p>{job.companyName}</p>
                  </div>

                  <span className="job-id">#{job.id}</span>
                </div>

                <p className="saved-job-description">
                  {job.description}
                </p>

                <h4>Required Skills</h4>

                <div className="job-skill-tags">
                  {(job.requiredSkills || "")
                    .split(/[,;\n]+/)
                    .map((skill) => skill.trim())
                    .filter(Boolean)
                    .map((skill, index) => (
                      <span key={`${skill}-${index}`}>{skill}</span>
                    ))}
                </div>

                <div className="saved-job-actions">
                  <button
                    type="button"
                    className="job-btn job-btn-secondary"
                    onClick={() => handleEdit(job)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="job-btn job-btn-danger"
                    onClick={() => handleDelete(job)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
