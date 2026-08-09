package com.internship.management.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record InternResponse(
        String id,
        String userId,
        String internCode,
        String name,
        String email,
        String phone,
        String department,
        List<String> skills,
        LocalDate startDate,
        LocalDate endDate,
        boolean active,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}