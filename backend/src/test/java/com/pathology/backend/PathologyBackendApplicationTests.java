package com.pathology.backend;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.pathology.backend.entity.OrderStatus;
import com.pathology.backend.entity.PathologyTest;
import com.pathology.backend.entity.TestOrder;
import com.pathology.backend.repository.PathologyTestRepository;
import com.pathology.backend.repository.TestOrderRepository;
import com.pathology.backend.repository.TestResultRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class PathologyBackendApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private TestResultRepository resultRepository;

    @Autowired
    private TestOrderRepository orderRepository;

    @Autowired
    private PathologyTestRepository testRepository;

    @BeforeEach
    void setUp() {
        resultRepository.deleteAll();
        orderRepository.deleteAll();
        testRepository.deleteAll();
    }

    @Test
    void testMasterCreateListAndSearch() throws Exception {
        String payload = """
                {
                  "name": "Complete Blood Count",
                  "code": "cbc-101",
                  "sampleType": "Whole Blood",
                  "normalRange": "4.5 - 11.0 x10^9/L",
                  "price": 450.00
                }
                """;

        mockMvc.perform(post("/api/tests")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("CBC-101"))
                .andExpect(jsonPath("$.name").value("Complete Blood Count"));

        mockMvc.perform(get("/api/tests").param("search", "blood"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].code").value("CBC-101"));
    }

    @Test
    void testOrderCreationTodayListAndResultEntryFlow() throws Exception {
        PathologyTest test = new PathologyTest();
        test.setName("Fasting Blood Sugar");
        test.setCode("FBS-01");
        test.setSampleType("Plasma");
        test.setNormalRange("70 - 100 mg/dL");
        test.setPrice(new BigDecimal("180.00"));
        test = testRepository.save(test);

        String orderPayload = """
                {
                  "patientName": "Rohan Mehta",
                  "phone": "9876501234",
                  "testId": %d
                }
                """.formatted(test.getId());

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(orderPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.orderNumber").isNotEmpty())
                .andExpect(jsonPath("$.status").value("PENDING"));

        mockMvc.perform(get("/api/orders/today"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].patientName").value("Rohan Mehta"));

        TestOrder savedOrder = orderRepository.findAll().get(0);

        String resultPayload = """
                {
                  "resultValue": "92 mg/dL",
                  "technicianNotes": "Sample clear, within normal limits."
                }
                """;

        mockMvc.perform(post("/api/orders/" + savedOrder.getId() + "/result")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(resultPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultValue").value("92 mg/dL"))
                .andExpect(jsonPath("$.order.status").value("COMPLETED"));

        mockMvc.perform(get("/api/orders/" + savedOrder.getId() + "/result"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultValue").value("92 mg/dL"));

        TestOrder updatedOrder = orderRepository.findById(savedOrder.getId()).orElseThrow();
        assertThat(updatedOrder.getStatus()).isEqualTo(OrderStatus.COMPLETED);
    }
}
