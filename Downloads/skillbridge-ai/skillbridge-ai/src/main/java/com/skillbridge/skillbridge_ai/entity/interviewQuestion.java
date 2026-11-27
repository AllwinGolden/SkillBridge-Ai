package com.skillbridge.skillbridge_ai.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "interview_questions")
public class interviewQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "interview_id", nullable = false)
    private mockInterview interview;

    @Column(nullable = false)
    private Integer questionOrder;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String questionText;

    @Column(columnDefinition = "TEXT")
    private String evaluationCriteria;

    @OneToOne(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private interviewAnswer answer;

    public interviewQuestion() {}

    public Long getId() { return id; }
    public mockInterview getInterview() { return interview; }
    public void setInterview(mockInterview interview) { this.interview = interview; }
    public Integer getQuestionOrder() { return questionOrder; }
    public void setQuestionOrder(Integer questionOrder) { this.questionOrder = questionOrder; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }
    public String getEvaluationCriteria() { return evaluationCriteria; }
    public void setEvaluationCriteria(String evaluationCriteria) { this.evaluationCriteria = evaluationCriteria; }
    public interviewAnswer getAnswer() { return answer; }
    public void setAnswer(interviewAnswer answer) { this.answer = answer; }
}
