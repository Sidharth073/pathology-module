package com.pathology.backend.controller;

import com.pathology.backend.dto.CreateOrderRequest;
import com.pathology.backend.entity.TestOrder;
import com.pathology.backend.service.TestOrderService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class TestOrderController {

    private final TestOrderService orderService;

    public TestOrderController(TestOrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping("/today")
    public List<TestOrder> listTodayOrders() {
        return orderService.getTodayOrders();
    }

    @GetMapping
    public List<TestOrder> listOrders(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return orderService.getOrders(date);
    }

    @PostMapping
    public ResponseEntity<TestOrder> createOrder(@Valid @RequestBody CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.createOrder(request));
    }

    @GetMapping("/{id}")
    public TestOrder getOrder(@PathVariable Long id) {
        return orderService.getOrderById(id);
    }
}
