package com.internship.management.service;

import com.internship.management.dto.CreateInternRequest;
import com.internship.management.dto.InternResponse;
import com.internship.management.dto.UpdateInternRequest;
import com.internship.management.exception.ConflictException;
import com.internship.management.exception.ResourceNotFoundException;
import com.internship.management.model.InternProfile;
import com.internship.management.model.Role;
import com.internship.management.model.User;
import com.internship.management.repository.InternProfileRepository;
import com.internship.management.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class InternService {

    private final UserRepository userRepository;

    private final InternProfileRepository internProfileRepository;

    private final PasswordEncoder passwordEncoder;

    public InternService(
            UserRepository userRepository,
            InternProfileRepository internProfileRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.internProfileRepository =
                internProfileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public InternResponse createIntern(
            CreateInternRequest request
    ) {
        validateDates(
                request.startDate(),
                request.endDate()
        );

        String email = normalize(request.email());
        String internCode =
                request.internCode().trim().toUpperCase();

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException(
                    "An account already exists with this email"
            );
        }

        if (internProfileRepository
                .existsByInternCodeIgnoreCase(internCode)) {

            throw new ConflictException(
                    "An intern already exists with this intern code"
            );
        }

        LocalDateTime now = LocalDateTime.now();

        User user = User.builder()
                .name(request.name().trim())
                .email(email)
                .password(
                        passwordEncoder.encode(
                                request.password()
                        )
                )
                .role(Role.INTERN)
                .active(true)
                .createdAt(now)
                .updatedAt(now)
                .build();

        User savedUser = userRepository.save(user);

        try {
            InternProfile profile =
                    InternProfile.builder()
                            .userId(savedUser.getId())
                            .internCode(internCode)
                            .phone(request.phone().trim())
                            .department(
                                    request.department().trim()
                            )
                            .skills(request.skills())
                            .startDate(request.startDate())
                            .endDate(request.endDate())
                            .createdAt(now)
                            .updatedAt(now)
                            .build();

            InternProfile savedProfile =
                    internProfileRepository.save(profile);

            return toResponse(
                    savedProfile,
                    savedUser
            );

        } catch (RuntimeException exception) {
            userRepository.deleteById(savedUser.getId());
            throw exception;
        }
    }

    public List<InternResponse> getInterns(
            String search,
            Boolean active
    ) {
        List<InternProfile> profiles =
                internProfileRepository.findAll(
                        Sort.by(
                                Sort.Direction.DESC,
                                "createdAt"
                        )
                );

        List<InternResponse> responses =
                new ArrayList<>();

        for (InternProfile profile : profiles) {
            userRepository.findById(profile.getUserId())
                    .ifPresent(user ->
                            responses.add(
                                    toResponse(profile, user)
                            )
                    );
        }

        String searchValue = search == null
                ? ""
                : search.trim().toLowerCase(Locale.ROOT);

        return responses.stream()
                .filter(response ->
                        active == null
                                || response.active() == active
                )
                .filter(response ->
                        searchValue.isBlank()
                                || matchesSearch(
                                        response,
                                        searchValue
                                )
                )
                .toList();
    }

    public InternResponse getIntern(String profileId) {
        InternProfile profile = findProfile(profileId);
        User user = findUser(profile.getUserId());

        return toResponse(profile, user);
    }

    public InternResponse updateIntern(
            String profileId,
            UpdateInternRequest request
    ) {
        validateDates(
                request.startDate(),
                request.endDate()
        );

        InternProfile profile = findProfile(profileId);
        User user = findUser(profile.getUserId());

        String email = normalize(request.email());
        String internCode =
                request.internCode().trim().toUpperCase();

        userRepository.findByEmailIgnoreCase(email)
                .filter(existing ->
                        !existing.getId().equals(user.getId())
                )
                .ifPresent(existing -> {
                    throw new ConflictException(
                            "Another account already uses this email"
                    );
                });

        internProfileRepository
                .findByInternCodeIgnoreCase(internCode)
                .filter(existing ->
                        !existing.getId()
                                .equals(profile.getId())
                )
                .ifPresent(existing -> {
                    throw new ConflictException(
                            "Another intern already uses this intern code"
                    );
                });

        LocalDateTime now = LocalDateTime.now();

        user.setName(request.name().trim());
        user.setEmail(email);
        user.setUpdatedAt(now);

        profile.setInternCode(internCode);
        profile.setPhone(request.phone().trim());
        profile.setDepartment(
                request.department().trim()
        );
        profile.setSkills(request.skills());
        profile.setStartDate(request.startDate());
        profile.setEndDate(request.endDate());
        profile.setUpdatedAt(now);

        User savedUser = userRepository.save(user);

        InternProfile savedProfile =
                internProfileRepository.save(profile);

        return toResponse(savedProfile, savedUser);
    }

    public InternResponse changeStatus(
            String profileId,
            boolean active
    ) {
        InternProfile profile = findProfile(profileId);
        User user = findUser(profile.getUserId());

        user.setActive(active);
        user.setUpdatedAt(LocalDateTime.now());

        User savedUser = userRepository.save(user);

        return toResponse(profile, savedUser);
    }

    private InternProfile findProfile(String profileId) {
        return internProfileRepository
                .findById(profileId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Intern profile not found"
                        )
                );
    }

    private User findUser(String userId) {
        return userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Intern account not found"
                        )
                );
    }

    private InternResponse toResponse(
            InternProfile profile,
            User user
    ) {
        return new InternResponse(
                profile.getId(),
                user.getId(),
                profile.getInternCode(),
                user.getName(),
                user.getEmail(),
                profile.getPhone(),
                profile.getDepartment(),
                profile.getSkills(),
                profile.getStartDate(),
                profile.getEndDate(),
                user.isActive(),
                profile.getCreatedAt(),
                profile.getUpdatedAt()
        );
    }

    private boolean matchesSearch(
            InternResponse response,
            String search
    ) {
        boolean skillMatches =
                response.skills() != null
                        && response.skills()
                        .stream()
                        .anyMatch(skill ->
                                contains(skill, search)
                        );

        return contains(response.name(), search)
                || contains(response.email(), search)
                || contains(response.internCode(), search)
                || contains(response.department(), search)
                || skillMatches;
    }

    private boolean contains(
            String value,
            String search
    ) {
        return value != null
                && value.toLowerCase(Locale.ROOT)
                .contains(search);
    }

    private String normalize(String value) {
        return value.trim()
                .toLowerCase(Locale.ROOT);
    }

    private void validateDates(
            java.time.LocalDate startDate,
            java.time.LocalDate endDate
    ) {
        if (endDate.isBefore(startDate)) {
            throw new IllegalArgumentException(
                    "End date cannot be before start date"
            );
        }
    }
}