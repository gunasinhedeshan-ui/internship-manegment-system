package com.internship.management.controller;

import com.internship.management.dto.ProjectResponse;
import com.internship.management.service.ProjectService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/intern/projects")
public class InternProjectController {

    private final ProjectService projectService;

    public InternProjectController(
            ProjectService projectService
    ) {
        this.projectService = projectService;
    }

    @GetMapping
    public ResponseEntity<?> getMyProjects(
            Authentication authentication
    ) {
        List<ProjectResponse> projects =
                projectService.getInternProjects(
                        authentication.getName()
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
    public ResponseEntity<?> getMyProject(
            @PathVariable String id,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "data",
                        projectService.getInternProject(
                                id,
                                authentication.getName()
                        )
                )
        );
    }
}