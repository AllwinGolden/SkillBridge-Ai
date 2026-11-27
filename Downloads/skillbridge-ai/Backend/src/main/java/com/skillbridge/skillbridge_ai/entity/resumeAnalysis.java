
package com.skillbridge.skillbridge_ai.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "resume_analyses")
public class resumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "resume_id", nullable = false)
    private resume resume;


    @Column(name = "analysis_json", columnDefinition = "LONGTEXT", nullable = false)
    private String analysisJson;


    @Column(name = "analyzed_at", nullable = false)
    private LocalDateTime analyzedAt;

    public resumeAnalysis() {
    }

    public Long getId() {
        return id;
    }

    public resume getResume() {
        return resume;
    }

    public void setResume(resume resume) {
        this.resume = resume;
    }

    public String getAnalysisJson() {
        return analysisJson;
    }

    public void setAnalysisJson(String analysisJson) {
        this.analysisJson = analysisJson;
    }

    public LocalDateTime getAnalyzedAt() {
        return analyzedAt;
    }

    @PrePersist
    protected void onCreate() {
        if (analyzedAt == null) {
            analyzedAt = LocalDateTime.now();
        }
    }
}
