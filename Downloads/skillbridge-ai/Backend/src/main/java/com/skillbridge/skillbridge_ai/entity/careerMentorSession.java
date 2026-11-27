
package com.skillbridge.skillbridge_ai.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "career_mentor_sessions")
public class careerMentorSession {

    @Getter
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Session belongs to a user
    @Setter
    @Getter
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private user owner;

    // Optional roadmap reference
    // General sessions may not have a roadmap
    @Getter
    @Setter
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "roadmap_id")
    private careerRoadmap roadmap;

    // GENERAL or ROADMAP_TASK
    @Getter
    @Setter
    @Column(nullable = false, length = 30)
    private String sessionType;

    // Used for roadmap learning sessions
    @Getter
    @Setter
    private String taskId;

    @Getter
    @Setter
    @Column(length = 200)
    private String taskTitle;

    @Getter
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Getter
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public careerMentorSession() {
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Selected resume for personalized career guidance
    @Getter
    @Setter
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id")
    private resume resume;

    // Target job role selected by the user
    @Getter
    @Setter
    @Column(length = 150)
    private String targetJobRole;
    @Getter
    @Setter
    @Column(nullable = false)
    private Boolean globalChat = false;

}
