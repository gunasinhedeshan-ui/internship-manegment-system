package com.internship.management.dto;

import com.internship.management.model.TaskPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record TaskRequest(

        @NotBlank(message = "Task title is required")
        String title,

        @NotBlank(message = "Task description is required")
        String description,

        @NotBlank(message = "Project ID is required")
        String projectId,

        @NotBlank(message = "Assigned intern ID is required")
        String assignedInternId,

        @NotNull(message = "Task priority is required")
        TaskPriority priority,

        @NotNull(message = "Task deadline is required")
        LocalDate deadline
) {
}