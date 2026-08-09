package com.internship.management.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record WorkLogRequest(

        @NotNull(message = "Work date is required")
        LocalDate workDate,

        @NotEmpty(message = "Add at least one task")
        List<@NotBlank String> taskIds,

        @NotBlank(message = "Completed work is required")
        String completedWork,

        @NotBlank(message = "Current work is required")
        String currentWork,

        @NotBlank(message = "Challenges are required")
        String challenges,

        @DecimalMin(
                value = "0.25",
                message = "Hours worked must be at least 0.25"
        )
        @DecimalMax(
                value = "24.0",
                message = "Hours worked cannot exceed 24"
        )
        double hoursWorked,

        @NotBlank(message = "Next-day plan is required")
        String nextDayPlan
) {
}