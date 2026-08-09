package com.internship.management.controller;

import com.internship.management.dto.CreateInternRequest;
import com.internship.management.dto.InternResponse;
import com.internship.management.dto.InternStatusRequest;
import com.internship.management.dto.UpdateInternRequest;
import com.internship.management.service.InternService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/supervisor/interns")
public class InternController {

    private final InternService internService;

    public InternController(InternService internService) {
        this.internService = internService;
    }

    @PostMapping
    public ResponseEntity<?> createIntern(
            @Valid @RequestBody CreateInternRequest request
    ) {
        InternResponse intern =
                internService.createIntern(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        Map.of(
                                "success", true,
                                "message",
                                "Intern created successfully",
                                "data", intern
                        )
                );
    }

    @GetMapping
    public ResponseEntity<?> getInterns(
            @RequestParam(required = false)
            String search,

            @RequestParam(required = false)
            Boolean active
    ) {
        List<InternResponse> interns =
                internService.getInterns(search, active);

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "count", interns.size(),
                        "data", interns
                )
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getIntern(
            @PathVariable String id
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "data",
                        internService.getIntern(id)
                )
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateIntern(
            @PathVariable String id,
            @Valid @RequestBody UpdateInternRequest request
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message",
                        "Intern updated successfully",
                        "data",
                        internService.updateIntern(
                                id,
                                request
                        )
                )
        );
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> changeStatus(
            @PathVariable String id,
            @Valid @RequestBody InternStatusRequest request
    ) {
        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message",
                        request.active()
                                ? "Intern activated successfully"
                                : "Intern deactivated successfully",
                        "data",
                        internService.changeStatus(
                                id,
                                request.active()
                        )
                )
        );
    }
}