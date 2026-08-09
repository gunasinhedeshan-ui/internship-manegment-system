package com.internship.management.dto;

public record InternDashboardResponse(
        AssignedInternSummary intern,
        long assignedProjects,
        long totalTasks,
        long todoTasks,
        long inProgressTasks,
        long submittedTasks,
        long revisionRequiredTasks,
        long completedTasks,
        long overdueTasks,
        long totalWorkLogs
) {
}