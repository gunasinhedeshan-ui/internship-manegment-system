package com.internship.management.service;

import com.internship.management.dto.AssignedInternSummary;
import com.internship.management.dto.ProjectRequest;
import com.internship.management.dto.ProjectResponse;
import com.internship.management.exception.ResourceNotFoundException;
import com.internship.management.model.InternProfile;
import com.internship.management.model.Project;
import com.internship.management.model.ProjectStatus;
import com.internship.management.model.User;
import com.internship.management.repository.InternProfileRepository;
import com.internship.management.repository.ProjectRepository;
import com.internship.management.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final InternProfileRepository internProfileRepository;
    private final UserRepository userRepository;

    public ProjectService(
            ProjectRepository projectRepository,
            InternProfileRepository internProfileRepository,
            UserRepository userRepository
    ) {
        this.projectRepository = projectRepository;
        this.internProfileRepository = internProfileRepository;
        this.userRepository = userRepository;
    }

    public ProjectResponse createProject(
            ProjectRequest request,
            String supervisorEmail
    ) {
        validateDates(
                request.startDate(),
                request.deadline()
        );

        User supervisor = userRepository
                .findByEmailIgnoreCase(supervisorEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Supervisor account not found"
                        )
                );

        List<String> assignedIds =
                validateAssignedInterns(
                        request.assignedInternIds()
                );

        LocalDateTime now = LocalDateTime.now();

        Project project = Project.builder()
                .name(request.name().trim())
                .description(request.description().trim())
                .technologies(request.technologies())
                .startDate(request.startDate())
                .deadline(request.deadline())
                .status(request.status())
                .assignedInternIds(assignedIds)
                .createdBy(supervisor.getId())
                .createdAt(now)
                .updatedAt(now)
                .build();

        return toResponse(
                projectRepository.save(project)
        );
    }

    public List<ProjectResponse> getProjects(
            String search,
            ProjectStatus status
    ) {
        String value = search == null
                ? ""
                : search.trim().toLowerCase(Locale.ROOT);

        return projectRepository.findAll(
                        Sort.by(
                                Sort.Direction.DESC,
                                "createdAt"
                        )
                )
                .stream()
                .filter(project ->
                        status == null
                                || project.getStatus() == status
                )
                .filter(project ->
                        value.isBlank()
                                || matchesSearch(project, value)
                )
                .map(this::toResponse)
                .toList();
    }

    public ProjectResponse getProject(String id) {
        return toResponse(findProject(id));
    }

    public ProjectResponse updateProject(
            String id,
            ProjectRequest request
    ) {
        validateDates(
                request.startDate(),
                request.deadline()
        );

        Project project = findProject(id);

        List<String> assignedIds =
                validateAssignedInterns(
                        request.assignedInternIds()
                );

        project.setName(request.name().trim());
        project.setDescription(
                request.description().trim()
        );
        project.setTechnologies(
                request.technologies()
        );
        project.setStartDate(request.startDate());
        project.setDeadline(request.deadline());
        project.setStatus(request.status());
        project.setAssignedInternIds(assignedIds);
        project.setUpdatedAt(LocalDateTime.now());

        return toResponse(
                projectRepository.save(project)
        );
    }

    public ProjectResponse updateAssignments(
            String id,
            List<String> assignedInternIds
    ) {
        Project project = findProject(id);

        project.setAssignedInternIds(
                validateAssignedInterns(
                        assignedInternIds
                )
        );

        project.setUpdatedAt(LocalDateTime.now());

        return toResponse(
                projectRepository.save(project)
        );
    }

    public List<ProjectResponse> getInternProjects(
            String internEmail
    ) {
        InternProfile profile =
                findInternProfile(internEmail);

        return projectRepository
                .findAssignedToIntern(profile.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ProjectResponse getInternProject(
            String projectId,
            String internEmail
    ) {
        InternProfile profile =
                findInternProfile(internEmail);

        Project project = findProject(projectId);

        if (project.getAssignedInternIds() == null
                || !project.getAssignedInternIds()
                .contains(profile.getId())) {

            throw new ResourceNotFoundException(
                    "Assigned project not found"
            );
        }

        return toResponse(project);
    }

    private List<String> validateAssignedInterns(
            List<String> internIds
    ) {
        List<String> uniqueIds =
                new ArrayList<>(
                        new LinkedHashSet<>(internIds)
                );

        for (String internId : uniqueIds) {

            InternProfile profile =
                    internProfileRepository
                            .findById(internId)
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Intern profile not found: "
                                                    + internId
                                    )
                            );

            User user = userRepository
                    .findById(profile.getUserId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Intern account not found"
                            )
                    );

            if (!user.isActive()) {
                throw new IllegalArgumentException(
                        "Cannot assign an inactive intern: "
                                + profile.getInternCode()
                );
            }
        }

        return uniqueIds;
    }

    private InternProfile findInternProfile(
            String email
    ) {
        User user = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Intern account not found"
                        )
                );

        return internProfileRepository
                .findByUserId(user.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Intern profile not found"
                        )
                );
    }

    private Project findProject(String id) {
        return projectRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Project not found"
                        )
                );
    }

    private ProjectResponse toResponse(Project project) {

        List<AssignedInternSummary> assignedInterns =
                new ArrayList<>();

        if (project.getAssignedInternIds() != null) {
            for (String internId
                    : project.getAssignedInternIds()) {

                internProfileRepository
                        .findById(internId)
                        .ifPresent(profile ->
                                userRepository
                                        .findById(
                                                profile.getUserId()
                                        )
                                        .ifPresent(user ->
                                                assignedInterns.add(
                                                        new AssignedInternSummary(
                                                                profile.getId(),
                                                                profile.getInternCode(),
                                                                user.getName(),
                                                                user.getEmail()
                                                        )
                                                )
                                        )
                        );
            }
        }

        return new ProjectResponse(
                project.getId(),
                project.getName(),
                project.getDescription(),
                project.getTechnologies(),
                project.getStartDate(),
                project.getDeadline(),
                project.getStatus(),
                assignedInterns,
                project.getCreatedBy(),
                project.getCreatedAt(),
                project.getUpdatedAt()
        );
    }

    private boolean matchesSearch(
            Project project,
            String search
    ) {
        boolean technologyMatches =
                project.getTechnologies() != null
                        && project.getTechnologies()
                        .stream()
                        .anyMatch(technology ->
                                contains(technology, search)
                        );

        return contains(project.getName(), search)
                || contains(
                        project.getDescription(),
                        search
                )
                || technologyMatches;
    }

    private boolean contains(
            String value,
            String search
    ) {
        return value != null
                && value.toLowerCase(Locale.ROOT)
                .contains(search);
    }

    private void validateDates(
            java.time.LocalDate startDate,
            java.time.LocalDate deadline
    ) {
        if (deadline.isBefore(startDate)) {
            throw new IllegalArgumentException(
                    "Deadline cannot be before start date"
            );
        }
    }
}