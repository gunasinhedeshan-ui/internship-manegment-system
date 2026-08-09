package com.internship.management.dto;

import com.internship.management.model.TaskStatus;
import jakarta.validation.constraints.NotNull;

public record TaskStatusRequest(

        @NotNull(message = "Task status is required")
        TaskStatus status
) {
}