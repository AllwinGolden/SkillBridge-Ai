
import React, { useState, useCallback, useEffect, useRef } from "react";
import { mockInterviewService } from "../services/mockInterviewService";
import "../styles/MockInterviews.css";
import InterviewTimer from "../components/InterviewTimer";

const CATEGORIES = ["TECHNICAL", "BEHAVIORAL", "HR"];

const CATEGORY_LABELS = {
  TECHNICAL: "Technical",
  BEHAVIORAL: "Behavioral",
  HR: "HR",
};

const MockInterviews = () => {
  const [formData, setFormData] = useState({
    jobRole: "",
    experienceYears: 0,
    difficulty: "MEDIUM",
    interviewType: "MIXED",
    resumeId: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [interviewDetails, setInterviewDetails] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [interviewId, setInterviewId] = useState(null);

  const [answerText, setAnswerText] = useState("");
  const [submittingAnswer, setSubmittingAnswer] = useState(false);

  const [evaluation, setEvaluation] = useState(null);
  const [completedQuestions, setCompletedQuestions] = useState([]);

  // Store individual question answers and evaluations
  const [answerDrafts, setAnswerDrafts] = useState({});
  const [evaluationsByQuestion, setEvaluationsByQuestion] = useState({});

  const [activeCategory, setActiveCategory] = useState("TECHNICAL");
  const [finalEvaluation, setFinalEvaluation] = useState(null);

  const currentQuestion = questions[currentQuestionIndex];
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [tabWarning, setTabWarning] = useState("");

  const isAwayRef = useRef(false);
  const tabSwitchCountRef = useRef(0);
  const interviewTerminatedRef = useRef(false);
  const [interviewTerminated, setInterviewTerminated] = useState(false);
  const [restoringInterview, setRestoringInterview] = useState(true);
  // Progress calculation
  const progressPercentage =
    questions.length > 0
      ? Math.round((completedQuestions.length / questions.length) * 100)
      : 0;

  // Category-wise question counts
  const categoryCounts = CATEGORIES.reduce((counts, category) => {
    counts[category] = questions.filter(
      (question) => question.category?.toUpperCase() === category
    ).length;

    return counts;
  }, {});

  const categoryCompletedCounts = CATEGORIES.reduce((counts, category) => {
    counts[category] = questions.filter(
      (question) =>
        question.category?.toUpperCase() === category &&
        completedQuestions.includes(question.id)
    ).length;

    return counts;
  }, {});

  // Questions belonging to the selected category
  const activeCategoryQuestions = questions
    .map((question, index) => ({
      ...question,
      originalIndex: index,
    }))
    .filter(
      (question) => question.category?.toUpperCase() === activeCategory
    );

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "experienceYears" || name === "resumeId"
          ? value === ""
            ? ""
            : Number(value)
          : value,
    }));
  };

  // Navigate to a question and restore its saved answer/evaluation
  const navigateToQuestion = (index) => {
    const question = questions[index];

    if (!question) return;

    setCurrentQuestionIndex(index);

    const category = question.category?.toUpperCase();

    setActiveCategory(
      CATEGORIES.includes(category) ? category : "TECHNICAL"
    );

    setAnswerText(
      answerDrafts[question.id] ??
        evaluationsByQuestion[question.id]?.answerText ??
        ""
    );

    setEvaluation(evaluationsByQuestion[question.id] || null);
    setError("");
  };

  // Category tab: automatically select first unanswered question
  const handleCategoryTabClick = (category) => {
    const categoryQuestions = questions
      .map((question, index) => ({ question, index }))
      .filter(
        (item) => item.question.category?.toUpperCase() === category
      );

    if (!categoryQuestions.length) return;

    const firstUnanswered = categoryQuestions.find(
      (item) => !completedQuestions.includes(item.question.id)
    );

    const target = firstUnanswered || categoryQuestions[0];

    navigateToQuestion(target.index);
  };

  useEffect(() => {
    if (!interviewDetails || finalEvaluation || interviewTerminated) return;

    const handleAway = () => {
      if (isAwayRef.current || interviewTerminatedRef.current) return;

      isAwayRef.current = true;

      tabSwitchCountRef.current += 1;

      const count = tabSwitchCountRef.current;

      setTabSwitchCount(count);

      if (count === 1) {
        setTabWarning(
          "Warning 1: Please stay on the interview tab."
        );
      } else if (count === 2) {
        setTabWarning(
          "Warning 2: Switching tabs is not allowed."
        );
      } else if (count === 3) {
        setTabWarning(
          "Final Warning: One more violation will terminate your interview."
        );
     } else if (count >= 4) {
       interviewTerminatedRef.current = true;

       setTabWarning(
         "Interview terminated due to repeated tab switching."
       );

       // Immediately lock the frontend
       setInterviewTerminated(true);

       const activeInterviewId =
         interviewDetails?.id ?? interviewId;

       if (activeInterviewId) {
         mockInterviewService
           .terminateInterview(activeInterviewId)
           .then((result) => {
             console.log("Backend termination successful:", result);
           })
           .catch((error) => {
             console.error(
               "Backend termination failed:",
               error
             );

             setError(
               error.response?.data?.message ||
               "Unable to save interview termination. Please contact support."
             );
           });
       }
     }
    };

    const handleReturn = () => {
      isAwayRef.current = false;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleAway();
      } else {
        handleReturn();
      }
    };

    const handleBlur = () => {
      handleAway();
    };

    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleReturn);
    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleReturn);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
 }, [interviewDetails, finalEvaluation, interviewTerminated]);

 // Restore interview after browser refresh
 useEffect(() => {
   const savedInterviewId = localStorage.getItem(
     "skillbridge_active_mock_interview_id"
   );

   if (!savedInterviewId) {
     setRestoringInterview(false);
     return;
   }

   const restoreInterview = async () => {
     try {
       const interviewData =
         await mockInterviewService.getInterviewById(
           Number(savedInterviewId)
         );

     console.log("RESUMED INTERVIEW:", interviewData);
     console.log("RESUMED ID:", interviewData.id);
     console.log("RESUMED TYPE:", interviewData.interviewType);
     console.log("RESUMED EXPIRY:", interviewData.expiresAt);

       if (interviewData.status === "TERMINATED") {
         setInterviewId(interviewData.id);
         setInterviewDetails(interviewData);
         setInterviewTerminated(true);
         interviewTerminatedRef.current = true;
         return;
       }

      if (interviewData.status === "IN_PROGRESS") {
        const restoredQuestions = interviewData.questions || [];

        // Restore answered question IDs
        const restoredCompletedQuestions = restoredQuestions
          .filter((question) => question.answered)
          .map((question) => question.id);

        // Restore previously submitted answers
        const restoredAnswerDrafts = {};
        const restoredEvaluations = {};

        restoredQuestions.forEach((question) => {
          if (question.answered && question.evaluation) {
            restoredAnswerDrafts[question.id] =
              question.evaluation.answerText || "";

            restoredEvaluations[question.id] =
              question.evaluation;
          }
        });

        // Find the first unanswered question
        const firstUnansweredIndex = restoredQuestions.findIndex(
          (question) => !question.answered
        );

        const initialIndex =
          firstUnansweredIndex !== -1
            ? firstUnansweredIndex
            : 0;

        const initialQuestion = restoredQuestions[initialIndex];

        setInterviewId(interviewData.id);
        setInterviewDetails(interviewData);
        setQuestions(restoredQuestions);

        setCompletedQuestions(restoredCompletedQuestions);
        setAnswerDrafts(restoredAnswerDrafts);
        setEvaluationsByQuestion(restoredEvaluations);

        setCurrentQuestionIndex(initialIndex);
        setAnswerText(
          initialQuestion?.answered
            ? restoredAnswerDrafts[initialQuestion.id] || ""
            : ""
        );

        setEvaluation(
          initialQuestion?.answered
            ? restoredEvaluations[initialQuestion.id] || null
            : null
        );

        setActiveCategory(
          initialQuestion?.category?.toUpperCase() || "TECHNICAL"
        );

        return;
      }

       localStorage.removeItem(
         "skillbridge_active_mock_interview_id"
       );
     } catch (error) {
       console.error("Interview restoration failed:", error);

       setError(
         error.response?.data?.message ||
         "Unable to restore your previous interview."
       );
     } finally {
       setRestoringInterview(false);
     }
   };

   restoreInterview();
 }, []);

  // Create interview
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    setInterviewDetails(null);
    setQuestions([]);
    setInterviewId(null);

    setCompletedQuestions([]);
    setEvaluation(null);
    setFinalEvaluation(null);

    setCurrentQuestionIndex(0);
    setAnswerText("");

    setAnswerDrafts({});
    setEvaluationsByQuestion({});
    setActiveCategory("TECHNICAL");

    try {
      const payload = {
        ...formData,
        experienceYears: Number(formData.experienceYears),
        resumeId: formData.resumeId
          ? Number(formData.resumeId)
          : null,
      };

      const createdInterview =
        await mockInterviewService.createInterview(payload);

      console.log("Created Interview:", createdInterview);

      const newInterviewId = createdInterview.interview?.id;

      if (!newInterviewId) {
        throw new Error("Interview ID not found in API response.");
      }

      setInterviewId(newInterviewId);

      localStorage.setItem(
        "skillbridge_active_mock_interview_id",
        String(newInterviewId)
      );

      const interviewData =
        await mockInterviewService.getInterviewById(newInterviewId);

      console.log("Interview Details:", interviewData);

      const loadedQuestions = interviewData.questions || [];

      if (!loadedQuestions.length) {
        throw new Error("No interview questions found.");
      }
      console.log("Interview Expiry:", interviewData.expiresAt);
      console.log("Interview Start:", interviewData.startedAt);
      console.log("Current Time:", new Date().toISOString());
      setInterviewDetails(interviewData);
      setQuestions(loadedQuestions);

      setActiveCategory(
        loadedQuestions[0].category?.toUpperCase() || "TECHNICAL"
      );
    } catch (err) {
      console.error("Mock Interview Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to create or load mock interview."
      );
    } finally {
      setLoading(false);
    }
  };

  // Submit answer
  const handleSubmitAnswer = async () => {
    if (!answerText.trim()) {
      setError("Please enter your answer.");
      return;
    }

    const activeInterviewId =
      interviewDetails?.interviewId ??
      interviewDetails?.id ??
      interviewId;

    const question = questions[currentQuestionIndex];

    if (!activeInterviewId) {
      setError("Interview ID is missing. Please restart the interview.");
      return;
    }

    if (!question?.id) {
      setError("Question ID is missing.");
      return;
    }

    if (completedQuestions.includes(question.id)) {
      setError("This question has already been submitted.");
      return;
    }

    setError("");
    setSubmittingAnswer(true);

    try {
      const submittedAnswer = answerText.trim();

      const result = await mockInterviewService.submitAnswer(
        activeInterviewId,
        question.id,
        submittedAnswer
      );

      console.log("Answer Evaluation:", result);

      // Save answer and evaluation only after successful API response
      setEvaluation(result);

      setAnswerDrafts((prev) => ({
        ...prev,
        [question.id]: submittedAnswer,
      }));

      setEvaluationsByQuestion((prev) => ({
        ...prev,
        [question.id]: result,
      }));

      setCompletedQuestions((prev) =>
        prev.includes(question.id)
          ? prev
          : [...prev, question.id]
      );
    } catch (err) {
      console.error("Answer Submission Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to submit answer."
      );
    } finally {
      setSubmittingAnswer(false);
    }
  };

  // Move to next question
  const handleNextQuestion = () => {
    const nextUnansweredIndex = questions.findIndex(
      (question, index) =>
        index > currentQuestionIndex &&
        !completedQuestions.includes(question.id)
    );

    if (nextUnansweredIndex !== -1) {
      navigateToQuestion(nextUnansweredIndex);
    }
  };
  // Complete interview
  const handleCompleteInterview = async () => {
    if (completedQuestions.length !== questions.length) {
      setError("Please answer all questions before completing the interview.");
      return;
    }

    const activeInterviewId =
      interviewDetails?.interviewId ??
      interviewDetails?.id ??
      interviewId;

    if (!activeInterviewId) {
      setError("Interview ID is missing.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const result =
        await mockInterviewService.completeInterview(activeInterviewId);

      console.log("Final Interview Evaluation:", result);

      setFinalEvaluation(result);
    } catch (err) {
      console.error("Final Evaluation Error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to generate final evaluation."
      );
    } finally {
      setLoading(false);
    }
  };

 const handleTimerExpire = useCallback(async () => {
   const activeInterviewId = interviewDetails?.id ?? interviewId;

   if (
     !activeInterviewId ||
     timerCompletionStartedRef.current ||
     finalEvaluation ||
     interviewTerminatedRef.current
   ) {
     return;
   }

   timerCompletionStartedRef.current = true;
   setError("");
   setLoading(true);

   try {
     const result =
       await mockInterviewService.completeInterview(activeInterviewId);

     setFinalEvaluation(result);

     localStorage.removeItem("skillbridge_active_mock_interview_id");
   } catch (error) {
     console.error("Auto completion failed:", error);

     setError(
       error.response?.data?.message ||
       "Unable to complete interview. Please try again."
     );

     timerCompletionStartedRef.current = false;
   } finally {
     setLoading(false);
   }
 }, [interviewDetails?.id, interviewId, finalEvaluation]);

  // Start a new interview
  // Start a new interview
  const handleNewInterview = () => {
    // Clear previous interview from browser storage
    localStorage.removeItem(
      "skillbridge_active_mock_interview_id"
    );

    // Reset interview details
    setInterviewDetails(null);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setInterviewId(null);

    // Reset answers and evaluations
    setAnswerText("");
    setEvaluation(null);
    setCompletedQuestions([]);
    setAnswerDrafts({});
    setEvaluationsByQuestion({});

    // Reset interview status
    setActiveCategory("TECHNICAL");
    setFinalEvaluation(null);
    setInterviewTerminated(false);
    interviewTerminatedRef.current = false;
    timerCompletionStartedRef.current = false;
    // Reset tab-switch tracking
    setTabSwitchCount(0);
    tabSwitchCountRef.current = 0;
    setTabWarning("");
    isAwayRef.current = false;

    // Clear errors
    setError("");
  };

  // Display feedback fields
  const renderFeedback = (value) => {
    if (Array.isArray(value)) {
      return (
        <ul>
          {value.map((item, index) => (
            <li key={index}>
              {typeof item === "object"
                ? JSON.stringify(item)
                : item}
            </li>
          ))}
        </ul>
      );
    }

    if (typeof value === "string") {
      return <p>{value}</p>;
    }

    if (value && typeof value === "object") {
      return (
        <pre className="text-wrap">
          {JSON.stringify(value, null, 2)}
        </pre>
      );
    }

    return null;
  };

  // Individual question evaluation display
  const renderQuestionEvaluation = (result) => {
    if (!result) return null;

    const scoreFields = [
      ["Correctness", result.correctnessScore],
      ["Relevance", result.relevanceScore],
      ["Clarity", result.clarityScore],
      ["Completeness", result.completenessScore],
    ];

    return (
      <div className="question-evaluation mt-4">
        <h5>AI Evaluation</h5>

        <div className="question-card mb-3">
          <h4 className="text-success">
            {result.totalScore ?? "N/A"}/10
          </h4>
          <p className="text-muted mb-3">Overall Question Score</p>

          <div className="row g-3">
            {scoreFields.map(([label, score]) => (
              <div className="col-6 col-md-3" key={label}>
                <div className="border rounded p-3 text-center h-100">
                  <small className="text-muted">{label}</small>
                  <h5 className="mb-0">{score ?? "N/A"}/10</h5>
                </div>
              </div>
            ))}
          </div>
        </div>

        {result.strengths && (
          <div className="question-card mb-3">
            <h6>Strengths</h6>
            {renderFeedback(result.strengths)}
          </div>
        )}

        {result.weaknesses && (
          <div className="question-card mb-3">
            <h6>Areas to Improve</h6>
            {renderFeedback(result.weaknesses)}
          </div>
        )}

        {result.improvementSuggestions && (
          <div className="question-card mb-3">
            <h6>Improvement Suggestions</h6>
            {renderFeedback(result.improvementSuggestions)}
          </div>
        )}

        {result.modelAnswer && (
          <div className="question-card mb-3">
            <h6>Recommended Model Answer</h6>
            {renderFeedback(result.modelAnswer)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="container-fluid py-4 mock-interviews-page">
      <div className="mb-4">
        <h2>Mock Interviews</h2>

        <p className="page-description">
          Practice interviews with AI-powered questions and feedback.
        </p>
      </div>

      <div className="mock-interview-card">
        <div className="card-body p-4">

          {/* Error Message */}
          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

      {restoringInterview && (
        <div className="text-center p-4">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-3">Restoring your interview...</p>
        </div>
      )}

          {/* Interview Creation Form */}
          {!restoringInterview && !interviewDetails && (
            <form onSubmit={handleSubmit}>
              <h5 className="mb-4">Create New Interview</h5>

              <div className="mb-3">
                <label className="form-label">Target Job Role</label>

                <input
                  type="text"
                  className="form-control"
                  name="jobRole"
                  value={formData.jobRole}
                  onChange={handleChange}
                  placeholder="e.g. Java Full Stack Developer"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Experience (Years)</label>

                <input
                  type="number"
                  className="form-control"
                  name="experienceYears"
                  min="0"
                  value={formData.experienceYears}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Difficulty</label>

                <select
                  className="form-select"
                  name="difficulty"
                  value={formData.difficulty}
                  onChange={handleChange}
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Interview Type</label>

                <select
                  className="form-select"
                  name="interviewType"
                  value={formData.interviewType}
                  onChange={handleChange}
                >
                  <option value="TECHNICAL">Technical</option>
                  <option value="BEHAVIORAL">Behavioral</option>
                  <option value="HR">HR</option>
                  <option value="MIXED">Mixed</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">
                  Resume ID (Optional)
                </label>

                <input
                  type="number"
                  className="form-control"
                  name="resumeId"
                  value={formData.resumeId}
                  onChange={handleChange}
                  placeholder="Enter your saved resume ID"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? "Generating..." : "Start Mock Interview"}
              </button>
            </form>
          )}

          {/* Interview Workspace */}
          {interviewDetails && !finalEvaluation && !interviewTerminated && (
            <div className="interview-workspace">

{tabWarning && (
  <div className={`tab-warning ${
    tabSwitchCount >= 3 ? "tab-warning-danger" : ""
  }`}>
    <strong>
      {tabSwitchCount >= 4
        ? "Interview Terminated"
        : `Tab Switch Warning ${tabSwitchCount}/3`}
    </strong>

    <p className="mb-0">{tabWarning}</p>
  </div>
)}

    <div className="interview-header mb-4">
      <div className="interview-header-info">
        <h5>Interview Questions</h5>

        <p className="mb-1">
          {interviewDetails?.jobRole}
        </p>

        <span className="badge bg-primary">
          {interviewDetails?.interviewType} Interview
        </span>

        <span className="badge bg-secondary ms-2">
          {questions.length} Questions
        </span>
      </div>

      <InterviewTimer
        expiresAt={interviewDetails?.expiresAt}
        onExpire={handleTimerExpire}
      />
    </div>

              {/* Progress Information */}
              <div className="question-progress-info">
                <span>
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>

                <span>
                  {completedQuestions.length}/{questions.length} Answered
                  ({progressPercentage}%)
                </span>
              </div>

              <div
                className="progress mb-4"
                style={{ height: "8px" }}
              >
                <div
                  className="progress-bar"
                  role="progressbar"
                  style={{
                    width: `${progressPercentage}%`,
                    transition: "width 0.5s ease-in-out",
                  }}
                  aria-valuenow={progressPercentage}
                  aria-valuemin="0"
                  aria-valuemax="100"
                />
              </div>

              {/* Category Tabs */}
              <div className="category-navigation mb-4">
                <div className="d-flex flex-wrap gap-2">
                  {CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      className={`btn ${
                        activeCategory === category
                          ? "btn-primary"
                          : "btn-outline-secondary"
                      }`}
                      disabled={categoryCounts[category] === 0}
                      onClick={() =>
                        handleCategoryTabClick(category)
                      }
                    >
                      {CATEGORY_LABELS[category]}

                      <span className="ms-2">
                        {categoryCompletedCounts[category]}/
                        {categoryCounts[category]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Navigator */}
              <div className="question-navigator mb-4">
                <p className="fw-semibold mb-2">
                  {CATEGORY_LABELS[activeCategory]} Questions
                </p>

                <div className="d-flex flex-wrap gap-2">
                  {activeCategoryQuestions.map((question) => {
                    const isAnswered = completedQuestions.includes(
                      question.id
                    );

                    const isCurrent =
                      currentQuestionIndex === question.originalIndex;

                    return (
                      <button
                        key={question.id}
                        type="button"
                        className={`btn btn-sm ${
                          isCurrent
                            ? "btn-primary"
                            : isAnswered
                              ? "btn-success"
                              : "btn-outline-secondary"
                        }`}
                        onClick={() =>
                          navigateToQuestion(question.originalIndex)
                        }
                        title={
                          isAnswered
                            ? "Review answered question"
                            : "Unanswered question"
                        }
                      >
                        {question.questionOrder ||
                          question.originalIndex + 1}

                        {isAnswered ? " ✓" : ""}
                      </button>
                    );
                  })}
                </div>

                <small className="text-muted d-block mt-2">
                  Green = Answered | Blue = Current | Grey = Unanswered
                </small>
              </div>

              {/* Current Question */}
              {currentQuestion && (
                <div className="question-card">
                  <p className="text-muted mb-2">
                    Question {currentQuestionIndex + 1}
                    {currentQuestion.category &&
                      ` • ${currentQuestion.category}`}
                  </p>

                  <h5 className="question-text">
                    {currentQuestion.question}
                  </h5>

                  <label className="form-label mt-4">
                    Your Answer
                  </label>

                  <textarea
                    className="form-control"
                    rows="6"
                    placeholder="Type your answer here..."
                    value={answerText}
                    onChange={(e) => {
                      const value = e.target.value;

                      setAnswerText(value);

                      if (currentQuestion.id) {
                        setAnswerDrafts((prev) => ({
                          ...prev,
                          [currentQuestion.id]: value,
                        }));
                      }
                    }}
                    disabled={!!evaluation || submittingAnswer}
                  />

                  {/* Submit Answer */}
                  {!evaluation && (
                    <button
                      type="button"
                      className="btn btn-primary mt-3"
                      onClick={handleSubmitAnswer}
                      disabled={
                        submittingAnswer || !answerText.trim()
                      }
                    >
                      {submittingAnswer
                        ? "Evaluating..."
                        : "Submit & Save Answer"}
                    </button>
                  )}

                  {/* Individual AI Evaluation */}
                  {evaluation && (
                    <>
                      {renderQuestionEvaluation(evaluation)}

                      <div className="d-flex flex-wrap gap-2 mt-3">
                        {currentQuestionIndex < questions.length - 1 ? (
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={handleNextQuestion}
                          >
                            Next Question
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-success"
                            onClick={handleCompleteInterview}
                            disabled={
                              loading ||
                              completedQuestions.length !== questions.length
                            }
                          >
                            {loading
                              ? "Generating Report..."
                              : "Complete Interview & View Report"}
                          </button>
                        )}
                      </div>

                      <small className="text-muted d-block mt-2">
                        You can use the category tabs and question numbers
                        to review your previous answers.
                      </small>
                    </>
                  )}
                </div>
              )}

              {/* Complete Interview Button */}
              {completedQuestions.length === questions.length &&
                questions.length > 0 &&
                currentQuestionIndex < questions.length - 1 && (
                  <div className="mt-4">
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={handleCompleteInterview}
                      disabled={loading}
                    >
                      {loading
                        ? "Generating Report..."
                        : "Complete Interview & View Report"}
                    </button>
                  </div>
                )}
            </div>
          )}

      {/* Interview Terminated Screen */}
      {interviewTerminated && (
        <div className="interview-terminated-screen">

          <div className="termination-icon">
            <i className="bi bi-shield-lock-fill"></i>
          </div>

          <h2>Interview Terminated</h2>

          <p className="termination-message">
            Your interview has been terminated due to repeated tab switching.
          </p>

          <div className="termination-details">
            <div>🔒 Timer: Stopped</div>
            <div>🔒 Questions: Locked</div>
            <div>🔒 Answer Submission: Disabled</div>
            <div>🔒 Next Question: Disabled</div>
            <div>🔒 Resume Interview: Not Allowed</div>
          </div>

          <p className="termination-note">
            This interview cannot be resumed.
          </p>

          <button
            type="button"
            className="btn btn-primary mt-3"
            onClick={handleNewInterview}
          >
            Start New Mock Interview
          </button>

        </div>
      )}



          {/* Final Interview Report */}
          {finalEvaluation && (
            <div className="final-interview-report">
              <div className="text-center mb-4">
                <h2>Interview Completed!</h2>

                <p className="text-muted">
                  Your AI-powered interview performance report
                </p>
              </div>

              <div className="row g-3 mb-4">
                <div className="col-md-4">
                  <div className="question-card text-center h-100">
                    <h6>Overall Percentage</h6>

                    <h2 className="text-success">
                      {finalEvaluation.percentage != null
                        ? `${finalEvaluation.percentage}%`
                        : "N/A"}
                    </h2>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="question-card text-center h-100">
                    <h6>Total Score</h6>

                    <h2>
                      {finalEvaluation.totalScore ?? "N/A"}
                      {finalEvaluation.maximumScore != null &&
                        `/${finalEvaluation.maximumScore}`}
                    </h2>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="question-card text-center h-100">
                    <h6>Questions Completed</h6>

                    <h2>
                      {completedQuestions.length}/{questions.length}
                    </h2>
                  </div>
                </div>
              </div>

              {/* Overall Feedback */}
              {finalEvaluation.overallFeedback && (
                <div className="question-card mb-3">
                  <h5>Overall Feedback</h5>
                  {renderFeedback(finalEvaluation.overallFeedback)}
                </div>
              )}

              {/* Category-wise Performance */}
              <div className="question-card mb-3">
                <h5>Category-wise Performance</h5>

                <div className="row g-3">
                  {CATEGORIES.map((category) => {
                    const categoryQuestions = questions.filter(
                      (question) =>
                        question.category?.toUpperCase() === category
                    );

                    const categoryScores = categoryQuestions
                      .map(
                        (question) =>
                          evaluationsByQuestion[question.id]?.totalScore
                      )
                      .filter((score) => score != null);

                    const total = categoryScores.reduce(
                      (sum, score) => sum + Number(score),
                      0
                    );

                    const average =
                      categoryScores.length > 0
                        ? (total / categoryScores.length).toFixed(1)
                        : "N/A";

                    return (
                      <div className="col-md-4" key={category}>
                        <div className="border rounded p-3 h-100">
                          <h6>{CATEGORY_LABELS[category]}</h6>

                          <h4>{average}/10</h4>

                          <small className="text-muted">
                            {categoryScores.length}/
                            {categoryQuestions.length} evaluated
                          </small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Individual Question Results */}
              <div className="question-card mb-3">
                <h5>Individual Question Results</h5>

                {questions.map((question, index) => {
                  const result = evaluationsByQuestion[question.id];

                  return (
                    <div
                      className="border rounded p-3 mb-3"
                      key={question.id}
                    >
                      <div className="d-flex justify-content-between flex-wrap gap-2">
                        <strong>
                          Question {index + 1} •{" "}
                          {CATEGORY_LABELS[
                            question.category?.toUpperCase()
                          ] || question.category}
                        </strong>

                        <span className="badge bg-success">
                          {result?.totalScore ?? "N/A"}/10
                        </span>
                      </div>

                      <p className="mt-2 mb-2">
                        {question.question}
                      </p>

                      {result && (
                        <details>
                          <summary>View Answer & Feedback</summary>

                          <div className="mt-3">
                            <h6>Your Answer</h6>
                            {renderFeedback(result.answerText)}

                            <h6>Strengths</h6>
                            {renderFeedback(result.strengths)}

                            <h6>Areas to Improve</h6>
                            {renderFeedback(result.weaknesses)}

                            <h6>Improvement Suggestions</h6>
                            {renderFeedback(result.improvementSuggestions)}

                            <h6>Model Answer</h6>
                            {renderFeedback(result.modelAnswer)}
                          </div>
                        </details>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Complete API Response */}
              <details className="mt-3 mb-4">
                <summary>
                  View Complete Evaluation Response
                </summary>

                <pre className="mt-3 text-wrap">
                  {JSON.stringify(finalEvaluation, null, 2)}
                </pre>
              </details>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleNewInterview}
              >
                Start New Interview
              </button>
            </div>
          )}

          {/* Interview Status */}
        {interviewDetails && !finalEvaluation && !interviewTerminated && (
            <div className="alert alert-success mt-4">
              <h6>Interview Created Successfully!</h6>

              <p className="mb-1">
                Interview ID:{" "}
                {interviewDetails.interviewId ?? interviewDetails.id}
              </p>

              <p className="mb-0">
                Questions Loaded: {questions.length}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MockInterviews;
