package com.skillbridge.skillbridge_ai.repository;

import com.skillbridge.skillbridge_ai.entity.jobDescription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface jobDescriptionRepository
        extends JpaRepository<jobDescription, Long> {

    List<jobDescription> findByOwner_IdOrderByCreatedAtDesc(Long userId);

    Optional<jobDescription> findByIdAndOwner_Id(
            Long id, Long userId);
}