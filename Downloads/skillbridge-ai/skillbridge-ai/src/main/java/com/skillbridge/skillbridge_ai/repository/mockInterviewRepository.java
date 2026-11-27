package com.skillbridge.skillbridge_ai.repository;

import com.skillbridge.skillbridge_ai.entity.mockInterview;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface mockInterviewRepository extends JpaRepository<mockInterview, Long> {
    List<mockInterview> findByOwner_IdOrderByCreatedAtDesc(Long ownerId);
    Optional<mockInterview> findByIdAndOwner_Id(
            Long interviewId,
            Long ownerId
    );
    List<mockInterview> findAllByOwner_IdOrderByCreatedAtDesc(
            Long ownerId
    );


}
