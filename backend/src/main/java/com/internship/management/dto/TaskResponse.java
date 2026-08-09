package com.internship.management.dto;

import com.internship.management.model.TaskPriority;
import com.internship.management.model.TaskStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record TaskResponse(
        String id,
        String title,
        String description,
        String projectId,
        String projectName,
        AssignedInternSummary assignedIntern,
        TaskPriority priority,
        TaskStatus status,
        LocalDate deadline,
        int progress,
        boolean overdue,
        String submissionLink,
        String submissionNote,
        String supervisorFeedback,
        LocalDateTime submittedAt,
        LocalDateTime completedAt,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}