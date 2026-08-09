package com.internship.management.controller;

import com.internship.management.dto.TaskProgressRequest;
import com.internship.management.dto.TaskResponse;
import com.internship.management.dto.TaskStatusRequest;
import com.internship.management.dto.TaskSubmissionRequest;
import com.internship.management.model.TaskStatus;
import com.internship.management.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/intern/tasks")
public class InternTaskController {

    private final TaskService taskService;

    public InternTaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public ResponseEntity<?> getMyTasks(
            @RequestParam(required = false)
            TaskStatus status,
            Authentication authentication
    ) {
        List<TaskResponse> tasks =
                taskService.getInternTasks(
                        authentication.getName(),
                        status
                );

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "count", tasks.size(),
                        "data", tasks
                )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getMyTask(
            @PathVariable String id,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "data",
                        taskService.getInternTask(
                                id,
                                authentication.getName()
                        )
                )
        );
    }

    @PatchMapping("/{id}/progress")
    public ResponseEntity<?> updateProgress(
            @PathVariable String id,
            @Valid @RequestBody
            TaskProgressRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message",
                        "Task progress updated successfully",
                        "data",
                        taskService.updateProgress(
                                id,
                                authentication.getName(),
                                request
                        )
                )
        );
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> startOrResume(
            @PathVariable String id,
            @Valid @RequestBody
            TaskStatusRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message",
                        "Task status updated successfully",
                        "data",
                        taskService.startOrResumeTask(
                                id,
                                authentication.getName(),
                                request.status()
                        )
                )
        );
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<?> submitTask(
            @PathVariable String id,
            @Valid @RequestBody
            TaskSubmissionRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message",
                        "Task submitted successfully",
                        "data",
                        taskService.submitTask(
                                id,
                                authentication.getName(),
                                request
                        )
                )
        );
    }
}