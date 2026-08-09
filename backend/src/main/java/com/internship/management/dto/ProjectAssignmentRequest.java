package com.internship.management.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotBlank;

import java.util.List;

public record ProjectAssignmentRequest(

        @NotEmpty(message = "Assign at least one intern")
        List<@NotBlank String> assignedInternIds
) {
}