import { useEffect, useRef, useState } from "react";
import { careerMentorService } from "../services/careerMentorService";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useCareerMentorChat } from "../context/CareerMentorChatContext";
export default function CareerMentor({
  resumes = [],
  initialSessionId = null,
})  {
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
   const startedSessions = useRef(new Set());
   const [submission, setSubmission] = useState("");
   const [evaluating, setEvaluating] = useState(false);
   const [evaluation, setEvaluation] = useState(null);
   const [selectedResumeId, setSelectedResumeId] = useState("");
   const [targetJobRole, setTargetJobRole] = useState("");
   const { shareCareerMentorSession } = useCareerMentorChat();
   const [submissionFiles, setSubmissionFiles] = useState([]);
   const fileInputRef = useRef(null);
  async function startSession() {
    if (!selectedResumeId) {
      setError("Please upload and select a resume first.");
      return;
    }

    if (!targetJobRole.trim()) {
      setError("Please enter your target job role.");
      return;
    }

    setStarting(true);
    setError("");

    try {
      const data = await careerMentorService.startGeneralSession(
        Number(selectedResumeId),
        targetJobRole.trim()
      );

      setSessionId(data.sessionId);
      shareCareerMentorSession(
        data.sessionId,
        Number(selectedResumeId),
        targetJobRole.trim()
      );

      const history = await careerMentorService.getMessages(
        data.sessionId
      );

      setMessages(history.messages || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to start your Career Mentor session."
      );
    } finally {
      setStarting(false);
    }
  }

  async function sendMessage(event) {
    event.preventDefault();

    if (!message.trim() || !sessionId || loading) return;

    const userMessage = message.trim();

    setMessage("");
    setLoading(true);
    setError("");

    try {
      await careerMentorService.sendMessage(sessionId, userMessage);

      const history = await careerMentorService.getMessages(sessionId);
      setMessages(history.messages || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to send message. Please try again."
      );
      setMessage(userMessage);
    } finally {
      setLoading(false);
    }
  }

  function handleFileSelection(event) {
    const selectedFiles = Array.from(event.target.files || []);

    setSubmissionFiles((previousFiles) => {
      const combinedFiles = [...previousFiles, ...selectedFiles];

      // Avoid duplicate files with the same name and size
      return combinedFiles.filter(
        (file, index, array) =>
          array.findIndex(
            (item) =>
              item.name === file.name && item.size === file.size
          ) === index
      );
    });

    event.target.value = "";
  }

  function removeSubmissionFile(indexToRemove) {
    setSubmissionFiles((previousFiles) =>
      previousFiles.filter((_, index) => index !== indexToRemove)
    );
  }

  async function handleSubmitTask(event) {
    event.preventDefault();

    if (
      (!submission.trim() && submissionFiles.length === 0) ||
      !sessionId ||
      evaluating
    ) return;

    setEvaluating(true);
    setError("");
    setEvaluation(null);

    try {
      const result = await careerMentorService.submitTaskWithFiles(
        sessionId,
        submission.trim(),
        submissionFiles
      );

      setEvaluation(result);
      setSubmission("");
      setSubmissionFiles([]);

      const history = await careerMentorService.getMessages(sessionId);
      setMessages(history.messages || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to evaluate your submission. Please try again."
      );
    } finally {
      setEvaluating(false);
    }
  }

useEffect(() => {
  if (initialSessionId) {
    setSessionId(initialSessionId);
  }
}, [initialSessionId]);

useEffect(() => {
  if (resumes.length > 0 && !selectedResumeId) {
    setSelectedResumeId(String(resumes[0].resumeId));
  }
}, [resumes, selectedResumeId]);

  useEffect(() => {
    if (!sessionId) return;

    if (startedSessions.current.has(sessionId)) return;

    startedSessions.current.add(sessionId);

    async function loadMessages() {
      try {
        const history = await careerMentorService.getMessages(sessionId);

        const existingMessages = history.messages || [];

        setMessages(existingMessages);

        // Automatically start teaching for a new roadmap session.
        if (existingMessages.length === 0 && initialSessionId === sessionId) {
          setLoading(true);

          await careerMentorService.sendMessage(
            sessionId,
            "Start teaching me the roadmap task assigned to this session. Explain the topic step by step with simple examples, practical exercises, and a small task to complete."
          );

          const updatedHistory =
            await careerMentorService.getMessages(sessionId);

          setMessages(updatedHistory.messages || []);
        }
      } catch (err) {
        console.error("Failed to load mentor lesson:", err);

        startedSessions.current.delete(sessionId);

        setError(
          err.response?.data?.message ||
            "Unable to start the learning lesson."
        );
      } finally {
        setLoading(false);
      }
    }

    loadMessages();
  }, [sessionId, initialSessionId]);

  return (
    <section className="career-mentor-page">
      <div className="page-heading">
        <p className="eyebrow">YOUR PERSONAL AI GUIDE</p>
        <h1>Career Mentor</h1>
        <p>
          Get career guidance, improve your skills, and prepare
          yourself for your dream job.
        </p>
      </div>

      {!sessionId ? (
        <div className="mentor-welcome">
          <div className="mentor-icon">✦</div>

          <h2>Welcome to your AI Career Mentor!</h2>

          <p>
            Get personalized career guidance based on your resume
            and your dream job role.
          </p>

          <div className="mentor-setup-form">

            <label htmlFor="mentor-resume">
              Select Your Resume
            </label>

            <select
              id="mentor-resume"
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              disabled={starting}
            >
              <option value="">Choose your resume</option>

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
              <p>Please upload a resume in My Resumes first.</p>
            )}

            <label htmlFor="mentor-job-role">
              Target Job Role
            </label>

            <input
              id="mentor-job-role"
              type="text"
              value={targetJobRole}
              onChange={(e) => setTargetJobRole(e.target.value)}
              placeholder="Example: Java Full Stack Developer"
              maxLength={150}
              disabled={starting}
            />

            <button
              type="button"
              onClick={startSession}
              disabled={
                starting ||
                !selectedResumeId ||
                !targetJobRole.trim() ||
                resumes.length === 0
              }
            >
              {starting
                ? "Starting Session..."
                : "Start Personalized Career Guidance"}
            </button>

          </div>
        </div>
      ) : (
        <div className="mentor-chat">
          <div className="mentor-chat-header">
            <div>
              <h2>AI Career Mentor</h2>
              <span>Personalized career guidance</span>
            </div>

            <span className="mentor-status">● Online</span>
          </div>

          <div className="mentor-messages">
            {messages.length === 0 && (
              <div className="mentor-empty">
                <h3>Let's start your career journey!</h3>
                <p>
                  Ask me anything about your technical career.
                </p>
              </div>
            )}

            {messages.map((item, index) => (
              <div
                key={item.id || index}
                className={`mentor-message ${
                  item.role === "USER" ? "user-message" : "ai-message"
                }`}
              >
                <span>
                  {item.role === "USER" ? "You" : "AI Mentor"}
                </span>

                <div className="mentor-markdown">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {item.content || ""}
                  </ReactMarkdown>
                </div>
              </div>
            ))}

            {loading && (
              <div className="mentor-message ai-message">
                <span>AI Mentor</span>
                <p>Thinking...</p>
              </div>
            )}
          </div>

                  {initialSessionId && (
                    <div className="mentor-submission">
                      <h3>Submit Your Learning Task</h3>

                      <p>
                        Completed the lesson? Submit your answer or code
                        for AI evaluation.
                      </p>

                      <form onSubmit={handleSubmitTask}>
                        <textarea
                          value={submission}
                          onChange={(e) => setSubmission(e.target.value)}
                          placeholder="Write your explanation or paste your code here..."
                          rows={6}
                          disabled={evaluating || evaluation?.passed}
                        />

                        <div className="submission-attachment">
                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept="*/*"
                            onChange={handleFileSelection}
                            style={{ display: "none" }}
                            disabled={evaluating || evaluation?.passed}
                          />

                          <button
                            type="button"
                            className="attachment-button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={evaluating || evaluation?.passed}
                          >
                            ＋ Attach Files
                          </button>

                          {submissionFiles.length > 0 && (
                            <div className="submission-file-list">
                              {submissionFiles.map((file, index) => (
                                <div
                                  className="submission-file-item"
                                  key={`${file.name}-${index}`}
                                >
                                  <span>
                                    📎 {file.name}
                                    <small> ({(file.size / 1024).toFixed(1)} KB)</small>
                                  </span>

                                  <button
                                    type="button"
                                    onClick={() => removeSubmissionFile(index)}
                                    disabled={evaluating}
                                    aria-label={`Remove ${file.name}`}
                                  >
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          className="task-submit-button"
                          disabled={
                            evaluating ||
                            (!submission.trim() && submissionFiles.length === 0) ||
                            evaluation?.passed
                          }
                        >
                          {evaluating ? "Evaluating..." : "Submit for Evaluation"}
                        </button>
                      </form>

                      {evaluation && (
                        <div className="mentor-evaluation">
                          <h3>
                            {evaluation.passed
                              ? "Congratulations! Task Passed"
                              : "Not Passed – Keep Learning"}
                          </h3>

                          <p>
                            <strong>Score:</strong> {evaluation.score}/100
                          </p>

                          <p>{evaluation.feedback}</p>

                          {evaluation.strengths?.length > 0 && (
                            <>
                              <h4>Strengths</h4>
                              <ul>
                                {evaluation.strengths.map((item, index) => (
                                  <li key={index}>{item}</li>
                                ))}
                              </ul>
                            </>
                          )}

                          {evaluation.improvements?.length > 0 && (
                            <>
                              <h4>Areas to Improve</h4>
                              <ul>
                                {evaluation.improvements.map((item, index) => (
                                  <li key={index}>{item}</li>
                                ))}
                              </ul>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}

          <form className="mentor-input-area" onSubmit={sendMessage}>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask your career mentor..."
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
            >
              Send
            </button>
          </form>
        </div>
      )}

      {error && (
        <p className="roadmap-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
