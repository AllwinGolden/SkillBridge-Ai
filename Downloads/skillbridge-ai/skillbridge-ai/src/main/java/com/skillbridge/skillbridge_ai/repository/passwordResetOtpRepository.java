package com.skillbridge.skillbridge_ai.repository;

import com.skillbridge.skillbridge_ai.entity.passwordResetOtp;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface passwordResetOtpRepository
        extends JpaRepository<passwordResetOtp, Long> {

    Optional<passwordResetOtp> findByEmail(String email);
}