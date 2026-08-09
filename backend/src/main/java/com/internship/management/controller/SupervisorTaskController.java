package com.internship.management.controller;

import com.internship.management.dto.TaskRequest;
import com.internship.management.dto.TaskResponse;
import com.internship.management.dto.TaskReviewRequest;
import com.internship.management.model.TaskPriority;
import com.internship.management.model.TaskStatus;
import com.internship.management.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/supervisor/tasks")
public class SupervisorTaskController {

    private final TaskService taskService;

    public SupervisorTaskController(
            TaskService taskService
    ) {
        this.taskService = taskService;
    }

    @PostMapping
    public ResponseEntity<?> createTask(
            @Valid @RequestBody TaskRequest request,
            Authentication authentication
    ) {
        TaskResponse task = taskService.createTask(
                request,
                authentication.getName()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        Map.of(
                                "success", true,
                                "message",
                                "Task created successfully",
                                "data", task
                        )
                );
    }

    @GetMapping
    public ResponseEntity<?> getTasks(
            @RequestParam(required = false)
            String search,

            @RequestParam(required = false)
            TaskStatus status,

            @RequestParam(required = false)
            TaskPriority priority,

            @RequestParam(required = false)
            String projectId,

            @RequestParam(required = false)
            String assignedInternId
    ) {
        List<TaskResponse> tasks =
                taskService.getSupervisorTasks(
                        search,
                        status,
                        priority,
                        projectId,
                        assignedInternId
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
    public ResponseEntity<?> getTask(
            @PathVariable String id
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "data",
                        taskService.getSupervisorTask(id)
                )
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateTask(
            @PathVariable String id,
            @Valid @RequestBody TaskRequest request
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message",
                        "Task updated successfully",
                        "data",
                        taskService.updateTask(id, request)
                )
        );
    }

    @PostMapping("/{id}/review")
    public ResponseEntity<?> reviewTask(
            @PathVariable String id,
            @Valid @RequestBody TaskReviewRequest request
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message",
                        request.status() == TaskStatus.COMPLETED
                                ? "Task approved successfully"
                                : "Revision requested successfully",
                        "data",
                        taskService.reviewTask(id, request)
                )
        );
    }
}