package com.internship.management.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record WorkLogResponse(
        String id,
        AssignedInternSummary intern,
        List<WorkLogTaskSummary> tasks,
        LocalDate workDate,
        String completedWork,
        String currentWork,
        String challenges,
        double hoursWorked,
        String nextDayPlan,
        String supervisorFeedback,
        String reviewedBy,
        LocalDateTime reviewedAt,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}