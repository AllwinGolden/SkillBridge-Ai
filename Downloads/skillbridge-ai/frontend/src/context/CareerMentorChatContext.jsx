
import { createContext, useContext, useState } from "react";

const CareerMentorChatContext = createContext(null);

export function CareerMentorChatProvider({ children }) {
  const [sharedSessionId, setSharedSessionId] = useState(null);
  const [resumeId, setResumeId] = useState(null);
  const [targetJobRole, setTargetJobRole] = useState("");

  function shareCareerMentorSession(sessionId, selectedResumeId, role) {
    setSharedSessionId(sessionId);
    setResumeId(selectedResumeId);
    setTargetJobRole(role);
  }

  const value = {
    sharedSessionId,
    resumeId,
    targetJobRole,
    shareCareerMentorSession,
  };

  return (
    <CareerMentorChatContext.Provider value={value}>
      {children}
    </CareerMentorChatContext.Provider>
  );
}

export function useCareerMentorChat() {
  const context = useContext(CareerMentorChatContext);

  if (!context) {
    throw new Error(
      "useCareerMentorChat must be used inside CareerMentorChatProvider"
    );
  }

  return context;
}
