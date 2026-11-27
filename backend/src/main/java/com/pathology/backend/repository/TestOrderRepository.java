package com.pathology.backend.repository;

import com.pathology.backend.entity.TestOrder;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TestOrderRepository extends JpaRepository<TestOrder, Long> {

    List<TestOrder> findByOrderDateOrderByCreatedAtDesc(LocalDate orderDate);

    List<TestOrder> findAllByOrderByOrderDateDescCreatedAtDesc();

    Optional<TestOrder> findByOrderNumber(String orderNumber);

    long countByOrderDate(LocalDate orderDate);

    boolean existsByOrderNumber(String orderNumber);
}
