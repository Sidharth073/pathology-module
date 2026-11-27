package com.pathology.backend.service;

import com.pathology.backend.dto.CreateTestRequest;
import com.pathology.backend.entity.PathologyTest;
import com.pathology.backend.exception.ResourceNotFoundException;
import com.pathology.backend.repository.PathologyTestRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PathologyTestService {

    private final PathologyTestRepository testRepository;

    public PathologyTestService(PathologyTestRepository testRepository) {
        this.testRepository = testRepository;
    }

    @Transactional
    public PathologyTest createTest(CreateTestRequest request) {
        String normalizedCode = request.code().trim().toUpperCase();
        if (testRepository.existsByCodeIgnoreCase(normalizedCode)) {
            throw new IllegalArgumentException("A pathology test with code '" + normalizedCode + "' already exists");
        }

        PathologyTest test = new PathologyTest();
        test.setName(request.name().trim());
        test.setCode(normalizedCode);
        test.setSampleType(request.sampleType().trim());
        test.setNormalRange(request.normalRange().trim());
        test.setPrice(request.price());
        return testRepository.save(test);
    }

    @Transactional(readOnly = true)
    public List<PathologyTest> getTests(String search) {
        if (search == null || search.isBlank()) {
            return testRepository.findAllByOrderByNameAsc();
        }
        return testRepository.findByNameContainingIgnoreCaseOrderByNameAsc(search.trim());
    }

    @Transactional(readOnly = true)
    public PathologyTest getTestById(Long id) {
        return testRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pathology test not found with id: " + id));
    }
}
