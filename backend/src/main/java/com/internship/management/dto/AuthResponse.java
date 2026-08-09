package com.internship.management.dto;

import com.internship.management.model.Role;

public record AuthResponse(
        boolean success,
        String message,
        String token,
        String tokenType,
        long expiresIn,
        String id,
        String name,
        String email,
        Role role
) {
}