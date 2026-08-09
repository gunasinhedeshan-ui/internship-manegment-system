package com.internship.management.service;

import com.internship.management.dto.AuthResponse;
import com.internship.management.dto.LoginRequest;
import com.internship.management.model.User;
import com.internship.management.repository.UserRepository;
import com.internship.management.security.CustomUserDetailsService;
import com.internship.management.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;

    private final AuthenticationManager authenticationManager;

    private final CustomUserDetailsService userDetailsService;

    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            AuthenticationManager authenticationManager,
            CustomUserDetailsService userDetailsService,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {

        String email = request.email()
                .toLowerCase()
                .trim();

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        email,
                        request.password()
                )
        );

        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User not found"
                        )
                );

        UserDetails userDetails =
                userDetailsService.loadUserByUsername(email);

        String token = jwtService.generateToken(
                userDetails,
                user.getRole()
        );

        return new AuthResponse(
                true,
                "Login successful",
                token,
                "Bearer",
                86400000,
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }
}