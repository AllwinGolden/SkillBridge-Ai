
import api from "../api/axios";

export const authService = {
  async register(payload) {
    const response = await api.post("/auth/register", payload);
    return response.data;
  },

  async login(payload) {
    const response = await api.post("/auth/login", payload);
    const data = response.data;

    if (!data?.token) {
      throw new Error("Login response did not include a token.");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("userId", data.id ?? "");
    localStorage.setItem("userName", data.name ?? "User");
    localStorage.setItem("userEmail", data.email ?? payload.email);

    return data;
  },

  async forgotPassword(email) {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  },

  async verifyOtp(email, otp) {
    const response = await api.post("/auth/verify-otp", { email, otp });
    return response.data;
  },

  async resetPassword(email, resetToken, newPassword) {
    const response = await api.post("/auth/reset-password", {
      email,
      resetToken,
      newPassword,
    });
    return response.data;
  },

  async changePassword(currentPassword, newPassword) {
    const response = await api.put("/auth/change-password", {
      currentPassword,
      newPassword,
    });
    return response.data;
  },

  logout() {
    ["token", "userId", "userName", "userEmail"].forEach((key) =>
      localStorage.removeItem(key)
    );
  },
};
