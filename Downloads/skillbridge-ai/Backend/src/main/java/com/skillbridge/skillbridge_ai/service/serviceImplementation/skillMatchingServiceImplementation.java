
package com.skillbridge.skillbridge_ai.service.serviceImplementation;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillbridge.skillbridge_ai.entity.jobDescription;
import com.skillbridge.skillbridge_ai.entity.resume;
import com.skillbridge.skillbridge_ai.entity.resumeAnalysis;
import com.skillbridge.skillbridge_ai.entity.user;
import com.skillbridge.skillbridge_ai.repository.jobDescriptionRepository;
import com.skillbridge.skillbridge_ai.repository.resumeAnalysisRepository;
import com.skillbridge.skillbridge_ai.repository.resumeRepository;
import com.skillbridge.skillbridge_ai.service.PdfTextService;
import com.skillbridge.skillbridge_ai.service.skillMatchingService;
import com.skillbridge.skillbridge_ai.service.userService;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

@Service
public class skillMatchingServiceImplementation
        implements skillMatchingService {

    private final resumeRepository resumeRepository;
    private final jobDescriptionRepository jobDescriptionRepository;
    private final resumeAnalysisRepository resumeAnalysisRepository;
    private final userService userService;
    private final PdfTextService pdfTextService;
    private final ObjectMapper objectMapper;

    public skillMatchingServiceImplementation(
            resumeRepository resumeRepository,
            jobDescriptionRepository jobDescriptionRepository,
            resumeAnalysisRepository resumeAnalysisRepository,
            userService userService,
            PdfTextService pdfTextService,
            ObjectMapper objectMapper) {

        this.resumeRepository = resumeRepository;
        this.jobDescriptionRepository = jobDescriptionRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.userService = userService;
        this.pdfTextService = pdfTextService;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public Map<String, Object> matchResumeWithJob(
            Long resumeId, Long jobId, String email) {

        user owner = userService.getUserByEmail(email);

        // Verify resume ownership
        resume savedResume = resumeRepository
                .findByIdAndOwner_Id(resumeId, owner.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resume not found or access denied"
                ));
        // Verify job ownership
        jobDescription job = jobDescriptionRepository
                .findByIdAndOwner_Id(jobId, owner.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Job description not found or access denied"
                ));

        try {
            String resumeText = pdfTextService.extractTextFromPath(
                    savedResume.getFilePath());

            if (resumeText == null || resumeText.isBlank()) {
                throw new IllegalArgumentException(
                        "No readable text found in the resume PDF");
            }


            List<String> requiredSkills =
                    extractRequiredSkills(job.getRequiredSkills());

            List<String> matchedSkills = new ArrayList<>();
            List<String> missingSkills = new ArrayList<>();

            for (String skill : requiredSkills) {

                if (containsSkill(resumeText, skill)) {
                    matchedSkills.add(skill);
                } else {
                    missingSkills.add(skill);
                }
            }


            int totalSkills =
                    matchedSkills.size() + missingSkills.size();

            if (totalSkills == 0) {
                throw new IllegalArgumentException(
                        "The job description has no required skills");
            }

            int matchPercentage = (int) Math.round(
                    matchedSkills.size() * 100.0 / totalSkills);

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("analysisType", "SKILL_MATCH");
            result.put("resumeId", savedResume.getId());
            result.put("jobId", job.getId());
            result.put("jobTitle", job.getTitle());
            result.put("companyName", job.getCompanyName());
            result.put("matchedSkills", matchedSkills);
            result.put("missingSkills", missingSkills);
            result.put("totalRequiredSkills", totalSkills);
            result.put("matchPercentage", matchPercentage);

            // Save result in existing resume analysis history
            resumeAnalysis analysis = new resumeAnalysis();
            analysis.setResume(savedResume);
            analysis.setAnalysisJson(
                    objectMapper.writeValueAsString(result));

            resumeAnalysisRepository.save(analysis);

            return result;

        } catch (IOException ex) {
            throw new RuntimeException(
                    "Failed to extract resume text for skill matching",
                    ex);
        }
    }

    private boolean containsSkill(String resumeText, String skill) {

        String normalizedSkill = skill.toLowerCase(Locale.ROOT)
                .replaceAll("\\s+", "");

        if (normalizedSkill.matches(
                "java8/java11/java17|java8/11/17")) {

            return Pattern.compile(
                    "(?<![a-z0-9])java\\s*(8|11|17)(?![a-z0-9])",
                    Pattern.CASE_INSENSITIVE
            ).matcher(resumeText).find();
        }

        String target = skill.toLowerCase(Locale.ROOT).trim();

        String regex = "(?<![a-z0-9])"
                + Pattern.quote(target)
                + "(?![a-z0-9])";

        return Pattern.compile(regex)
                .matcher(resumeText.toLowerCase(Locale.ROOT))
                .find();
    }


    private List<String> extractRequiredSkills(String jobSkills) {

        List<String> skills = new ArrayList<>();

        if (jobSkills == null || jobSkills.isBlank()) {
            return skills;
        }

        String[] items = jobSkills.split("[,;\\n]+");

        List<String> sectionHeadings = List.of(
                "programming languages",
                "backend development",
                "frontend development",
                "database management",
                "messaging & event-driven architecture",
                "devops & cloud technologies",
                "development tools & testing",
                "software development practices"
        );

        for (String item : items) {

            String skill = item.trim();

            // Remove bullet symbols
            skill = skill.replaceAll("^[-*•]+\\s*", "");

            // Remove numbered heading prefixes
            skill = skill.replaceAll("^\\d+\\.\\s*", "");

            skill = skill.trim();

            // Remove trailing punctuation
            skill = skill.replaceAll("[.:]+$", "").trim();

            if (skill.isEmpty()) {
                continue;
            }

            // Ignore category headings
            if (sectionHeadings.contains(
                    skill.toLowerCase(Locale.ROOT))) {
                continue;
            }

            if (!skills.contains(skill)) {
                skills.add(skill);
            }
        }

        return skills;
    }

}
