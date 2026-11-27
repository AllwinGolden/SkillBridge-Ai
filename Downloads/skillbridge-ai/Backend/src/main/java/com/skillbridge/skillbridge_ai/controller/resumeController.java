
package com.skillbridge.skillbridge_ai.controller;

import com.skillbridge.skillbridge_ai.entity.resume;
import com.skillbridge.skillbridge_ai.service.PdfTextService;
import com.skillbridge.skillbridge_ai.service.resumeService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.Map;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resumes")
public class resumeController {

    private final resumeService resumeService;
    private final PdfTextService pdfTextService;

    public resumeController(
            resumeService resumeService,
            PdfTextService pdfTextService) {
        this.resumeService = resumeService;
        this.pdfTextService = pdfTextService;
    }

    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Map<String, Object>> uploadResume(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message",
                            "Authentication required"
                    ));
        }

        resume resume = resumeService.uploadResume(
                file,
                authentication.getName()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                        "message", "Resume uploaded successfully",
                        "resumeId", resume.getId(),
                        "fileName", resume.getFileName(),
                        "uploadedAt", resume.getUploadedAt().toString()
                ));
    }

    @GetMapping("/my-resumes")
    public ResponseEntity<List<Map<String, Object>>> getMyResumes(
            Authentication authentication) {

        List<resume> resumes = resumeService.getMyResumes(
                authentication.getName()
        );

        List<Map<String, Object>> response = resumes.stream()
                .map(resume -> Map.<String, Object>of(
                        "resumeId", resume.getId(),
                        "fileName", resume.getFileName(),
                        "uploadedAt", resume.getUploadedAt().toString()
                ))
                .toList();

        return ResponseEntity.ok(response);
    }

    @PostMapping(
            value = "/extract-text",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Map<String, Object>> extractResumeText(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) throws java.io.IOException {

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Authentication required"));
        }

        String extractedText = pdfTextService.extractText(file);

        return ResponseEntity.ok(Map.of(
                "message", "PDF text extracted successfully",
                "text", extractedText
        ));
    }


    @PostMapping("/{resumeId}/analyze")
    public ResponseEntity<Map<String, Object>> analyzeResume(
            @PathVariable Long resumeId,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message", "Authentication required"
                    ));
        }


        Map<String, Object> analysis;

        try {
            analysis = resumeService.analyzeResume(
                    resumeId,
                    authentication.getName()
            );
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", ex.getMessage())
            );
        }


        return ResponseEntity.ok(Map.of(
                "message", "Resume analyzed successfully",
                "resumeId", resumeId,
                "analysis", analysis
        ));
    }


    @GetMapping("/{resumeId}/analysis-history")
    public ResponseEntity<?> getResumeAnalysisHistory(
            @PathVariable Long resumeId,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message",
                            "Authentication required"
                    ));
        }

        List<Map<String, Object>> history =
                resumeService.getResumeAnalysisHistory(
                        resumeId,
                        authentication.getName()
                );

        return ResponseEntity.ok(Map.of(
                "message", "Resume analysis history retrieved successfully",
                "resumeId", resumeId,
                "history", history
        ));
    }



}
