
package com.skillbridge.skillbridge_ai.repository;

import com.skillbridge.skillbridge_ai.entity.resumeAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface resumeAnalysisRepository
        extends JpaRepository<resumeAnalysis, Long> {

    List<resumeAnalysis> findByResume_IdOrderByAnalyzedAtDesc(
            Long resumeId);

}
