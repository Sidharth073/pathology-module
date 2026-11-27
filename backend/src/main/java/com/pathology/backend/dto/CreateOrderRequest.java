package com.pathology.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record CreateOrderRequest(
        @NotBlank(message = "Patient name is required") String patientName,
        @NotBlank(message = "Phone number is required") String phone,
        @NotNull(message = "Selected test is required") Long testId,
        LocalDate orderDate
) {
}
