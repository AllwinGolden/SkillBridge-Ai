package com.skillbridge.skillbridge_ai.controller;

import com.skillbridge.skillbridge_ai.dto.UpdateUserRequest;
import com.skillbridge.skillbridge_ai.dto.registerRequest;
import com.skillbridge.skillbridge_ai.entity.user;
import com.skillbridge.skillbridge_ai.service.userService;
import com.skillbridge.skillbridge_ai.dto.ForgetPasswordRequest;
import com.skillbridge.skillbridge_ai.dto.VerifyOtpRequest;
import com.skillbridge.skillbridge_ai.dto.ResetPasswordRequest;
import com.skillbridge.skillbridge_ai.dto.ChangePasswordRequest;
import com.skillbridge.skillbridge_ai.service.passwordRecoveryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import com.skillbridge.skillbridge_ai.dto.LoginRequest;
import com.skillbridge.skillbridge_ai.service.JwtService;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import java.util.NoSuchElementException;
import java.util.Map;
import com.skillbridge.skillbridge_ai.exception.EmailAlreadyExistsException;
import org.springframework.security.core.Authentication;
import java.util.Map;
@RestController
@RequestMapping("/api/auth")
public class userController {

    private final userService userService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final passwordRecoveryService passwordRecoveryService;
    public userController(
            userService userService,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            passwordRecoveryService passwordRecoveryService) {

        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.passwordRecoveryService = passwordRecoveryService;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(
            @Valid @RequestBody registerRequest request) {

        // Validate request
        if (request.getName() == null
                || request.getName().isBlank()
                || request.getEmail() == null
                || request.getEmail().isBlank()
                || request.getPassword() == null
                || request.getPassword().length() < 8) {

            return ResponseEntity.badRequest().body(
                    Map.of(
                            "message",
                            "Name, email and password are required. "
                                    + "Password must be at least 8 characters."
                    )
            );
        }

        String name = request.getName().trim();
        String email = request.getEmail().trim().toLowerCase();

        // Encode password before saving
        String passwordHash =
                passwordEncoder.encode(request.getPassword());

        // Register user
        user user = userService.registerUser(
                name,
                email,
                passwordHash
        );

        // Return successful response
        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Registration successful",
                        "id", user.getId(),
                        "name", user.getName(),
                        "email", user.getEmail()
                )
        );
    }
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @RequestBody LoginRequest request) {

        if (request.getEmail() == null
                || request.getEmail().isBlank()
                || request.getPassword() == null
                || request.getPassword().isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Email and password are required")
            );
        }

        String email = request.getEmail().trim().toLowerCase();

        user loggedInUser = userService.loginUser(
                email,
                request.getPassword()
        );

        String token = jwtService.generateToken(
                loggedInUser.getEmail()
        );

        return ResponseEntity.ok(
                Map.of(
                        "message", "Login successful",
                        "token", token,
                        "id", loggedInUser.getId(),
                        "name", loggedInUser.getName(),
                        "email", loggedInUser.getEmail()
                )
        );
    }
    @GetMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> getUserById(
            @PathVariable Long id,
            org.springframework.security.core.Authentication authentication) {

        user requestedUser = userService.getUserById(id);

        // Allow users to access only their own account
        if (!requestedUser.getEmail().equals(authentication.getName())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                    Map.of("message", "You cannot access another user's account")
            );
        }

        return ResponseEntity.ok(
                Map.of(
                        "id", requestedUser.getId(),
                        "name", requestedUser.getName(),
                        "email", requestedUser.getEmail(),
                        "createdAt", requestedUser.getCreatedAt().toString()
                )
        );
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(
            @PathVariable Long id,
          @Valid  @RequestBody UpdateUserRequest request,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required"));
        }

        user existingUser = userService.getUserById(id);

        if (!existingUser.getEmail().equals(authentication.getName())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "You can update only your own profile"));
        }

        user updatedUser = userService.updateUser(
                id,
                request.getName(),
                request.getEmail()
        );

        return ResponseEntity.ok(Map.of(
                "message", "User updated successfully",
                "id", updatedUser.getId(),
                "name", updatedUser.getName(),
                "email", updatedUser.getEmail()
        ));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> deleteUser(
            @PathVariable Long id,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required"));
        }

        user existingUser = userService.getUserById(id);

        if (!existingUser.getEmail().equals(authentication.getName())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "message",
                            "You can delete only your own account"
                    ));
        }

        userService.deleteUser(id);

        return ResponseEntity.ok(
                Map.of("message", "User deleted successfully")
        );
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(
            @RequestBody ForgetPasswordRequest request) {

        if (request.email() == null || request.email().isBlank()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Email is required"));
        }

        try {
            passwordRecoveryService.sendOtp(request.email());
        } catch (IllegalArgumentException ex) {
            // Don't disclose whether an email is registered.
        }

        return ResponseEntity.ok(Map.of(
                "message",
                "If an account exists for this email, a verification code will be sent."
        ));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, String>> verifyOtp(
            @RequestBody VerifyOtpRequest request) {

        try {
            String resetToken = passwordRecoveryService.verifyOtp(
                    request.email(), request.otp());

            return ResponseEntity.ok(Map.of(
                    "message", "OTP verified successfully",
                    "resetToken", resetToken
            ));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage()));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(
            @RequestBody ResetPasswordRequest request) {

        try {
            passwordRecoveryService.resetPassword(
                    request.email(),
                    request.resetToken(),
                    request.newPassword());

            return ResponseEntity.ok(Map.of(
                    "message", "Password reset successfully. Please log in again."
            ));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage()));
        }
    }

    @PutMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @RequestBody ChangePasswordRequest request,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    Map.of("message", "Authentication required"));
        }

        try {
            passwordRecoveryService.changePassword(
                    authentication.getName(),
                    request.currentPassword(),
                    request.newPassword());

            return ResponseEntity.ok(Map.of(
                    "message", "Password changed successfully"
            ));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage()));
        }
    }

}