
package com.skillbridge.skillbridge_ai.dto.mockInterview;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class SubmitInterviewAnswerRequest {

    @NotBlank(message = "Answer cannot be empty")
    @Size(max = 10000, message = "Answer is too long")
    private String answerText;

    public SubmitInterviewAnswerRequest() {
    }

    public String getAnswerText() {
        return answerText;
    }

    public void setAnswerText(String answerText) {
        this.answerText = answerText;
    }
}
