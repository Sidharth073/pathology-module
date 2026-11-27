package com.pathology.backend.repository;

import com.pathology.backend.entity.TestResult;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TestResultRepository extends JpaRepository<TestResult, Long> {

    Optional<TestResult> findByOrderId(Long orderId);

    List<TestResult> findAllByOrderByCompletedAtDesc();
}
