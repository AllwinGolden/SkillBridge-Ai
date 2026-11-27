
package com.skillbridge.skillbridge_ai.controller;

import com.skillbridge.skillbridge_ai.service.GeminiAiService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiTestController {

    private final GeminiAiService geminiAiService;

    public AiTestController(GeminiAiService geminiAiService) {
        this.geminiAiService = geminiAiService;
    }

    @GetMapping("/test")
    public ResponseEntity<Map<String, String>> testGemini(
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401)
                    .body(Map.of("message", "Authentication required"));
        }

        String result = geminiAiService.askGemini(
                "You are the AI assistant for SkillBridge. "
                        + "Reply with: SkillBridge AI connection successful!"
        );

        return ResponseEntity.ok(Map.of(
                "message", "Gemini AI responded successfully",
                "aiResponse", result
        ));
    }
}
