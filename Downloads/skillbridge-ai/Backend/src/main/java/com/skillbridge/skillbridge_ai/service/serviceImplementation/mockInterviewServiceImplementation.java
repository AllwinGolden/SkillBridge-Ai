
package com.skillbridge.skillbridge_ai.service.serviceImplementation;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import com.skillbridge.skillbridge_ai.dto.mockInterview.*;

import com.skillbridge.skillbridge_ai.entity.*;
import com.skillbridge.skillbridge_ai.repository.*;

import com.skillbridge.skillbridge_ai.service.GeminiAiService;
import com.skillbridge.skillbridge_ai.service.mockInterviewService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;
import java.util.ArrayList;
import java.util.List;
import java.time.LocalDateTime;
@Service
public class mockInterviewServiceImplementation
        implements mockInterviewService {

    private final GeminiAiService geminiAiService;
    private final mockInterviewRepository interviewRepository;
    private final resumeRepository resumeRepository;
    private final userRepository userRepository;
    private final ObjectMapper objectMapper;
    private final interviewQuestionRepository questionRepository;
    private final interviewAnswerRepository answerRepository;

    public mockInterviewServiceImplementation(
            GeminiAiService geminiAiService,
            mockInterviewRepository interviewRepository,
            resumeRepository resumeRepository,
            userRepository userRepository, interviewQuestionRepository questionRepository, interviewAnswerRepository answerRepository) {

        this.geminiAiService = geminiAiService;
        this.interviewRepository = interviewRepository;
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
        this.questionRepository = questionRepository;
        this.answerRepository = answerRepository;

        this.objectMapper = new ObjectMapper();
    }

    @Override
    @Transactional
    public InterviewResponse createInterview(
            CreateInterviewRequest request,
            String email) {

        user owner = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        if (request.getExperienceYears() == null ||
                request.getExperienceYears() < 0) {
            throw new IllegalArgumentException(
                    "Experience years cannot be negative");
        }

        String role = request.getJobRole().trim();
        String difficulty = request.getDifficulty().trim().toUpperCase();
        String type = request.getInterviewType().trim().toUpperCase();

        if (!List.of("EASY", "MEDIUM", "HARD").contains(difficulty)) {
            throw new IllegalArgumentException(
                    "Difficulty must be EASY, MEDIUM or HARD");
        }

        if (!List.of("TECHNICAL", "BEHAVIORAL", "HR", "MIXED")
                .contains(type)) {
            throw new IllegalArgumentException(
                    "Interview type must be TECHNICAL, BEHAVIORAL, HR or MIXED");
        }

        mockInterview interview = new mockInterview();

        interview.setTargetRole(role);
        interview.setExperienceLevel(
                request.getExperienceYears() + " years");
        interview.setDifficulty(difficulty);
        interview.setInterviewType(type);
        interview.setOwner(owner);
        interview.setStatus("GENERATING");

        if (request.getResumeId() != null) {

            resume selectedResume = resumeRepository
                    .findByIdAndOwner_Id(
                            request.getResumeId(), owner.getId())
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Resume not found or access denied"));

            interview.setSelectedResume(selectedResume);
        }

        interview = interviewRepository.save(interview);

        int totalQuestions = type.equals("MIXED")
                ? ThreadLocalRandom.current().nextInt(20, 31)
                : 10;

        Map<String, Integer> categoryTargets = new LinkedHashMap<>();

        if (type.equals("MIXED")) {

            int baseCount = totalQuestions / 3;
            int remainder = totalQuestions % 3;

            categoryTargets.put("TECHNICAL", baseCount);
            categoryTargets.put("BEHAVIORAL", baseCount);
            categoryTargets.put("HR", baseCount);

            if (remainder >= 1) {
                categoryTargets.put(
                        "TECHNICAL",
                        categoryTargets.get("TECHNICAL") + 1
                );
            }

            if (remainder >= 2) {
                categoryTargets.put(
                        "BEHAVIORAL",
                        categoryTargets.get("BEHAVIORAL") + 1
                );
            }

        } else {
            categoryTargets.put(type, totalQuestions);
        }

        String prompt = """
        You are an expert technical and HR interviewer.

        Generate exactly %d interview questions.

        Return ONLY valid JSON without Markdown.

        Required format:
        {
          "questions": [
            {
              "question": "Question text",
              "category": "TECHNICAL",
              "evaluationCriteria": "Expected answer points"
            }
          ]
        }

        Interview configuration:
        Role: %s
        Experience: %d years
        Difficulty: %s
        Interview type: %s

        Required category distribution:
        %s

        Rules:
        - Generate exactly %d questions.
        - Follow the exact category distribution.
        - Do not generate additional or fewer questions.
        - Match the candidate's experience and difficulty.
        - Avoid duplicate or repeated questions.
        - TECHNICAL: Technical knowledge and programming concepts.
        - BEHAVIORAL: Workplace situations and problem-solving.
        - HR: Motivation, communication and career goals.
        - MIXED: Maintain the requested balanced distribution.
        - Every question must have a valid category.
        """.formatted(
                totalQuestions,
                role,
                request.getExperienceYears(),
                difficulty,
                type,
                categoryTargets,
                totalQuestions
        );

        try {

            String aiResponse = geminiAiService.askGemini(prompt);

            JsonNode root = objectMapper.readTree(aiResponse);
            JsonNode questions = root.path("questions");

            if (!questions.isArray() ||
                    questions.size() != totalQuestions) {

                throw new IllegalArgumentException(
                        "AI must generate exactly "
                                + totalQuestions + " questions");
            }
            int order = 1;

            for (JsonNode item : questions) {

                String questionText =
                        item.path("question").asText("").trim();

                String category =
                        item.path("category")
                                .asText("TECHNICAL")
                                .trim()
                                .toUpperCase();

                String criteria =
                        item.path("evaluationCriteria").asText("").trim();

                if (questionText.isBlank()) {
                    throw new IllegalArgumentException(
                            "AI generated an empty question");
                }

                if (!List.of("TECHNICAL", "BEHAVIORAL", "HR")
                        .contains(category)) {
                    category = "TECHNICAL";
                }

                int actualCount = categoryTargets.getOrDefault(category, 0);

                if (actualCount <= 0) {
                    throw new IllegalArgumentException(
                            "AI generated an unexpected category: " + category
                    );
                }

                categoryTargets.put(category, actualCount - 1);

                interviewQuestion question = new interviewQuestion();

                question.setQuestionOrder(order++);
                question.setQuestionText(questionText);
                question.setCategory(category);
                question.setEvaluationCriteria(criteria);

                interview.addQuestion(question);
            }

            if (categoryTargets.values().stream().anyMatch(count -> count != 0)) {
                throw new IllegalArgumentException(
                        "AI did not follow the required category distribution");
            }

            interview.setStatus("IN_PROGRESS");

// Start timer only after questions are generated
            LocalDateTime startedAt = LocalDateTime.now();

            int durationMinutes = "MIXED".equals(type) ? 40 : 20;

            interview.setStartedAt(startedAt);
            interview.setExpiresAt(startedAt.plusMinutes(durationMinutes));

            interview = interviewRepository.save(interview);


            return toResponse(interview);

        } catch (Exception e) {

            interview.setStatus("FAILED");
            interviewRepository.save(interview);

            throw new RuntimeException(
                    "Unable to generate interview questions: "
                            + e.getMessage(), e);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterviewResponse> getInterviewHistory(String email) {

        user owner = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        return interviewRepository
                .findAllByOwner_IdOrderByCreatedAtDesc(owner.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public InterviewResponse getInterviewById(
            Long interviewId, String email) {

        user owner = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        mockInterview interview = interviewRepository
                .findByIdAndOwner_Id(interviewId, owner.getId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Interview not found or access denied"));

        return toResponse(interview);
    }


    @Override
    @Transactional
    public InterviewEvaluationResponse submitAnswer(
            Long interviewId,
            Long questionId,
            SubmitInterviewAnswerRequest request,
            String email) {

        user owner = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        String answerText = request.getAnswerText().trim();

        if (answerText.isBlank()) {
            throw new IllegalArgumentException("Answer cannot be empty");
        }

        mockInterview interview = interviewRepository
                .findByIdAndOwner_Id(interviewId, owner.getId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Interview not found or access denied"));

        if (!"IN_PROGRESS".equals(interview.getStatus())) {
            throw new IllegalArgumentException(
                    "This interview is not active. Answer submission is disabled.");
        }

        interviewQuestion question = questionRepository
                .findByIdAndInterview_IdAndInterview_Owner_Id(
                        questionId,
                        interviewId,
                        owner.getId()
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Question not found or access denied"));

        if (answerRepository.existsByQuestion_Id(questionId)) {
            throw new IllegalArgumentException(
                    "Answer already submitted for this question");
        }

        String prompt = """
            You are an expert technical interview evaluator.

            Evaluate the candidate answer objectively.

            Interview question:
            %s

            Evaluation criteria:
            %s

            Candidate answer:
            %s

            Return ONLY valid JSON without Markdown.

            Required structure:
            {
              "correctnessScore": 0,
              "relevanceScore": 0,
              "clarityScore": 0,
              "completenessScore": 0,
              "strengths": "Strengths",
              "weaknesses": "Weaknesses",
              "improvementSuggestions": "Suggestions",
              "modelAnswer": "Ideal answer"
            }

            Rules:
            - Each score must be an integer from 0 to 10.
            - Evaluate technical accuracy and practical understanding.
            - Evaluate relevance to the question.
            - Evaluate clarity and communication.
            - Evaluate completeness of the answer.
            - Do not reward irrelevant or fabricated information.
            - Be fair to fresher candidates.
            - Do not give high scores merely because the answer is long.
            """.formatted(
                question.getQuestionText(),
                question.getEvaluationCriteria() == null
                        ? "Evaluate based on the question."
                        : question.getEvaluationCriteria(),
                answerText
        );

        try {
            String aiResponse = geminiAiService.askGemini(prompt);

            JsonNode evaluation = objectMapper.readTree(aiResponse);

            int correctness = getValidScore(
                    evaluation, "correctnessScore");

            int relevance = getValidScore(
                    evaluation, "relevanceScore");

            int clarity = getValidScore(
                    evaluation, "clarityScore");

            int completeness = getValidScore(
                    evaluation, "completenessScore");

            int totalScore = Math.round(
                    (correctness + relevance + clarity + completeness)
                            / 4.0f
            );

            interviewAnswer answer = new interviewAnswer();

            answer.setQuestion(question);
            answer.setAnswerText(answerText);
            answer.setCorrectnessScore(correctness);
            answer.setRelevanceScore(relevance);
            answer.setClarityScore(clarity);
            answer.setCompletenessScore(completeness);
            answer.setTotalScore(totalScore);

            answer.setStrengths(
                    evaluation.path("strengths").asText(""));

            answer.setWeaknesses(
                    evaluation.path("weaknesses").asText(""));

            answer.setImprovementSuggestions(
                    evaluation.path("improvementSuggestions").asText(""));

            answer.setModelAnswer(
                    evaluation.path("modelAnswer").asText(""));

            answer = answerRepository.save(answer);

            question.setAnswer(answer);

            return toEvaluationResponse(question, answer);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Unable to evaluate interview answer: "
                            + e.getMessage(), e);
        }
    }



    @Override
    @Transactional
    public InterviewCompletionResponse completeInterview(
            Long interviewId,
            String email) {

        user owner = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        mockInterview interview = interviewRepository
                .findByIdAndOwner_Id(interviewId, owner.getId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Interview not found or access denied"));

        if ("COMPLETED".equals(interview.getStatus())) {
            throw new IllegalArgumentException(
                    "Interview already completed");
        }

        if (!"IN_PROGRESS".equals(interview.getStatus())) {
            throw new IllegalArgumentException(
                    "Interview is not in progress");
        }

        List<interviewQuestion> questions = interview.getQuestions();

        if (questions == null || questions.isEmpty()) {
            throw new IllegalArgumentException(
                    "Interview has no questions");
        }

        java.time.LocalDateTime now = java.time.LocalDateTime.now();

        boolean timerExpired = interview.getExpiresAt() != null
                && !now.isBefore(interview.getExpiresAt());

        int totalScore = 0;

        for (interviewQuestion question : questions) {

            interviewAnswer answer = question.getAnswer();

            // Unanswered questions are allowed only after timer expiration.
            if (answer == null) {
                if (!timerExpired) {
                    throw new IllegalArgumentException(
                            "Please answer all questions before completing the interview");
                }

                // Unanswered question receives 0 score.
                continue;
            }

            if (answer.getTotalScore() == null) {
                throw new IllegalArgumentException(
                        "Evaluation missing for question "
                                + question.getQuestionOrder());
            }

            totalScore += answer.getTotalScore();
        }

        // Every question has a maximum score of 10, including unanswered ones.
        int maximumScore = questions.size() * 10;

        double percentage =
                (totalScore * 100.0) / maximumScore;

        interview.setTotalScore(totalScore);
        interview.setMaximumScore(maximumScore);
        interview.setStatus("COMPLETED");
        interview.setCompletedAt(now);

        String feedback;

        if (percentage >= 85) {
            feedback = "Excellent performance. Strong understanding demonstrated.";
        } else if (percentage >= 70) {
            feedback = "Good performance. Improve some areas for better results.";
        } else if (percentage >= 50) {
            feedback = "Average performance. More practice is recommended.";
        } else {
            feedback = "Needs improvement. Revise the fundamentals and practice regularly.";
        }

        interview.setOverallFeedback(feedback);

        interviewRepository.save(interview);

        InterviewCompletionResponse response =
                new InterviewCompletionResponse();

        response.setInterviewId(interview.getId());
        response.setJobRole(interview.getTargetRole());
        response.setStatus(interview.getStatus());
        response.setTotalScore(totalScore);
        response.setMaximumScore(maximumScore);
        response.setPercentage(
                Math.round(percentage * 100.0) / 100.0);
        response.setOverallFeedback(feedback);
        response.setCompletedAt(interview.getCompletedAt());

        return response;
    }


    @Override
    @Transactional
    public void terminateInterview(Long interviewId, String email) {

        user owner = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        mockInterview interview = interviewRepository
                .findByIdAndOwner_Id(interviewId, owner.getId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Interview not found or access denied"));

        if ("TERMINATED".equals(interview.getStatus())) {
            return; // Already terminated
        }

        if (!"IN_PROGRESS".equals(interview.getStatus())) {
            throw new IllegalArgumentException(
                    "Only an in-progress interview can be terminated");
        }

        interview.setStatus("TERMINATED");
        interview.setCompletedAt(LocalDateTime.now());

        interviewRepository.save(interview);
    }






    private int getValidScore(JsonNode evaluation, String field) {

        JsonNode score = evaluation.path(field);

        if (!score.isIntegralNumber()) {
            throw new IllegalArgumentException(
                    "Invalid AI evaluation score: " + field);
        }

        int value = score.asInt();

        if (value < 0 || value > 10) {
            throw new IllegalArgumentException(
                    "AI evaluation score must be between 0 and 10: "
                            + field);
        }

        return value;
    }

    private InterviewEvaluationResponse toEvaluationResponse(
            interviewQuestion question,
            interviewAnswer answer) {

        InterviewEvaluationResponse response =
                new InterviewEvaluationResponse();

        response.setAnswerId(answer.getId());
        response.setQuestionId(question.getId());
        response.setQuestion(question.getQuestionText());
        response.setAnswerText(answer.getAnswerText());

        response.setCorrectnessScore(answer.getCorrectnessScore());
        response.setRelevanceScore(answer.getRelevanceScore());
        response.setClarityScore(answer.getClarityScore());
        response.setCompletenessScore(answer.getCompletenessScore());
        response.setTotalScore(answer.getTotalScore());

        response.setStrengths(answer.getStrengths());
        response.setWeaknesses(answer.getWeaknesses());
        response.setImprovementSuggestions(
                answer.getImprovementSuggestions());
        response.setModelAnswer(answer.getModelAnswer());
        response.setSubmittedAt(answer.getSubmittedAt());

        return response;
    }


    private InterviewResponse toResponse(
            mockInterview interview) {

        InterviewResponse response = new InterviewResponse();

        response.setId(interview.getId());
        response.setJobRole(interview.getTargetRole());

        response.setExperienceYears(
                Integer.parseInt(
                        interview.getExperienceLevel().split(" ")[0]));

        response.setDifficulty(interview.getDifficulty());
        response.setInterviewType(interview.getInterviewType());
        response.setStatus(interview.getStatus());
        response.setTotalScore(interview.getTotalScore());
        response.setCreatedAt(interview.getCreatedAt());
        response.setStartedAt(interview.getStartedAt());
        response.setExpiresAt(interview.getExpiresAt());
        List<InterviewQuestionResponse> questionResponses =
                new ArrayList<>();


        for (interviewQuestion question : interview.getQuestions()) {

            InterviewQuestionResponse questionResponse =
                    new InterviewQuestionResponse(
                            question.getId(),
                            question.getQuestionText(),
                            question.getCategory(),
                            question.getQuestionOrder()
                    );

            interviewAnswer answer = question.getAnswer();

            if (answer != null) {
                questionResponse.setAnswered(true);

                questionResponse.setEvaluation(
                        toEvaluationResponse(question, answer)
                );
            } else {
                questionResponse.setAnswered(false);
            }

            questionResponses.add(questionResponse);
        }


        response.setQuestions(questionResponses);

        return response;
    }
}
