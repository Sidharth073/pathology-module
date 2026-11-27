package com.pathology.backend.service;

import com.pathology.backend.dto.SubmitResultRequest;
import com.pathology.backend.entity.OrderStatus;
import com.pathology.backend.entity.TestOrder;
import com.pathology.backend.entity.TestResult;
import com.pathology.backend.exception.ResourceNotFoundException;
import com.pathology.backend.repository.TestOrderRepository;
import com.pathology.backend.repository.TestResultRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TestResultService {

    private final TestResultRepository resultRepository;
    private final TestOrderRepository orderRepository;

    public TestResultService(TestResultRepository resultRepository, TestOrderRepository orderRepository) {
        this.resultRepository = resultRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional
    public TestResult submitResult(Long orderId, SubmitResultRequest request) {
        TestOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Test order not found with id: " + orderId));

        TestResult result = resultRepository.findByOrderId(orderId).orElseGet(TestResult::new);
        result.setOrder(order);
        result.setResultValue(request.resultValue().trim());
        result.setTechnicianNotes(request.technicianNotes() != null ? request.technicianNotes().trim() : "");
        result.setCompletedAt(LocalDateTime.now());

        order.setStatus(OrderStatus.COMPLETED);
        orderRepository.save(order);

        return resultRepository.save(result);
    }

    @Transactional(readOnly = true)
    public TestResult getResultByOrderId(Long orderId) {
        return resultRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Result not yet entered for order id: " + orderId));
    }

    @Transactional(readOnly = true)
    public List<TestResult> getAllResults() {
        return resultRepository.findAllByOrderByCompletedAtDesc();
    }
}
