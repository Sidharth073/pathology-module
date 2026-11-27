package com.pathology.backend.service;

import com.pathology.backend.dto.CreateOrderRequest;
import com.pathology.backend.entity.OrderStatus;
import com.pathology.backend.entity.PathologyTest;
import com.pathology.backend.entity.TestOrder;
import com.pathology.backend.exception.ResourceNotFoundException;
import com.pathology.backend.repository.TestOrderRepository;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TestOrderService {

    private static final DateTimeFormatter ORDER_DATE_FMT = DateTimeFormatter.BASIC_ISO_DATE;

    private final TestOrderRepository orderRepository;
    private final PathologyTestService testService;

    public TestOrderService(TestOrderRepository orderRepository, PathologyTestService testService) {
        this.orderRepository = orderRepository;
        this.testService = testService;
    }

    @Transactional
    public TestOrder createOrder(CreateOrderRequest request) {
        PathologyTest test = testService.getTestById(request.testId());
        LocalDate orderDate = request.orderDate() != null ? request.orderDate() : LocalDate.now();

        TestOrder order = new TestOrder();
        order.setOrderNumber(generateUniqueOrderNumber(orderDate));
        order.setPatientName(request.patientName().trim());
        order.setPhone(request.phone().trim());
        order.setTest(test);
        order.setOrderDate(orderDate);
        order.setStatus(OrderStatus.PENDING);

        return orderRepository.save(order);
    }

    @Transactional(readOnly = true)
    public List<TestOrder> getTodayOrders() {
        return orderRepository.findByOrderDateOrderByCreatedAtDesc(LocalDate.now());
    }

    @Transactional(readOnly = true)
    public List<TestOrder> getOrders(LocalDate date) {
        if (date != null) {
            return orderRepository.findByOrderDateOrderByCreatedAtDesc(date);
        }
        return orderRepository.findAllByOrderByOrderDateDescCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public TestOrder getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Test order not found with id: " + id));
    }

    private String generateUniqueOrderNumber(LocalDate orderDate) {
        String datePart = orderDate.format(ORDER_DATE_FMT);
        long sequence = orderRepository.countByOrderDate(orderDate) + 1;
        String candidate = String.format("ORD-%s-%04d", datePart, sequence);
        if (!orderRepository.existsByOrderNumber(candidate)) {
            return candidate;
        }
        // Fallback if concurrent requests or deletions caused a collision on count-based sequence
        String randomSuffix = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return "ORD-" + datePart + "-" + randomSuffix;
    }
}
