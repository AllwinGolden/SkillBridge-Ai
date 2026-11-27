
package com.skillbridge.skillbridge_ai.service.serviceImplementation;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

import com.skillbridge.skillbridge_ai.entity.careerRoadmap;
import com.skillbridge.skillbridge_ai.entity.resume;
import com.skillbridge.skillbridge_ai.entity.resumeAnalysis;
import com.skillbridge.skillbridge_ai.entity.user;

import com.skillbridge.skillbridge_ai.repository.careerRoadmapRepository;
import com.skillbridge.skillbridge_ai.repository.resumeAnalysisRepository;
import com.skillbridge.skillbridge_ai.repository.resumeRepository;

import com.skillbridge.skillbridge_ai.service.GeminiAiService;
import com.skillbridge.skillbridge_ai.service.careerRoadmapService;
import com.skillbridge.skillbridge_ai.service.userService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class careerRoadmapServiceImplementation
        implements careerRoadmapService {

    private final careerRoadmapRepository careerRoadmapRepository;
    private final resumeRepository resumeRepository;
    private final resumeAnalysisRepository resumeAnalysisRepository;
    private final userService userService;
    private final GeminiAiService geminiAiService;

    private final ObjectMapper mapper = new ObjectMapper();

    public careerRoadmapServiceImplementation(
            careerRoadmapRepository careerRoadmapRepository,
            resumeRepository resumeRepository,
            resumeAnalysisRepository resumeAnalysisRepository,
            userService userService,
            GeminiAiService geminiAiService) {

        this.careerRoadmapRepository = careerRoadmapRepository;
        this.resumeRepository = resumeRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.userService = userService;
        this.geminiAiService = geminiAiService;
    }

    // Generate a personalized roadmap using the latest resume analysis
    @Override
    @Transactional
    public Map<String, Object> generateRoadmap(
            Long resumeId,
            String email) {

        user owner = userService.getUserByEmail(email);

        resume selectedResume = resumeRepository
                .findByIdAndOwner_Id(resumeId, owner.getId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Resume not found or access denied"));

        List<resumeAnalysis> analyses =
                resumeAnalysisRepository
                        .findByResume_IdOrderByAnalyzedAtDesc(
                                selectedResume.getId());

        if (analyses.isEmpty()) {
            throw new IllegalArgumentException(
                    "Please analyze your resume before generating a career roadmap");
        }

        String analysisJson = analyses.get(0).getAnalysisJson();

        String prompt = """
                You are SkillBridge AI, a professional career planning assistant.

                Generate a personalized career roadmap using the resume analysis
                provided below.

                Return ONLY one valid JSON object.
                Do not include markdown code fences or text outside the JSON.

                Use exactly this structure:

                {
                  "careerGoal": "Recommended career role",
                  "overallDuration": "12 weeks",
                  "summary": "Short personalized roadmap summary",
                  "phases": [
                    {
                      "id": "phase-1",
                      "title": "Phase title",
                      "level": "Beginner",
                      "duration": "2 weeks",
                      "description": "Phase description",
                      "tasks": [
                        {
                          "id": "task-1",
                          "title": "Task title",
                          "description": "Actionable task description",
                          "duration": "2 days",
                          "resource": "Suggested learning resource",
                          "completed": false
                        }
                      ]
                    }
                  ]
                }

                Rules:
                - Create 3 to 5 progressive learning phases.
                - Use Beginner, Intermediate, and Advanced levels where appropriate.
                - Include 3 to 5 actionable tasks in each phase.
                - Every task must have a unique ID.
                - Every phase must have a unique ID.
                - Keep completed as false for all newly generated tasks.
                - Recommend realistic learning resources.
                - Focus on the user's missing skills and weaknesses.
                - Consider the user's existing strengths.
                - Do not invent qualifications or experience.
                - Keep the roadmap practical for a fresher or job seeker.
                - Return valid JSON only.

                RESUME ANALYSIS:
                """ + analysisJson;

        String aiResponse = geminiAiService.askGemini(prompt);

        Map<String, Object> roadmapData = parseRoadmap(aiResponse);

        // Reuse the latest saved roadmap for this resume, if available
        List<careerRoadmap> existingRoadmaps =
                careerRoadmapRepository
                        .findByOwner_IdAndResume_IdOrderByGeneratedAtDesc(
                                owner.getId(),
                                selectedResume.getId());

        careerRoadmap savedRoadmap;

        if (existingRoadmaps.isEmpty()) {
            savedRoadmap = new careerRoadmap();
            savedRoadmap.setOwner(owner);
            savedRoadmap.setResume(selectedResume);
        } else {
            savedRoadmap = existingRoadmaps.get(0);
        }

        try {
            savedRoadmap.setRoadmapJson(
                    mapper.writeValueAsString(roadmapData));
        } catch (IOException e) {
            throw new RuntimeException(
                    "Failed to save generated career roadmap", e);
        }

        careerRoadmapRepository.save(savedRoadmap);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Career roadmap generated successfully");
        response.put("roadmapId", savedRoadmap.getId());
        response.put("roadmap", roadmapData);

        return response;
    }

    // Retrieve the latest saved roadmap
    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getMyRoadmap(
            Long resumeId,
            String email) {

        user owner = userService.getUserByEmail(email);

        resumeRepository
                .findByIdAndOwner_Id(resumeId, owner.getId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Resume not found or access denied"));

        List<careerRoadmap> roadmaps =
                careerRoadmapRepository
                        .findByOwner_IdAndResume_IdOrderByGeneratedAtDesc(
                                owner.getId(),
                                resumeId);

        if (roadmaps.isEmpty()) {
            throw new IllegalArgumentException(
                    "No career roadmap found. Please generate one first.");
        }

        careerRoadmap savedRoadmap = roadmaps.get(0);

        Map<String, Object> roadmapData =
                parseRoadmap(savedRoadmap.getRoadmapJson());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("roadmapId", savedRoadmap.getId());
        response.put("generatedAt", savedRoadmap.getGeneratedAt());
        response.put("updatedAt", savedRoadmap.getUpdatedAt());
        response.put("roadmap", roadmapData);

        return response;
    }

    // Update an individual task's completion status
//    @Override
//    @Transactional
//    public Map<String, Object> updateTaskStatus(
//            Long roadmapId,
//            String taskId,
//            boolean completed,
//            String email) {
//
//        user owner = userService.getUserByEmail(email);
//
//        careerRoadmap savedRoadmap =
//                careerRoadmapRepository.findById(roadmapId)
//                        .orElseThrow(() ->
//                                new IllegalArgumentException(
//                                        "Career roadmap not found"));
//
//        if (!savedRoadmap.getOwner().getId().equals(owner.getId())) {
//            throw new IllegalArgumentException(
//                    "You are not allowed to update this roadmap");
//        }
//
//        try {
//            JsonNode root = mapper.readTree(
//                    savedRoadmap.getRoadmapJson());
//
//            JsonNode phases = root.get("phases");
//
//            if (!(root instanceof ObjectNode)
//                    || !(phases instanceof ArrayNode)) {
//                throw new IllegalArgumentException(
//                        "Invalid roadmap data");
//            }
//
//            boolean taskFound = false;
//
//            for (JsonNode phase : phases) {
//
//                JsonNode tasks = phase.get("tasks");
//
//                if (!(tasks instanceof ArrayNode)) {
//                    continue;
//                }
//
//                for (JsonNode task : tasks) {
//
//                    if (task instanceof ObjectNode
//                            && taskId.equals(task.path("id").asText())) {
//
//                        ((ObjectNode) task).put("completed", completed);
//                        taskFound = true;
//                        break;
//                    }
//                }
//
//                if (taskFound) {
//                    break;
//                }
//            }
//
//            if (!taskFound) {
//                throw new IllegalArgumentException(
//                        "Task not found in this roadmap");
//            }
//
//            savedRoadmap.setRoadmapJson(
//                    mapper.writeValueAsString(root));
//
//            careerRoadmapRepository.save(savedRoadmap);
//
//            Map<String, Object> response = new LinkedHashMap<>();
//            response.put("message", "Task status updated successfully");
//            response.put("taskId", taskId);
//            response.put("completed", completed);
//
//            return response;
//
//        } catch (IOException e) {
//            throw new RuntimeException(
//                    "Failed to update roadmap task", e);
//        }
//    }

    // Convert AI JSON response into a Java Map
    private Map<String, Object> parseRoadmap(String aiResponse) {

        if (aiResponse == null || aiResponse.isBlank()) {
            throw new IllegalArgumentException(
                    "AI returned an empty career roadmap");
        }

        String cleanedResponse = aiResponse.trim();

        // Remove markdown code fences if AI includes them
        if (cleanedResponse.startsWith("```")) {
            cleanedResponse = cleanedResponse
                    .replaceFirst("^```(?:json)?\\s*", "")
                    .replaceFirst("\\s*```$", "");
        }

        try {
            Map<String, Object> roadmapData = mapper.readValue(
                    cleanedResponse,
                    new TypeReference<Map<String, Object>>() {});

            if (!roadmapData.containsKey("phases")) {
                throw new IllegalArgumentException(
                        "AI response does not contain roadmap phases");
            }

            return roadmapData;

        } catch (IOException e) {
            throw new RuntimeException(
                    "Failed to parse AI-generated roadmap JSON", e);
        }
    }
}
