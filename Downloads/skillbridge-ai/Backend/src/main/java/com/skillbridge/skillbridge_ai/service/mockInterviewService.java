package com.skillbridge.skillbridge_ai.service;

import com.skillbridge.skillbridge_ai.dto.mockInterview.*;

import java.util.List;

public interface mockInterviewService {

    InterviewResponse createInterview(
            CreateInterviewRequest request,
            String email
    );

    List<InterviewResponse> getInterviewHistory(
            String email
    );

    InterviewResponse getInterviewById(
            Long interviewId,
            String email
    );
    InterviewEvaluationResponse submitAnswer(
            Long interviewId,
            Long questionId,
            SubmitInterviewAnswerRequest request,
            String email
    );
    InterviewCompletionResponse completeInterview(
            Long interviewId,
            String email
    );

    void terminateInterview(Long interviewId, String email);
}