package com.pathology.backend.repository;

import com.pathology.backend.entity.PathologyTest;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PathologyTestRepository extends JpaRepository<PathologyTest, Long> {

    List<PathologyTest> findAllByOrderByNameAsc();

    List<PathologyTest> findByNameContainingIgnoreCaseOrderByNameAsc(String name);

    boolean existsByCodeIgnoreCase(String code);
}
