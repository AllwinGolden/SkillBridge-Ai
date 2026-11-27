package com.skillbridge.skillbridge_ai.service;

public interface passwordRecoveryService {

    void sendOtp(String email);

    String verifyOtp(String email, String otp);

    void resetPassword(
            String email,
            String resetToken,
            String newPassword
    );

    void changePassword(
            String email,
            String currentPassword,
            String newPassword
    );
}