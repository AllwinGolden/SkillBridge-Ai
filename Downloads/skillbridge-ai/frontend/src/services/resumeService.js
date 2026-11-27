import api from "../api/axios";

export const resumeService = {
  async list() {
    const response = await api.get("/resumes/my-resumes");
    return Array.isArray(response.data) ? response.data : [];
  },
  async upload(file) {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post("/resumes/upload", formData);
    return response.data;
  },
  async analyze(resumeId) {
    const response = await api.post(`/resumes/${resumeId}/analyze`);
    return response.data;
  },
  async history(resumeId) {
    const response = await api.get(`/resumes/${resumeId}/analysis-history`);
    return response.data;
  },
};
