package com.internship.management.dto;

import jakarta.validation.constraints.NotBlank;

public record TaskSubmissionRequest(

        @NotBlank(message = "Submission link is required")
        String submissionLink,

        @NotBlank(message = "Submission note is required")
        String submissionNote
) {
}