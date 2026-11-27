
package com.skillbridge.skillbridge_ai.repository;

import com.skillbridge.skillbridge_ai.entity.careerMentorMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface careerMentorMessageRepository
        extends JpaRepository<careerMentorMessage, Long> {

    // Retrieve all messages from a session in chronological order
    List<careerMentorMessage> findBySession_IdOrderByCreatedAtAsc(
            Long sessionId
    );

    // Count messages in a particular session
    long countBySession_Id(Long sessionId);
}
