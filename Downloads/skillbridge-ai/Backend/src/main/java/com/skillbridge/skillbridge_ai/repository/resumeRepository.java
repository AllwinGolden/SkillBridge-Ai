
package com.skillbridge.skillbridge_ai.repository;

import com.skillbridge.skillbridge_ai.entity.resume;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface resumeRepository extends JpaRepository<resume, Long> {

    List<resume> findByOwner_Id(Long userId);
    Optional<resume> findByIdAndOwner_Id(Long id, Long ownerId);

}
