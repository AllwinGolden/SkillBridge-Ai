
package com.skillbridge.skillbridge_ai.service;

import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

public interface careerMentorService {

    // Start a general career guidance session
    // Start a personalized career guidance session
    Map<String, Object> startGeneralSession(
            Long resumeId,
            String targetJobRole,
            String email
    );

    // Start a learning session for a roadmap task
    Map<String, Object> startTaskSession(
            Long roadmapId,
            String taskId,
            String email
    );

    // Send a message to the AI Career Mentor
    Map<String, Object> sendMessage(
            Long sessionId,
            String message,
            String email
    );

    // Retrieve previous conversation messages
    Map<String, Object> getSessionMessages(
            Long sessionId,
            String email
    );

    // Submit an answer or code for AI evaluation
    Map<String, Object> submitTask(
            Long sessionId,
            String submissionContent,
            String email
    );
    Map<String, Object> startGlobalChatSession(String email);
    // Submit task with file attachments for AI evaluation
    Map<String, Object> submitTaskWithFiles(
            Long sessionId,
            String submissionContent,
            MultipartFile[] files,
            String email
    );
    Map<String, Object> sendMessageWithFiles(
            Long sessionId,
            String message,
            MultipartFile[] files,
            String email
    );
}
