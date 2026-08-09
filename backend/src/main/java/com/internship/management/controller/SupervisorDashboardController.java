package com.internship.management.controller;

import com.internship.management.dto.RecentActivityResponse;
import com.internship.management.dto.SupervisorDashboardResponse;
import com.internship.management.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/supervisor/dashboard")
public class SupervisorDashboardController {

    private final DashboardService dashboardService;

    public SupervisorDashboardController(
            DashboardService dashboardService
    ) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public ResponseEntity<?> getDashboard() {

        SupervisorDashboardResponse dashboard =
                dashboardService
                        .getSupervisorDashboard();

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "data", dashboard
                )
        );
    }

    @GetMapping("/activities")
    public ResponseEntity<?> getActivities(
            @RequestParam(defaultValue = "10")
            int limit
    ) {
        List<RecentActivityResponse> activities =
                dashboardService
                        .getRecentActivities(limit);

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "count", activities.size(),
                        "data", activities
                )
        );
    }
}