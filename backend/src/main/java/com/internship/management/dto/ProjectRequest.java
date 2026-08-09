package com.internship.management.dto;

import com.internship.management.model.ProjectStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record ProjectRequest(

        @NotBlank(message = "Project name is required")
        String name,

        @NotBlank(message = "Description is required")
        String description,

        @NotEmpty(message = "Add at least one technology")
        List<@NotBlank String> technologies,

        @NotNull(message = "Start date is required")
        LocalDate startDate,

        @NotNull(message = "Deadline is required")
        LocalDate deadline,

        @NotNull(message = "Project status is required")
        ProjectStatus status,

        @NotEmpty(message = "Assign at least one intern")
        List<@NotBlank String> assignedInternIds
) {
}