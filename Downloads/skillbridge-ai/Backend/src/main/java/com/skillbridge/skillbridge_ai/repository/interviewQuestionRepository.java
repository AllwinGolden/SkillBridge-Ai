package com.skillbridge.skillbridge_ai.repository;

import com.skillbridge.skillbridge_ai.entity.interviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface interviewQuestionRepository extends JpaRepository<interviewQuestion, Long> {
    List<interviewQuestion> findByInterview_IdOrderByQuestionOrderAsc(Long interviewId);
    Optional<interviewQuestion> findByIdAndInterview_Id(Long id, Long interviewId);
    Optional<interviewQuestion>
    findByIdAndInterview_IdAndInterview_Owner_Id(
            Long questionId,
            Long interviewId,
            Long ownerId
    );
}
