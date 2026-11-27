
import api from "../api/axios";

export const multiJobComparisonService = {
  async compareJobs(resumeId, jobIds) {
    const response = await api.post(
      `/job-comparison/resumes/${resumeId}`,
      {
        jobIds: jobIds,
      }
    );

    return response.data;
  },
};
