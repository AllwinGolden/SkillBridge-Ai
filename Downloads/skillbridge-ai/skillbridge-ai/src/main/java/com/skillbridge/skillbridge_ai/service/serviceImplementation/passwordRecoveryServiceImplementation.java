
package com.skillbridge.skillbridge_ai.service.serviceImplementation;

import com.skillbridge.skillbridge_ai.entity.passwordResetOtp;
import com.skillbridge.skillbridge_ai.entity.user;
import com.skillbridge.skillbridge_ai.repository.passwordResetOtpRepository;
import com.skillbridge.skillbridge_ai.repository.userRepository;
import com.skillbridge.skillbridge_ai.service.passwordRecoveryService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class passwordRecoveryServiceImplementation
        implements passwordRecoveryService {

    private final userRepository userRepository;
    private final passwordResetOtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;
    private final String mailUsername;

    private final SecureRandom secureRandom = new SecureRandom();

    public passwordRecoveryServiceImplementation(
            userRepository userRepository,
            passwordResetOtpRepository otpRepository,
            PasswordEncoder passwordEncoder,
            JavaMailSender mailSender,
            @Value("${spring.mail.username}") String mailUsername) {

        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
        this.mailUsername = mailUsername;
    }

    // 1. Send OTP to the registered email
    @Override
    @Transactional
    public void sendOtp(String rawEmail) {

        String email = normalizeEmail(rawEmail);

        user existingUser = userRepository.findByEmail(email)
                .orElse(null);

        // Do not disclose whether the email is registered.
        if (existingUser == null) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();

        passwordResetOtp record = otpRepository.findByEmail(email)
                .orElseGet(passwordResetOtp::new);

        // Allow a resend only after 60 seconds.
        if (record.getLastSentAt() != null
                && record.getLastSentAt().plusSeconds(60).isAfter(now)) {
            return;
        }

        String otp = String.format(
                "%06d",
                secureRandom.nextInt(1_000_000)
        );

        record.setEmail(email);
        record.setOtpHash(passwordEncoder.encode(otp));
        record.setExpiresAt(now.plusMinutes(5));
        record.setLastSentAt(now);
        record.setAttempts(0);
        record.setResetTokenHash(null);
        record.setResetTokenExpiresAt(null);

        otpRepository.saveAndFlush(record);

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            message.setFrom(mailUsername);
            message.setTo(email);
            message.setSubject("SkillBridge AI - Password Reset OTP");

            message.setText(
                    "Hello,\n\n"
                            + "Your SkillBridge AI password reset OTP is: "
                            + otp + "\n\n"
                            + "This OTP expires in 5 minutes.\n"
                            + "If you did not request this, please ignore this email.\n\n"
                            + "SkillBridge AI Support"
            );

            mailSender.send(message);

        } catch (RuntimeException ex) {
        ex.printStackTrace();

        throw new IllegalStateException(
                "Unable to send the verification email. Please try again later.",
                ex
        );
    }

    }

    // 2. Verify OTP and generate a temporary reset token
    @Override
    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public String verifyOtp(String rawEmail, String otp) {

        String email = normalizeEmail(rawEmail);

        passwordResetOtp record = otpRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid or expired verification code"
                ));

        LocalDateTime now = LocalDateTime.now();

        if (record.getExpiresAt() == null
                || !record.getExpiresAt().isAfter(now)
                || record.getAttempts() >= 5) {

            otpRepository.delete(record);

            throw new IllegalArgumentException(
                    "5 Attempts reached!! Invalid or expired verification code"
            );
        }

        record.setAttempts(record.getAttempts() + 1);

        if (otp == null
                || !otp.matches("\\d{6}")
                || !passwordEncoder.matches(otp, record.getOtpHash())) {

            if (record.getAttempts() >= 5) {
                otpRepository.delete(record);

                throw new IllegalArgumentException(
                        "5 Attempts reached!! Invalid or expired verification code"
                );
            } else {
                otpRepository.save(record);

                throw new IllegalArgumentException(
                        "Invalid or expired verification code"
                );
            }
        }

        byte[] tokenBytes = new byte[32];
        secureRandom.nextBytes(tokenBytes);

        String resetToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(tokenBytes);

        // Make the OTP unusable after successful verification.
        record.setOtpHash("USED");
        record.setExpiresAt(now);

        record.setResetTokenHash(sha256(resetToken));
        record.setResetTokenExpiresAt(now.plusMinutes(10));

        otpRepository.save(record);

        return resetToken;
    }

    // 3. Reset password using the verified reset token
    @Override
    @Transactional
    public void resetPassword(
            String rawEmail,
            String resetToken,
            String newPassword) {

        validateNewPassword(newPassword);

        String email = normalizeEmail(rawEmail);

        if (resetToken == null || resetToken.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid or expired password reset session"
            );
        }

        passwordResetOtp record = otpRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid or expired password reset session"
                ));

        if (record.getResetTokenHash() == null
                || record.getResetTokenExpiresAt() == null
                || !record.getResetTokenExpiresAt()
                .isAfter(LocalDateTime.now())) {

            throw new IllegalArgumentException(
                    "Invalid or expired password reset session"
            );
        }

        String providedHash = sha256(resetToken);

        boolean tokenMatches = MessageDigest.isEqual(
                record.getResetTokenHash()
                        .getBytes(StandardCharsets.UTF_8),
                providedHash.getBytes(StandardCharsets.UTF_8)
        );

        if (!tokenMatches) {
            throw new IllegalArgumentException(
                    "Invalid or expired password reset session"
            );
        }

        user existingUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid or expired password reset session"
                ));

        existingUser.setPasswordHash(
                passwordEncoder.encode(newPassword)
        );

        userRepository.save(existingUser);

        // Reset token can only be used once.
        otpRepository.delete(record);
    }

    // 4. Change password for a logged-in user
    @Override
    @Transactional
    public void changePassword(
            String rawEmail,
            String currentPassword,
            String newPassword) {

        validateNewPassword(newPassword);

        String email = normalizeEmail(rawEmail);

        user existingUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Unable to change password"
                ));

        if (currentPassword == null
                || currentPassword.isBlank()
                || !passwordEncoder.matches(
                currentPassword,
                existingUser.getPasswordHash())) {

            throw new IllegalArgumentException(
                    "Current password is incorrect"
            );
        }

        if (passwordEncoder.matches(
                newPassword,
                existingUser.getPasswordHash())) {

            throw new IllegalArgumentException(
                    "New password must differ from the current password"
            );
        }

        existingUser.setPasswordHash(
                passwordEncoder.encode(newPassword)
        );

        userRepository.save(existingUser);
    }

    // Helper methods

    private void validateNewPassword(String password) {

        if (password == null
                || password.length() < 8
                || password.length() > 72) {

            throw new IllegalArgumentException(
                    "Password must be between 8 and 72 characters"
            );
        }
    }

    private String normalizeEmail(String email) {

        if (email == null
                || email.isBlank()
                || email.length() > 150) {

            throw new IllegalArgumentException(
                    "A valid email is required"
            );
        }

        return email.trim().toLowerCase(java.util.Locale.ROOT);
    }

    private String sha256(String value) {

        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            return HexFormat.of().formatHex(
                    digest.digest(value.getBytes(StandardCharsets.UTF_8))
            );

        } catch (Exception ex) {
            throw new IllegalStateException(
                    "Secure token processing failed"
            );
        }
    }
}
