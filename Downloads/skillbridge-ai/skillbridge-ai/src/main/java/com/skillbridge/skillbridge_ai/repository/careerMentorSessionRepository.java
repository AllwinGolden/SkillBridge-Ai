
package com.skillbridge.skillbridge_ai.repository;

import com.skillbridge.skillbridge_ai.entity.careerMentorSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface careerMentorSessionRepository
        extends JpaRepository<careerMentorSession, Long> {

    // Get all sessions belonging to a user
    List<careerMentorSession> findByOwner_IdOrderByUpdatedAtDesc(
            Long userId
    );

    // Get one session only if it belongs to the logged-in user
    Optional<careerMentorSession> findByIdAndOwner_Id(
            Long sessionId,
            Long userId
    );
    Optional<careerMentorSession>
    findFirstByOwner_IdAndSessionTypeAndResumeIsNotNullOrderByUpdatedAtDesc(
            Long userId,
            String sessionType
    );
}
