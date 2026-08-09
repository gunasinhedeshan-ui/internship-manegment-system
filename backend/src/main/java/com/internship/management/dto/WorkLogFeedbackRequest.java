package com.internship.management.dto;

import jakarta.validation.constraints.NotBlank;

public record WorkLogFeedbackRequest(

        @NotBlank(message = "Supervisor feedback is required")
        String feedback
) {
}