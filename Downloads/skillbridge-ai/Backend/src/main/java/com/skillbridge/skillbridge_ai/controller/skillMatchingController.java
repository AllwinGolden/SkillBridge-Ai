
package com.skillbridge.skillbridge_ai.controller;

import com.skillbridge.skillbridge_ai.service.skillMatchingService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/matching")
public class skillMatchingController {

    private final skillMatchingService skillMatchingService;

    public skillMatchingController(
            skillMatchingService skillMatchingService) {
        this.skillMatchingService = skillMatchingService;
    }

    @PostMapping("/resumes/{resumeId}/jobs/{jobId}")
    public Map<String, Object> matchResumeWithJob(
            @PathVariable Long resumeId,
            @PathVariable Long jobId,
            Authentication authentication) {

        return skillMatchingService.matchResumeWithJob(
                resumeId,
                jobId,
                authentication.getName());
    }
}
