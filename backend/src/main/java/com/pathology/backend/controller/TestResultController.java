package com.pathology.backend.controller;

import com.pathology.backend.dto.SubmitResultRequest;
import com.pathology.backend.entity.TestResult;
import com.pathology.backend.service.TestResultService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class TestResultController {

    private final TestResultService resultService;

    public TestResultController(TestResultService resultService) {
        this.resultService = resultService;
    }

    @PostMapping("/orders/{orderId}/result")
    public ResponseEntity<TestResult> submitResult(
            @PathVariable Long orderId,
            @Valid @RequestBody SubmitResultRequest request) {
        return ResponseEntity.ok(resultService.submitResult(orderId, request));
    }

    @GetMapping("/orders/{orderId}/result")
    public TestResult getResultByOrder(@PathVariable Long orderId) {
        return resultService.getResultByOrderId(orderId);
    }

    @GetMapping("/results")
    public List<TestResult> listAllCompletedResults() {
        return resultService.getAllResults();
    }
}
