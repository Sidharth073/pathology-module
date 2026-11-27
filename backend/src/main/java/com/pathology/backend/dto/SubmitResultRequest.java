package com.pathology.backend.dto;

import jakarta.validation.constraints.NotBlank;

public record SubmitResultRequest(
        @NotBlank(message = "Test result value is required") String resultValue,
        String technicianNotes
) {
}
