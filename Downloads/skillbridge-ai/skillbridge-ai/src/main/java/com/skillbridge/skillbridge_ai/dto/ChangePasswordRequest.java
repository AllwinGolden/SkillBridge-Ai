package com.skillbridge.skillbridge_ai.dto;

public record ChangePasswordRequest(
        String currentPassword,
        String newPassword
) {}