package com.internship.management.controller;

import com.internship.management.dto.WorkLogFeedbackRequest;
import com.internship.management.dto.WorkLogResponse;
import com.internship.management.service.WorkLogService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/supervisor/work-logs")
public class SupervisorWorkLogController {

    private final WorkLogService workLogService;

    public SupervisorWorkLogController(
            WorkLogService workLogService
    ) {
        this.workLogService = workLogService;
    }

    @GetMapping
    public ResponseEntity<?> getLogs(
            @RequestParam(required = false)
            String internProfileId,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate from,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate to
    ) {
        List<WorkLogResponse> logs =
                workLogService.getSupervisorLogs(
                        internProfileId,
                        from,
                        to
                );

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "count", logs.size(),
                        "data", logs
                )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getLog(
            @PathVariable String id
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "data",
                        workLogService.getSupervisorLog(id)
                )
        );
    }

    @PostMapping("/{id}/feedback")
    public ResponseEntity<?> addFeedback(
            @PathVariable String id,
            @Valid @RequestBody
            WorkLogFeedbackRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message",
                        "Feedback added successfully",
                        "data",
                        workLogService.addFeedback(
                                id,
                                request,
                                authentication.getName()
                        )
                )
        );
    }
}