
import { useEffect, useRef, useState } from "react";
import "../styles/InterviewTimer.css";

export default function InterviewTimer({ expiresAt, onExpire }) {
  const [remaining, setRemaining] = useState(null);
  const expiredCalled = useRef(false);

  useEffect(() => {
    expiredCalled.current = false;

    if (!expiresAt) {
      setRemaining(null);
      return;
    }

    const expiryTime = new Date(expiresAt).getTime();

    if (!Number.isFinite(expiryTime)) {
      setRemaining(null);
      return;
    }

    const updateTimer = () => {
      const seconds = Math.max(
        0,
        Math.floor((expiryTime - Date.now()) / 1000)
      );

      setRemaining(seconds);

      if (seconds === 0 && !expiredCalled.current) {
        expiredCalled.current = true;
        onExpire?.();
      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  const safeRemaining = remaining ?? 0;

  const hours = Math.floor(safeRemaining / 3600);
  const minutes = Math.floor((safeRemaining % 3600) / 60);
  const seconds = safeRemaining % 60;

  const isExpired = remaining !== null && remaining === 0;
  const isWarning = remaining !== null && remaining > 0 && remaining <= 120;

  const formattedTime = hours > 0
    ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  if (remaining === null) {
    return (
      <div className="interview-timer">
        <div className="timer-icon">◷</div>
        <div className="timer-content">
          <span className="timer-label">Interview Timer</span>
          <div className="timer-value">--:--</div>
          <span className="timer-label">Timer unavailable</span>
        </div>
      </div>
    );
  }

return (
  <div className={`interview-timer ${
    isExpired ? "timer-expired" :
    isWarning ? "timer-warning" : ""
  }`}>
    <div className="timer-icon">◷</div>

    <div className="timer-content">
      <span className="timer-label">
        {isExpired
          ? "Time Expired"
          : isWarning
          ? "Hurry Up! Time Remaining"
          : "Time Remaining"}
      </span>

      <div className="timer-value">
        {formattedTime}
      </div>

      {isWarning && !isExpired && (
        <span className="timer-warning-message">
          ⚠ Only 2 minutes left! Complete your answers.
        </span>
      )}
    </div>
  </div>
);

}
