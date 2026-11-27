
package com.skillbridge.skillbridge_ai.repository;

import com.skillbridge.skillbridge_ai.entity.careerTaskSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface careerTaskSubmissionRepository
        extends JpaRepository<careerTaskSubmission, Long> {

    // Get all submissions for a particular mentor session
    List<careerTaskSubmission> findBySession_IdOrderBySubmittedAtDesc(
            Long sessionId
    );

    // Get all attempts made for a particular roadmap task
    List<careerTaskSubmission> findBySession_IdAndTaskIdOrderBySubmittedAtDesc(
            Long sessionId,
            String taskId
    );
}
