package com.internship.management.controller;

import com.internship.management.dto.InternDashboardResponse;
import com.internship.management.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/intern/dashboard")
public class InternDashboardController {

    private final DashboardService dashboardService;

    public InternDashboardController(
            DashboardService dashboardService
    ) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public ResponseEntity<?> getDashboard(
            Authentication authentication
    ) {
        InternDashboardResponse dashboard =
                dashboardService
                        .getInternDashboard(
                                authentication.getName()
                        );

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "data", dashboard
                )
        );
    }
}