package com.internship.management.dto;

import com.internship.management.model.ProjectStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record ProjectResponse(
        String id,
        String name,
        String description,
        List<String> technologies,
        LocalDate startDate,
        LocalDate deadline,
        ProjectStatus status,
        List<AssignedInternSummary> assignedInterns,
        String createdBy,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}