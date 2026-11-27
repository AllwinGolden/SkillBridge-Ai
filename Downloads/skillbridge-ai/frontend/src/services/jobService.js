
import api from "../api/axios";

export const jobService = {
  async list() {
    const response = await api.get("/jobs");
    return Array.isArray(response.data)
      ? response.data
      : [];
  },

  async getById(jobId) {
    const response = await api.get(`/jobs/${jobId}`);
    return response.data;
  },

  async create(jobData) {
    const response = await api.post("/jobs", jobData);
    return response.data;
  },

  async update(jobId, jobData) {
    const response = await api.put(`/jobs/${jobId}`, jobData);
    return response.data;
  },

  async delete(jobId) {
    const response = await api.delete(`/jobs/${jobId}`);
    return response.data;
  },

  async matchResume(resumeId, jobId) {
    const response = await api.post(
      `/matching/resumes/${resumeId}/jobs/${jobId}`
    );
    return response.data;
  },
};
