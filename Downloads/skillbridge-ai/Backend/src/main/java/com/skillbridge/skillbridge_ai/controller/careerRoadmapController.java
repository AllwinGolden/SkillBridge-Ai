
package com.skillbridge.skillbridge_ai.controller;

import com.skillbridge.skillbridge_ai.service.careerRoadmapService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/career-roadmap")
public class careerRoadmapController {

    private final careerRoadmapService careerRoadmapService;

    public careerRoadmapController(
            careerRoadmapService careerRoadmapService) {
        this.careerRoadmapService = careerRoadmapService;
    }

    // Generate a personalized career roadmap
    @PostMapping("/generate/{resumeId}")
    public ResponseEntity<Map<String, Object>> generateRoadmap(
            @PathVariable Long resumeId,
            Authentication authentication) {

        try {
            Map<String, Object> response =
                    careerRoadmapService.generateRoadmap(
                            resumeId,
                            authentication.getName()
                    );

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }

    // Retrieve the saved career roadmap
    @GetMapping("/{resumeId}")
    public ResponseEntity<Map<String, Object>> getMyRoadmap(
            @PathVariable Long resumeId,
            Authentication authentication) {

        try {
            Map<String, Object> response =
                    careerRoadmapService.getMyRoadmap(
                            resumeId,
                            authentication.getName()
                    );

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }
    }

    // Update task completion status
//    @PutMapping("/{roadmapId}/tasks/{taskId}")
//    public ResponseEntity<Map<String, Object>> updateTaskStatus(
//            @PathVariable Long roadmapId,
//            @PathVariable String taskId,
//            @RequestBody Map<String, Boolean> request,
//            Authentication authentication) {
//
//        try {
//            Boolean completed = request.get("completed");
//
//            if (completed == null) {
//                return ResponseEntity.badRequest().body(
//                        Map.of("message", "Completed status is required")
//                );
//            }
//
//            Map<String, Object> response =
//                    careerRoadmapService.updateTaskStatus(
//                            roadmapId,
//                            taskId,
//                            completed,
//                            authentication.getName()
//                    );
//
//            return ResponseEntity.ok(response);
//
//        } catch (IllegalArgumentException ex) {
//            return ResponseEntity.badRequest().body(
//                    Map.of("message", ex.getMessage())
//            );
//        }
//    }
}
