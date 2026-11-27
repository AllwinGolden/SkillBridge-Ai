import api from "../api/axios";

export const careerRoadmapService = {
  // Generate AI Career Roadmap
  async generate(resumeId) {
    const response = await api.post(
      `/career-roadmap/generate/${resumeId}`
    );
    return response.data;
  },

  // Retrieve saved Career Roadmap
  async get(resumeId) {
    const response = await api.get(
      `/career-roadmap/${resumeId}`
    );
    return response.data;
  },
};