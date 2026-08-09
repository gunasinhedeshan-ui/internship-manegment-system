package com.internship.management.controller;

import com.internship.management.dto.WorkLogRequest;
import com.internship.management.dto.WorkLogResponse;
import com.internship.management.service.WorkLogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/intern/work-logs")
public class InternWorkLogController {

    private final WorkLogService workLogService;

    public InternWorkLogController(
            WorkLogService workLogService
    ) {
        this.workLogService = workLogService;
    }

    // Create Work Log
    @PostMapping
    public ResponseEntity<?> createLog(
            @Valid @RequestBody WorkLogRequest request,
            Authentication authentication
    ) {

        WorkLogResponse log =
                workLogService.createLog(
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        Map.of(
                                "success", true,
                                "message",
                                "Work log created successfully",
                                "data", log
                        )
                );
    }

    // Get my work logs
    @GetMapping
    public ResponseEntity<?> getMyLogs(
            Authentication authentication
    ) {

        List<WorkLogResponse> logs =
                workLogService.getMyLogs(
                        authentication.getName()
                );

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "count", logs.size(),
                        "data", logs
                )
        );
    }

    // Get one work log
    @GetMapping("/{id}")
    public ResponseEntity<?> getMyLog(
            @PathVariable String id,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "data",
                        workLogService.getMyLog(
                                id,
                                authentication.getName()
                        )
                )
        );
    }

    // Update my work log
    @PutMapping("/{id}")
    public ResponseEntity<?> updateLog(
            @PathVariable String id,
            @Valid @RequestBody WorkLogRequest request,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message",
                        "Work log updated successfully",
                        "data",
                        workLogService.updateLog(
                                id,
                                request,
                                authentication.getName()
                        )
                )
        );
    }
}