package com.internship.management.controller;

import com.internship.management.dto.ProjectAssignmentRequest;
import com.internship.management.dto.ProjectRequest;
import com.internship.management.dto.ProjectResponse;
import com.internship.management.model.ProjectStatus;
import com.internship.management.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/supervisor/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(
            ProjectService projectService
    ) {
        this.projectService = projectService;
    }

    @PostMapping
    public ResponseEntity<?> createProject(
            @Valid @RequestBody ProjectRequest request,
            Authentication authentication
    ) {
        ProjectResponse project =
                projectService.createProject(
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        Map.of(
                                "success", true,
                                "message",
                                "Project created successfully",
                                "data", project
                        )
                );
    }

    @GetMapping
    public ResponseEntity<?> getProjects(
            @RequestParam(required = false)
            String search,

            @RequestParam(required = false)
            ProjectStatus status
    ) {
        List<ProjectResponse> projects =
                projectService.getProjects(
                        search,
                        status
                );

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "count", projects.size(),
                        "data", projects
                )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProject(
            @PathVariable String id
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "data",
                        projectService.getProject(id)
                )
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProject(
            @PathVariable String id,
            @Valid @RequestBody ProjectRequest request
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message",
                        "Project updated successfully",
                        "data",
                        projectService.updateProject(
                                id,
                                request
                        )
                )
        );
    }

    @PatchMapping("/{id}/assignments")
    public ResponseEntity<?> updateAssignments(
            @PathVariable String id,
            @Valid @RequestBody
            ProjectAssignmentRequest request
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message",
                        "Project assignments updated successfully",
                        "data",
                        projectService.updateAssignments(
                                id,
                                request.assignedInternIds()
                        )
                )
        );
    }
}