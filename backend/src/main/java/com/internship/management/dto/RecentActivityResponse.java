package com.internship.management.dto;

import java.time.LocalDateTime;

public record RecentActivityResponse(
        String type,
        String action,
        String message,
        String targetId,
        LocalDateTime timestamp
) {
}