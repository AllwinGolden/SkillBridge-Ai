
package com.skillbridge.skillbridge_ai.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "career_task_submissions")
public class careerTaskSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Links submission to the mentor session
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "session_id", nullable = false)
    private careerMentorSession session;

    // Roadmap task identifier
    @Column(nullable = false, length = 100)
    private String taskId;

    // User's submitted answer or code
    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String submissionContent;

    // AI evaluation result
    private Integer score;

    @Column(nullable = false)
    private Boolean passed = false;

    @Column(columnDefinition = "LONGTEXT")
    private String feedback;

    @Column(nullable = false, updatable = false)
    private LocalDateTime submittedAt;

    public careerTaskSubmission() {
    }

    @PrePersist
    protected void onCreate() {
        submittedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public careerMentorSession getSession() {
        return session;
    }

    public void setSession(careerMentorSession session) {
        this.session = session;
    }

    public String getTaskId() {
        return taskId;
    }

    public void setTaskId(String taskId) {
        this.taskId = taskId;
    }

    public String getSubmissionContent() {
        return submissionContent;
    }

    public void setSubmissionContent(String submissionContent) {
        this.submissionContent = submissionContent;
    }

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public Boolean getPassed() {
        return passed;
    }

    public void setPassed(Boolean passed) {
        this.passed = passed;
    }

    public String getFeedback() {
        return feedback;
    }

    public void setFeedback(String feedback) {
        this.feedback = feedback;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }
}
