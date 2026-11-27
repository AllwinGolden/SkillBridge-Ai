
package com.skillbridge.skillbridge_ai.controller;

import com.skillbridge.skillbridge_ai.service.careerMentorService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RequestBody;
import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;
@RestController
@RequestMapping("/api/ai/career-mentor")
public class careerMentorController {

    private final careerMentorService careerMentorService;

    public careerMentorController(
            careerMentorService careerMentorService) {
        this.careerMentorService = careerMentorService;
    }
    public record StartGeneralSessionRequest(
            Long resumeId,
            String targetJobRole
    ) {}
    // 1. Start a general career guidance session
    @PostMapping("/sessions/general")
    public ResponseEntity<Map<String, Object>> startGeneralSession(
            @RequestBody(required = false) StartGeneralSessionRequest request,
            Authentication authentication) {

        try {
            return ResponseEntity.ok(
                    careerMentorService.startGeneralSession(
                            request != null ? request.resumeId() : null,
                            request != null ? request.targetJobRole() : null,
                            authentication.getName()
                    )
            );

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }

    // 2. Start a roadmap task learning session
    @PostMapping("/sessions/roadmap/{roadmapId}/tasks/{taskId}")
    public ResponseEntity<Map<String, Object>> startTaskSession(
            @PathVariable Long roadmapId,
            @PathVariable String taskId,
            Authentication authentication) {

        try {
            return ResponseEntity.ok(
                    careerMentorService.startTaskSession(
                            roadmapId,
                            taskId,
                            authentication.getName()
                    )
            );
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }

    // 3. Send a message to AI Career Mentor
    @PostMapping("/sessions/{sessionId}/messages")
    public ResponseEntity<Map<String, Object>> sendMessage(
            @PathVariable Long sessionId,
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        try {
            String message = request.get("message");

            return ResponseEntity.ok(
                    careerMentorService.sendMessage(
                            sessionId,
                            message,
                            authentication.getName()
                    )
            );
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }

    // 4. Retrieve conversation history
    @GetMapping("/sessions/{sessionId}/messages")
    public ResponseEntity<Map<String, Object>> getSessionMessages(
            @PathVariable Long sessionId,
            Authentication authentication) {

        try {
            return ResponseEntity.ok(
                    careerMentorService.getSessionMessages(
                            sessionId,
                            authentication.getName()
                    )
            );
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }

    // 5. Submit answer or code for AI evaluation
    @PostMapping("/sessions/{sessionId}/submit")
    public ResponseEntity<Map<String, Object>> submitTask(
            @PathVariable Long sessionId,
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        try {
            String submissionContent =
                    request.get("submissionContent");

            return ResponseEntity.ok(
                    careerMentorService.submitTask(
                            sessionId,
                            submissionContent,
                            authentication.getName()
                    )
            );
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }

    @PostMapping("/sessions/global")
    public ResponseEntity<Map<String, Object>> startGlobalChatSession(
            Authentication authentication) {

        return ResponseEntity.ok(
                careerMentorService.startGlobalChatSession(
                        authentication.getName()
                )
        );
    }

    // 6. Submit task with multiple file attachments
    @PostMapping(
            value = "/sessions/{sessionId}/submit-with-files",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Map<String, Object>> submitTaskWithFiles(
            @PathVariable Long sessionId,
            @RequestParam(value = "submissionContent", required = false)
            String submissionContent,
            @RequestParam(value = "files", required = false)
            MultipartFile[] files,
            Authentication authentication) {

        try {
            return ResponseEntity.ok(
                    careerMentorService.submitTaskWithFiles(
                            sessionId,
                            submissionContent,
                            files,
                            authentication.getName()
                    )
            );

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }

    @PostMapping(
            value = "/sessions/{sessionId}/messages-with-files",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Map<String, Object>> sendMessageWithFiles(
            @PathVariable Long sessionId,

            @RequestParam(value = "message", required = false)
            String message,

            @RequestParam(value = "files", required = false)
            MultipartFile[] files,

            Authentication authentication) {

        try {
            return ResponseEntity.ok(
                    careerMentorService.sendMessageWithFiles(
                            sessionId,
                            message,
                            files,
                            authentication.getName()
                    )
            );

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }
}
