package com.internship.management.dto;

import com.internship.management.model.TaskStatus;

public record WorkLogTaskSummary(
        String id,
        String title,
        TaskStatus status
) {
}