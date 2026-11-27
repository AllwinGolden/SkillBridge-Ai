
import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { careerMentorService } from "../services/careerMentorService";
import "../styles/FloatingChatbot.css";

export default function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");

  const [starting, setStarting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attachedFiles, setAttachedFiles] = useState([]);

  const fileInputRef = useRef(null);
  const startingRef = useRef(false);

  // Identifies the currently active chatbot session.
  // Incrementing this invalidates pending requests from old chats.
  const chatVersionRef = useRef(0);

  // Start a fresh chatbot session whenever the window opens.
  useEffect(() => {
    if (!isOpen || startingRef.current) return;

    const currentVersion = chatVersionRef.current;
    let cancelled = false;

    async function initializeChat() {
      try {
        startingRef.current = true;

        setStarting(true);
        setLoading(false);
        setError("");
        setSessionId(null);
        setMessages([]);

        const response =
          await careerMentorService.startGlobalChatSession();

        if (
          cancelled ||
          currentVersion !== chatVersionRef.current
        ) {
          return;
        }

        const newSessionId = response.sessionId;

        if (!newSessionId) {
          throw new Error("Session ID was not received.");
        }

        setSessionId(newSessionId);

        // New session starts with an empty visible conversation.
        // Previous sessions are not deleted.
        setMessages([]);

      } catch (err) {
        if (
          !cancelled &&
          currentVersion === chatVersionRef.current
        ) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to start the chatbot."
          );
        }
      } finally {
        if (
          !cancelled &&
          currentVersion === chatVersionRef.current
        ) {
          startingRef.current = false;
          setStarting(false);
        }
      }
    }

    initializeChat();

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  function handleFileSelection(event) {
    const selectedFiles = Array.from(event.target.files || []);

    setAttachedFiles((previousFiles) => {
      const combinedFiles = [...previousFiles, ...selectedFiles];

      return combinedFiles.filter(
        (file, index, array) =>
          array.findIndex(
            (item) =>
              item.name === file.name &&
              item.size === file.size &&
              item.lastModified === file.lastModified
          ) === index
      );
    });

    event.target.value = "";
  }

  function removeAttachedFile(indexToRemove) {
    setAttachedFiles((previousFiles) =>
      previousFiles.filter((_, index) => index !== indexToRemove)
    );
  }

  // Send message to AI
  async function handleSendMessage(event) {
    event.preventDefault();

    const userMessage = message.trim();
    const currentSessionId = sessionId;
    const currentVersion = chatVersionRef.current;
    const currentFiles = [...attachedFiles];

    if (
      (!userMessage && currentFiles.length === 0) ||
      !currentSessionId ||
      loading ||
      starting
    ) {
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      if (currentFiles.length > 0) {
        await careerMentorService.sendMessageWithFiles(
          currentSessionId,
          userMessage,
          currentFiles
        );
      } else {
        await careerMentorService.sendMessage(
          currentSessionId,
          userMessage
        );
      }

      // Ignore responses belonging to a closed or previous chat.
      if (currentVersion !== chatVersionRef.current) return;

      const history = await careerMentorService.getMessages(
        currentSessionId
      );

      if (currentVersion !== chatVersionRef.current) return;

      setMessages(history.messages || []);
      setAttachedFiles([]);

    } catch (err) {
      if (currentVersion !== chatVersionRef.current) return;

      setMessage(userMessage);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to send message. Please try again."
      );
    } finally {
      if (currentVersion === chatVersionRef.current) {
        setLoading(false);
      }
    }
  }

  // Retry session creation
  function handleRetry() {
    handleClose();
    setIsOpen(true);
  }

  // Close and reset the visible chat.
  // Backend conversation history is not deleted.
  function handleClose() {
    // Invalidate all pending requests from this chat.
    chatVersionRef.current += 1;

    startingRef.current = false;

    setIsOpen(false);
    setIsMaximized(false);

    // Clear visible conversation state.
    setSessionId(null);
    setMessages([]);
    setMessage("");
    setAttachedFiles([]);
    setError("");

    setStarting(false);
    setLoading(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleSuggestion(text) {
    setMessage(text);
  }

  function handleOpen() {
    // Every new opening gets a fresh visible conversation.
    chatVersionRef.current += 1;

    startingRef.current = false;

    setSessionId(null);
    setMessages([]);
    setMessage("");
    setAttachedFiles([]);
    setError("");

    setStarting(false);
    setLoading(false);
    setIsMaximized(false);

    setIsOpen(true);
  }

  return (
    <div className="floating-chatbot">

      {!isOpen && (
        <button
          className="chatbot-launcher"
          onClick={handleOpen}
          aria-label="Open SkillBridge AI chat"
        >
          <span className="chatbot-robot">🤖</span>

          <span className="chatbot-launcher-text">
            <strong>SkillBridge AI</strong>
            <small>Ask me anything</small>
          </span>
        </button>
      )}

      {isOpen && (
        <div
          className={`chatbot-window ${
            isMaximized ? "maximized" : ""
          }`}
        >
          {/* HEADER */}
          <div className="chatbot-header">

            <div className="chatbot-header-info">
              <div className="chatbot-avatar">🤖</div>

              <div>
                <h3>SkillBridge AI</h3>

                <span>
                  <i className="chatbot-online-dot"></i>
                  Your Personal AI Assistant
                </span>
              </div>
            </div>

            <div className="chatbot-header-actions">

              <button
                className="chatbot-maximize"
                onClick={() => setIsMaximized(!isMaximized)}
                aria-label={
                  isMaximized ? "Minimize chatbot" : "Maximize chatbot"
                }
                title={isMaximized ? "Minimize" : "Maximize"}
              >
                {isMaximized ? "❐" : "□"}
              </button>

              <button
                className="chatbot-close"
                onClick={handleClose}
                aria-label="Close chatbot and start fresh next time"
                title="Close chat"
              >
                ×
              </button>

            </div>
          </div>

          {/* MESSAGES */}
          <div className="chatbot-messages">

            {starting && (
              <div className="chatbot-welcome">
                <div className="chatbot-welcome-icon">🤖</div>
                <h3>Starting SkillBridge AI...</h3>
                <p>
                  Please wait while I connect to your assistant.
                </p>
              </div>
            )}

            {!starting && error && (
              <div className="chatbot-welcome">
                <h3>Oops! Something went wrong.</h3>
                <p>{error}</p>

                {!sessionId && (
                  <button onClick={handleRetry}>
                    Try Again
                  </button>
                )}
              </div>
            )}

            {!starting && !error && messages.length === 0 && (
              <div className="chatbot-welcome">
                <div className="chatbot-welcome-icon">🤖</div>

                <h3>Hey there! 👋</h3>

                <p>
                  I'm your SkillBridge AI assistant.
                  How can I help you today?
                </p>

                <div className="chatbot-suggestions">
                  <button
                    onClick={() => handleSuggestion("Help me learn Java")}
                  >
                    Learn Java
                  </button>

                  <button
                    onClick={() =>
                      handleSuggestion(
                        "Help me prepare for technical interviews"
                      )
                    }
                  >
                    Interview Preparation
                  </button>

                  <button
                    onClick={() =>
                      handleSuggestion("Give me career guidance")
                    }
                  >
                    Career Guidance
                  </button>
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.messageId}
                className={`chatbot-message ${
                  msg.role === "USER"
                    ? "user-message"
                    : "assistant-message"
                }`}
              >
                <div className="chatbot-message-content">
                  {msg.role === "ASSISTANT" ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chatbot-message assistant-message">
                <div className="chatbot-message-content">
                  SkillBridge AI is thinking...
                </div>
              </div>
            )}

          </div>

          {/* INPUT */}
          <form
            className="chatbot-input-area"
            onSubmit={handleSendMessage}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="*/*"
              onChange={handleFileSelection}
              style={{ display: "none" }}
              disabled={starting || loading || !sessionId}
            />

            <button
              type="button"
              className="chatbot-attach-button"
              onClick={() => fileInputRef.current?.click()}
              disabled={starting || loading || !sessionId}
              aria-label="Attach files"
              title="Attach files"
            >
              +
            </button>

            <input
              type="text"
              placeholder="Ask me anything..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={starting || loading || !sessionId}
            />

            <button
              type="submit"
              disabled={
                starting ||
                loading ||
                !sessionId ||
                (!message.trim() && attachedFiles.length === 0)
              }
              aria-label="Send message"
            >
              ➤
            </button>
          </form>

          {/* ATTACHED FILES */}
          {attachedFiles.length > 0 && (
            <div className="chatbot-attached-files">
              {attachedFiles.map((file, index) => (
                <div
                  className="chatbot-attached-file"
                  key={`${file.name}-${index}`}
                >
                  <span>
                    📎 {file.name}
                    <small>
                      {" "}({(file.size / 1024).toFixed(1)} KB)
                    </small>
                  </span>

                  <button
                    type="button"
                    onClick={() => removeAttachedFile(index)}
                    disabled={loading}
                    aria-label={`Remove ${file.name}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* FOOTER */}
          <div className="chatbot-powered">
            Powered by SkillBridge AI
          </div>

        </div>
      )}

    </div>
  );
}
