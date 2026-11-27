
import api from "../api/axios";

export const careerMentorService = {

  // Start General AI Chat or Personalized Career Session
  async startGeneralSession(resumeId = null, targetJobRole = null) {

    const url = "/ai/career-mentor/sessions/general";

    // Personalized Career Mentor session
    if (resumeId && targetJobRole) {
      const response = await api.post(url, {
        resumeId,
        targetJobRole,
      });

      return response.data;
    }

    const response = await api.post(url);

    return response.data;
  },

  // Start a separate Global Chatbot session
  async startGlobalChatSession() {
    const response = await api.post(
      "/ai/career-mentor/sessions/global"
    );

    return response.data;
  },

  // Send Message to AI Mentor
  async sendMessage(sessionId, message) {
    const response = await api.post(
      `/ai/career-mentor/sessions/${sessionId}/messages`,
      { message }
    );

    return response.data;
  },

  // Get Chat History
  async getMessages(sessionId) {
    const response = await api.get(
      `/ai/career-mentor/sessions/${sessionId}/messages`
    );

    return response.data;
  },

  // Submit Roadmap Task for AI Evaluation
  async submitTask(sessionId, submissionContent) {
    const response = await api.post(
      `/ai/career-mentor/sessions/${sessionId}/submit`,
      { submissionContent }
    );

    return response.data;
  },


  // Start a Roadmap Task Learning Session
  async startTaskSession(roadmapId, taskId) {
    const response = await api.post(
      `/ai/career-mentor/sessions/roadmap/${roadmapId}/tasks/${taskId}`
    );

    return response.data;
  },

  // Submit Roadmap Task with Multiple File Attachments
  async submitTaskWithFiles(sessionId, submissionContent, files) {
    const formData = new FormData();

    formData.append("submissionContent", submissionContent || "");

    files.forEach((file) => {
      formData.append("files", file);
    });

    const response = await api.post(
      `/ai/career-mentor/sessions/${sessionId}/submit-with-files`,
      formData
    );

    return response.data;
  },
  async sendMessageWithFiles(sessionId, message, files) {
    const formData = new FormData();

    formData.append("message", message || "");

    files.forEach((file) => {
      formData.append("files", file);
    });

    const response = await api.post(
      `/ai/career-mentor/sessions/${sessionId}/messages-with-files`,
      formData
    );

    return response.data;
  },

};
