
import api from "../api/axios";

export const mockInterviewService = {

  // Create a new mock interview
  async createInterview(interviewData) {
    const response = await api.post(
      "/mock-interviews",
      interviewData
    );
    return response.data;
  },

  // Get logged-in user's interview history
  async getHistory() {
    const response = await api.get("/mock-interviews");
    return response.data;
  },

  // Get individual interview details
  async getInterviewById(interviewId) {
    const response = await api.get(
      `/mock-interviews/${interviewId}`
    );
    return response.data;
  },

  // Submit answer and receive AI evaluation
  async submitAnswer(interviewId, questionId, answerText) {
    const response = await api.post(
      `/mock-interviews/${interviewId}/questions/${questionId}/answer`,
      { answerText }
    );
    return response.data;
  },

  // Complete interview and calculate final score
  async completeInterview(interviewId) {
    const response = await api.post(
      `/mock-interviews/${interviewId}/complete`
    );
    return response.data;
  },

  async terminateInterview(interviewId) {
      const response = await api.post(
        `/mock-interviews/${interviewId}/terminate`
      );
      return response.data;
    },

};

