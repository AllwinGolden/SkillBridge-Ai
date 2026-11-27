
package com.skillbridge.skillbridge_ai.controller;

import com.skillbridge.skillbridge_ai.dto.mockInterview.CreateInterviewRequest;
import com.skillbridge.skillbridge_ai.dto.mockInterview.InterviewResponse;
import com.skillbridge.skillbridge_ai.service.mockInterviewService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.skillbridge.skillbridge_ai.dto.mockInterview.SubmitInterviewAnswerRequest;
import com.skillbridge.skillbridge_ai.dto.mockInterview.InterviewEvaluationResponse;
import java.util.Map;

@RestController
@RequestMapping("/api/mock-interviews")
public class mockInterviewController {

    private final mockInterviewService mockInterviewService;

    public mockInterviewController(
            mockInterviewService mockInterviewService) {
        this.mockInterviewService = mockInterviewService;
    }

    // Create a new AI-generated mock interview
    @PostMapping
    public ResponseEntity<?> createInterview(
            @Valid @RequestBody CreateInterviewRequest request,
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message", "Authentication required"
                    ));
        }

        try {
            InterviewResponse response =
                    mockInterviewService.createInterview(
                            request,
                            authentication.getName()
                    );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(Map.of(
                            "message", "Mock interview created successfully",
                            "interview", response
                    ));

        } catch (IllegalArgumentException ex) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message", ex.getMessage()
                    ));

        } catch (RuntimeException ex) {

            return ResponseEntity.status(
                            HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "message",
                            "Unable to create mock interview"
                    ));
        }
    }

    @GetMapping
    public ResponseEntity<?> getInterviewHistory(
            Authentication authentication) {

        return ResponseEntity.ok(
                mockInterviewService.getInterviewHistory(
                        authentication.getName()));
    }

    @GetMapping("/{interviewId}")
    public ResponseEntity<?> getInterviewById(
            @PathVariable Long interviewId,
            Authentication authentication) {

        try {
            return ResponseEntity.ok(
                    mockInterviewService.getInterviewById(
                            interviewId,
                            authentication.getName()
                    )
            );

        } catch (IllegalArgumentException ex) {

            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "message",
                            "Interview not found or access denied"
                    ));
        }
    }


    @PostMapping("/{interviewId}/questions/{questionId}/answer")
    public ResponseEntity<?> submitAnswer(
            @PathVariable Long interviewId,
            @PathVariable Long questionId,
            @Valid @RequestBody SubmitInterviewAnswerRequest request,
            Authentication authentication) {

        try {
            InterviewEvaluationResponse response =
                    mockInterviewService.submitAnswer(
                            interviewId,
                            questionId,
                            request,
                            authentication.getName()
                    );

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException ex) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", ex.getMessage()));

        } catch (RuntimeException ex) {

            return ResponseEntity.internalServerError()
                    .body(Map.of(
                            "message",
                            "Unable to evaluate interview answer"
                    ));
        }
    }

    @PostMapping("/{interviewId}/complete")
    public ResponseEntity<?> completeInterview(
            @PathVariable Long interviewId,
            Authentication authentication) {

        try {
            return ResponseEntity.ok(
                    mockInterviewService.completeInterview(
                            interviewId,
                            authentication.getName()
                    )
            );

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", ex.getMessage()));
        }
    }


    @PostMapping("/{interviewId}/terminate")
    public ResponseEntity<?> terminateInterview(
            @PathVariable Long interviewId,
            Authentication authentication) {

        try {
            mockInterviewService.terminateInterview(
                    interviewId,
                    authentication.getName()
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message", "Interview terminated successfully",
                            "status", "TERMINATED"
                    )
            );

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", ex.getMessage()));
        }
    }


}
