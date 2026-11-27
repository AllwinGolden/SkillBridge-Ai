package com.skillbridge.skillbridge_ai.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "mock_interviews")
public class mockInterview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String targetRole;

    @Column(nullable = false, length = 50)
    private String experienceLevel;

    @Column(nullable = false, length = 30)
    private String difficulty;

    @Column(nullable = false, length = 30)
    private String interviewType;

    @Column(nullable = false, length = 30)
    private String status = "CREATED";

    private Integer totalScore;
    private Integer maximumScore;

    @Column(columnDefinition = "TEXT")
    private String overallFeedback;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id")
    private resume selectedResume;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private user owner;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime startedAt;

    private LocalDateTime expiresAt;

    private LocalDateTime completedAt;

    @OneToMany(mappedBy = "interview", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("questionOrder ASC")
    private List<interviewQuestion> questions = new ArrayList<>();

    public mockInterview() {}

    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); }

    public void addQuestion(interviewQuestion question) {
        questions.add(question);
        question.setInterview(this);
    }

    public Long getId() { return id; }
    public String getTargetRole() { return targetRole; }
    public void setTargetRole(String targetRole) { this.targetRole = targetRole; }
    public String getExperienceLevel() { return experienceLevel; }
    public void setExperienceLevel(String experienceLevel) { this.experienceLevel = experienceLevel; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public String getInterviewType() { return interviewType; }
    public void setInterviewType(String interviewType) { this.interviewType = interviewType; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getTotalScore() { return totalScore; }
    public void setTotalScore(Integer totalScore) { this.totalScore = totalScore; }
    public Integer getMaximumScore() { return maximumScore; }
    public void setMaximumScore(Integer maximumScore) { this.maximumScore = maximumScore; }
    public String getOverallFeedback() { return overallFeedback; }
    public void setOverallFeedback(String overallFeedback) { this.overallFeedback = overallFeedback; }
    public resume getSelectedResume() { return selectedResume; }
    public void setSelectedResume(resume selectedResume) { this.selectedResume = selectedResume; }
    public user getOwner() { return owner; }
    public void setOwner(user owner) { this.owner = owner; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
    public List<interviewQuestion> getQuestions() { return questions; }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }
}
