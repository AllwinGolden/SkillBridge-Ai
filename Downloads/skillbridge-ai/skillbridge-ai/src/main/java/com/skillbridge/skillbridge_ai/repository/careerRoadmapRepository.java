
package com.skillbridge.skillbridge_ai.repository;

import com.skillbridge.skillbridge_ai.entity.careerRoadmap;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface careerRoadmapRepository
        extends JpaRepository<careerRoadmap, Long> {

    List<careerRoadmap> findByOwner_IdAndResume_IdOrderByGeneratedAtDesc(
            Long userId,
            Long resumeId
    );

}
