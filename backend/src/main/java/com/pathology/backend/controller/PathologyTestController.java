package com.pathology.backend.controller;

import com.pathology.backend.dto.CreateTestRequest;
import com.pathology.backend.entity.PathologyTest;
import com.pathology.backend.service.PathologyTestService;
import jakarta.validation.Valid;
import java.util.List;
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
@RequestMapping("/api/tests")
public class PathologyTestController {

    private final PathologyTestService testService;

    public PathologyTestController(PathologyTestService testService) {
        this.testService = testService;
    }

    @GetMapping
    public List<PathologyTest> listTests(@RequestParam(required = false) String search) {
        return testService.getTests(search);
    }

    @PostMapping
    public ResponseEntity<PathologyTest> createTest(@Valid @RequestBody CreateTestRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(testService.createTest(request));
    }

    @GetMapping("/{id}")
    public PathologyTest getTest(@PathVariable Long id) {
        return testService.getTestById(id);
    }
}
