package com.skillbridge.skillbridge_ai.controller;

import com.skillbridge.skillbridge_ai.dto.jobDescriptionRequest;
import com.skillbridge.skillbridge_ai.entity.jobDescription;
import com.skillbridge.skillbridge_ai.service.jobDescriptionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
public class jobDescriptionController {

    private final jobDescriptionService jobService;

    public jobDescriptionController(jobDescriptionService jobService) {
        this.jobService = jobService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createJob(
            @Valid @RequestBody jobDescriptionRequest request,
            Authentication authentication) {

        jobDescription job = jobService.createJob(
                request, authentication.getName());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(toResponse(job));
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getMyJobs(
            Authentication authentication) {

        List<Map<String, Object>> jobs = jobService
                .getMyJobs(authentication.getName())
                .stream()
                .map(this::toResponse)
                .toList();

        return ResponseEntity.ok(jobs);
    }

    @GetMapping("/{jobId}")
    public ResponseEntity<Map<String, Object>> getJob(
            @PathVariable Long jobId,
            Authentication authentication) {

        jobDescription job = jobService.getJobById(
                jobId, authentication.getName());

        return ResponseEntity.ok(toResponse(job));
    }

    @PutMapping("/{jobId}")
    public ResponseEntity<Map<String, Object>> updateJob(
            @PathVariable Long jobId,
            @Valid @RequestBody jobDescriptionRequest request,
            Authentication authentication) {

        jobDescription job = jobService.updateJob(
                jobId, request, authentication.getName());

        return ResponseEntity.ok(toResponse(job));
    }

    @DeleteMapping("/{jobId}")
    public ResponseEntity<Map<String, String>> deleteJob(
            @PathVariable Long jobId,
            Authentication authentication) {

        jobService.deleteJob(jobId, authentication.getName());

        return ResponseEntity.ok(
                Map.of("message", "Job description deleted successfully"));
    }

    private Map<String, Object> toResponse(jobDescription job) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", job.getId());
        response.put("title", job.getTitle());
        response.put("companyName", job.getCompanyName());
        response.put("description", job.getDescription());
        response.put("requiredSkills", job.getRequiredSkills());
        response.put("createdAt", job.getCreatedAt());

        return response;
    }
}