
package com.skillbridge.skillbridge_ai.controller;

import com.skillbridge.skillbridge_ai.dto.MultiJobComparisonRequest;
import com.skillbridge.skillbridge_ai.dto.MultiJobComparisonResponse;
import com.skillbridge.skillbridge_ai.service.MultiJobComparisonService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/job-comparison")
public class MultiJobComparisonController {

    private final MultiJobComparisonService comparisonService;

    public MultiJobComparisonController(
            MultiJobComparisonService comparisonService) {
        this.comparisonService = comparisonService;
    }

    @PostMapping("/resumes/{resumeId}")
    public ResponseEntity<MultiJobComparisonResponse> compareJobs(
            @PathVariable Long resumeId,
            @Valid @RequestBody MultiJobComparisonRequest request,
            Authentication authentication) {

        MultiJobComparisonResponse response =
                comparisonService.compareJobs(
                        resumeId,
                        request,
                        authentication.getName()
                );

        return ResponseEntity.ok(response);
    }
}
