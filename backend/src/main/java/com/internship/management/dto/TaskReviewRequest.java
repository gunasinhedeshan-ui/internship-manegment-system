package com.internship.management.dto;

import com.internship.management.model.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record TaskReviewRequest(

        @NotNull(message = "Review decision is required")
        TaskStatus status,

        @NotBlank(message = "Supervisor feedback is required")
        String feedback
) {
}