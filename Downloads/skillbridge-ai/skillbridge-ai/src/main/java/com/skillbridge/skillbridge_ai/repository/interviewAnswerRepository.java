package com.skillbridge.skillbridge_ai.repository;

import com.skillbridge.skillbridge_ai.entity.interviewAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;


public interface interviewAnswerRepository extends JpaRepository<interviewAnswer, Long> {
    Optional<interviewAnswer> findByQuestion_Id(Long questionId);
    boolean existsByQuestion_Id(Long questionId);
}
