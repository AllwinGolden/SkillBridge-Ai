package com.skillbridge.skillbridge_ai.dto;

public record ResetPasswordRequest(
        String email,
        String resetToken,
        String newPassword
) {}