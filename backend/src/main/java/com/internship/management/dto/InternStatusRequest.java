package com.internship.management.dto;

import jakarta.validation.constraints.NotNull;

public record InternStatusRequest(

        @NotNull(message = "Active status is required")
        Boolean active
) {
}