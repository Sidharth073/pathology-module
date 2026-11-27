package com.pathology.backend.config;

import com.pathology.backend.dto.CreateOrderRequest;
import com.pathology.backend.dto.CreateTestRequest;
import com.pathology.backend.dto.SubmitResultRequest;
import com.pathology.backend.entity.PathologyTest;
import com.pathology.backend.entity.TestOrder;
import com.pathology.backend.repository.PathologyTestRepository;
import com.pathology.backend.service.PathologyTestService;
import com.pathology.backend.service.TestOrderService;
import com.pathology.backend.service.TestResultService;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Seeds sample pathology tests and demo orders on an empty database so the module is immediately demo-ready.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataInitializer implements CommandLineRunner {

    private final PathologyTestRepository testRepository;
    private final PathologyTestService testService;
    private final TestOrderService orderService;
    private final TestResultService resultService;

    public DataInitializer(
            PathologyTestRepository testRepository,
            PathologyTestService testService,
            TestOrderService orderService,
            TestResultService resultService) {
        this.testRepository = testRepository;
        this.testService = testService;
        this.orderService = orderService;
        this.resultService = resultService;
    }

    @Override
    public void run(String... args) {
        if (testRepository.count() > 0) {
            return;
        }

        PathologyTest cbc = testService.createTest(new CreateTestRequest(
                "Complete Blood Count (CBC)", "CBC-01", "Whole Blood (EDTA)", "4.5 - 11.0 x10^9/L", new BigDecimal("450.00")));
        PathologyTest fbs = testService.createTest(new CreateTestRequest(
                "Fasting Blood Sugar", "FBS-02", "Fluoride Plasma", "70 - 100 mg/dL", new BigDecimal("180.00")));
        testService.createTest(new CreateTestRequest(
                "Lipid Profile", "LIP-03", "Serum", "Total Cholesterol < 200 mg/dL", new BigDecimal("750.00")));
        testService.createTest(new CreateTestRequest(
                "Liver Function Test (LFT)", "LFT-04", "Serum", "ALT 7 - 56 U/L; AST 10 - 40 U/L", new BigDecimal("850.00")));
        testService.createTest(new CreateTestRequest(
                "Thyroid Stimulating Hormone (TSH)", "TSH-05", "Serum", "0.4 - 4.0 mIU/L", new BigDecimal("520.00")));

        TestOrder completedOrder = orderService.createOrder(new CreateOrderRequest(
                "Aarav Sharma", "9876543210", cbc.getId(), LocalDate.now()));
        resultService.submitResult(completedOrder.getId(), new SubmitResultRequest(
                "7.8 x10^9/L (WBC), Hb 14.2 g/dL", "All hematology parameters within normal reference range."));

        orderService.createOrder(new CreateOrderRequest(
                "Priya Verma", "9123456780", fbs.getId(), LocalDate.now()));
    }
}
