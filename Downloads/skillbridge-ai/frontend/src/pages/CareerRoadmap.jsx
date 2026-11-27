import { useEffect, useMemo, useState } from "react";
import { careerRoadmapService } from "../services/careerRoadmapService";
import { careerMentorService } from "../services/careerMentorService";
export default function CareerRoadmap({
  resumes = [],
  onStartTaskLearning,
})  {
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [roadmap, setRoadmap] = useState(null);
  const [roadmapId, setRoadmapId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [updatingTask, setUpdatingTask] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Select the first available resume.
  useEffect(() => {
    if (resumes.length > 0 && !selectedResumeId) {
      setSelectedResumeId(String(resumes[0].resumeId));
    }
  }, [resumes, selectedResumeId]);

  // Load saved roadmap whenever the selected resume changes.
  useEffect(() => {
    if (!selectedResumeId) {
      setRoadmap(null);
      setRoadmapId(null);
      return;
    }

    let cancelled = false;

    async function loadRoadmap() {
      setLoading(true);
      setError("");
      setNotice("");
      setRoadmap(null);
      setRoadmapId(null);

      try {
        const data = await careerRoadmapService.get(selectedResumeId);

        if (cancelled) return;

        setRoadmap(data.roadmap);
        setRoadmapId(data.roadmapId);
      } catch (err) {
        if (cancelled) return;

        if (err.response?.status === 400 || err.response?.status === 404) {
          setRoadmap(null);
          setRoadmapId(null);
        } else {
          setError(
            err.response?.data?.message ||
              "Unable to load career roadmap. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadRoadmap();

    return () => {
      cancelled = true;
    };
  }, [selectedResumeId]);

  // Calculate completed task percentage.
  const progress = useMemo(() => {
    const tasks =
      roadmap?.phases?.flatMap((phase) => phase.tasks || []) || [];

    if (tasks.length === 0) {
      return { completed: 0, total: 0, percentage: 0 };
    }

    const completed = tasks.filter((task) => task.completed).length;

    return {
      completed,
      total: tasks.length,
      percentage: Math.round((completed / tasks.length) * 100),
    };
  }, [roadmap]);

  // Generate a new AI roadmap.
  async function handleGenerateRoadmap() {
    if (!selectedResumeId) return;

    setGenerating(true);
    setError("");
    setNotice("");

    try {
      const data = await careerRoadmapService.generate(selectedResumeId);

      setRoadmap(data.roadmap);
      setRoadmapId(data.roadmapId);
      setNotice("Your personalized AI career roadmap is ready!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to generate roadmap. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  }

 async function handleStartLearning(taskId) {
   if (!roadmapId || updatingTask) return;

   setUpdatingTask(taskId);
   setError("");
   setNotice("");

   try {
     await onStartTaskLearning(roadmapId, taskId);
   } catch (err) {
     setError(
       err.response?.data?.message ||
         "Unable to start the learning session."
     );
   } finally {
     setUpdatingTask("");
   }
 }

  return (
    <section className="roadmap-page">
      <div className="page-heading">
        <p className="eyebrow">YOUR NEXT STEPS</p>
        <h1>Career Roadmap</h1>
        <p>
          Your personalized AI learning plan based on your resume analysis.
        </p>
      </div>

      {resumes.length === 0 ? (
        <div className="roadmap-note">
          No resumes found. Please upload and analyze a resume first.
        </div>
      ) : (
        <>
          <div className="roadmap-selector">
            <label htmlFor="roadmapResume">Select Resume</label>

            <select
              id="roadmapResume"
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              disabled={loading || generating}
            >
              {resumes.map((resume) => (
                <option
                  key={resume.resumeId}
                  value={String(resume.resumeId)}
                >
                  {resume.fileName}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p className="roadmap-error" role="alert">
              {error}
            </p>
          )}

          {notice && (
            <p className="roadmap-success" role="status">
              {notice}
            </p>
          )}

          {loading ? (
            <p className="roadmap-note">Loading your career roadmap...</p>
          ) : roadmap ? (
            <>
              <div className="roadmap-overview">
                <p className="eyebrow">YOUR CAREER GOAL</p>
                <h2>{roadmap.careerGoal}</h2>
                <p>{roadmap.summary}</p>
                <p>
                  <strong>Duration:</strong> {roadmap.overallDuration}
                </p>

                <div className="roadmap-progress">
                  <div className="roadmap-progress-heading">
                    <strong>Overall Progress</strong>
                    <strong>{progress.percentage}%</strong>
                  </div>

                  <div className="roadmap-progress-track">
                    <div
                      className="roadmap-progress-fill"
                      style={{ width: `${progress.percentage}%` }}
                    />
                  </div>

                  <p>
                    {progress.completed} of {progress.total} tasks completed
                  </p>
                </div>
              </div>

              <div className="roadmap-list">
                {roadmap.phases?.map((phase, index) => (
                  <article className="roadmap-phase" key={phase.id}>
                    <div className="roadmap-phase-heading">
                      <div className="roadmap-number">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div>
                        <p className="eyebrow">{phase.level}</p>
                        <h2>{phase.title}</h2>
                        <p>{phase.duration}</p>
                      </div>
                    </div>

                    <p>{phase.description}</p>

                    <div className="roadmap-tasks">
                      {phase.tasks?.map((task) => (
                        <div
                          className="roadmap-task"
                          key={task.id}
                        >
                          <div className="roadmap-task-heading">
                            <span
                              className={
                                task.completed
                                  ? "roadmap-task-title completed"
                                  : "roadmap-task-title"
                              }
                            >
                              {task.title}
                            </span>

                            {task.completed ? (
                              <span className="task-completed-badge">
                                Completed
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleStartLearning(task.id)}
                                disabled={updatingTask !== ""}
                              >
                                {updatingTask === task.id
                                  ? "Starting..."
                                  : "Start Learning"}
                              </button>
                            )}
                          </div>

                          <p>{task.description}</p>

                          <p>
                            <strong>Duration:</strong> {task.duration}
                          </p>

                          <p>
                            <strong>Resource:</strong> {task.resource}
                          </p>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="roadmap-empty">
              <h2>No Career Roadmap Found</h2>
              <p>
                Generate a personalized AI roadmap using your latest
                resume analysis.
              </p>

              <button
                type="button"
                onClick={handleGenerateRoadmap}
                disabled={generating || loading}
              >
                {generating
                  ? "Generating AI Roadmap..."
                  : "Generate My Career Roadmap"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
