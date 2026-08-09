package com.internship.management.dto;

import java.util.List;

public record SupervisorDashboardResponse(
        long activeInterns,
        long inactiveInterns,
        long totalProjects,
        long activeProjects,
        long pendingTasks,
        long completedTasks,
        long overdueTasks,
        long submittedTasks,
        long revisionRequiredTasks,
        long unreviewedWorkLogs,
        List<RecentActivityResponse> recentActivity
) {
}