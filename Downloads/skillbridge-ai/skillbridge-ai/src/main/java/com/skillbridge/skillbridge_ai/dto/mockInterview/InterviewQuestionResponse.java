
package com.skillbridge.skillbridge_ai.dto.mockInterview;

public class InterviewQuestionResponse {

    private Long id;
    private String question;
    private String category;
    private Integer questionOrder;

    private Boolean answered;
    private InterviewEvaluationResponse evaluation;

    public InterviewQuestionResponse() {}

    public InterviewQuestionResponse(
            Long id,
            String question,
            String category,
            Integer questionOrder) {
        this.id = id;
        this.question = question;
        this.category = category;
        this.questionOrder = questionOrder;
        this.answered = false;
    }

    public Long getId() {
        return id;
    }

    public String getQuestion() {
        return question;
    }

    public String getCategory() {
        return category;
    }

    public Integer getQuestionOrder() {
        return questionOrder;
    }

    public Boolean getAnswered() {
        return answered;
    }

    public void setAnswered(Boolean answered) {
        this.answered = answered;
    }

    public InterviewEvaluationResponse getEvaluation() {
        return evaluation;
    }

    public void setEvaluation(InterviewEvaluationResponse evaluation) {
        this.evaluation = evaluation;
    }
}
