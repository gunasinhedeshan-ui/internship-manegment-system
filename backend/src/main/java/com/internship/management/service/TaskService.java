package com.internship.management.service;

import com.internship.management.dto.AssignedInternSummary;
import com.internship.management.dto.TaskProgressRequest;
import com.internship.management.dto.TaskRequest;
import com.internship.management.dto.TaskResponse;
import com.internship.management.dto.TaskReviewRequest;
import com.internship.management.dto.TaskSubmissionRequest;
import com.internship.management.exception.ResourceNotFoundException;
import com.internship.management.model.*;
import com.internship.management.repository.InternProfileRepository;
import com.internship.management.repository.ProjectRepository;
import com.internship.management.repository.TaskRepository;
import com.internship.management.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final InternProfileRepository internProfileRepository;
    private final UserRepository userRepository;

    public TaskService(
            TaskRepository taskRepository,
            ProjectRepository projectRepository,
            InternProfileRepository internProfileRepository,
            UserRepository userRepository
    ) {
        this.taskRepository = taskRepository;
        this.projectRepository = projectRepository;
        this.internProfileRepository = internProfileRepository;
        this.userRepository = userRepository;
    }

    public TaskResponse createTask(
            TaskRequest request,
            String supervisorEmail
    ) {
        Project project = validateAssignment(
                request.projectId(),
                request.assignedInternId(),
                request.deadline()
        );

        if (project.getStatus() == ProjectStatus.COMPLETED) {
            throw new IllegalArgumentException(
                    "Cannot create tasks for a completed project"
            );
        }

        User supervisor = userRepository
                .findByEmailIgnoreCase(supervisorEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Supervisor account not found"
                        )
                );

        LocalDateTime now = LocalDateTime.now();

        Task task = Task.builder()
                .title(request.title().trim())
                .description(request.description().trim())
                .projectId(project.getId())
                .assignedInternId(
                        request.assignedInternId()
                )
                .priority(request.priority())
                .status(TaskStatus.TODO)
                .deadline(request.deadline())
                .progress(0)
                .createdBy(supervisor.getId())
                .createdAt(now)
                .updatedAt(now)
                .build();

        return toResponse(taskRepository.save(task));
    }

    public List<TaskResponse> getSupervisorTasks(
            String search,
            TaskStatus status,
            TaskPriority priority,
            String projectId,
            String assignedInternId
    ) {
        String value = search == null
                ? ""
                : search.trim().toLowerCase(Locale.ROOT);

        return taskRepository.findAll(
                        Sort.by(
                                Sort.Direction.DESC,
                                "createdAt"
                        )
                )
                .stream()
                .map(this::toResponse)
                .filter(task ->
                        status == null
                                || task.status() == status
                )
                .filter(task ->
                        priority == null
                                || task.priority() == priority
                )
                .filter(task ->
                        projectId == null
                                || projectId.isBlank()
                                || task.projectId()
                                .equals(projectId)
                )
                .filter(task ->
                        assignedInternId == null
                                || assignedInternId.isBlank()
                                || task.assignedIntern().id()
                                .equals(assignedInternId)
                )
                .filter(task ->
                        value.isBlank()
                                || matchesSearch(task, value)
                )
                .toList();
    }

    public TaskResponse getSupervisorTask(String id) {
        return toResponse(findTask(id));
    }

    public TaskResponse updateTask(
            String id,
            TaskRequest request
    ) {
        Task task = findTask(id);

        if (task.getStatus() == TaskStatus.SUBMITTED
                || task.getStatus() == TaskStatus.COMPLETED) {

            throw new IllegalArgumentException(
                    "Submitted or completed tasks cannot be edited"
            );
        }

        validateAssignment(
                request.projectId(),
                request.assignedInternId(),
                request.deadline()
        );

        task.setTitle(request.title().trim());
        task.setDescription(request.description().trim());
        task.setProjectId(request.projectId());
        task.setAssignedInternId(
                request.assignedInternId()
        );
        task.setPriority(request.priority());
        task.setDeadline(request.deadline());
        task.setUpdatedAt(LocalDateTime.now());

        return toResponse(taskRepository.save(task));
    }

    public List<TaskResponse> getInternTasks(
            String internEmail,
            TaskStatus status
    ) {
        InternProfile profile =
                findInternProfileByEmail(internEmail);

        return taskRepository
                .findAssignedToIntern(profile.getId())
                .stream()
                .filter(task ->
                        status == null
                                || task.getStatus() == status
                )
                .sorted((first, second) ->
                        second.getCreatedAt()
                                .compareTo(first.getCreatedAt())
                )
                .map(this::toResponse)
                .toList();
    }

    public TaskResponse getInternTask(
            String taskId,
            String internEmail
    ) {
        Task task = findInternTask(
                taskId,
                internEmail
        );

        return toResponse(task);
    }

    public TaskResponse updateProgress(
            String taskId,
            String internEmail,
            TaskProgressRequest request
    ) {
        Task task = findInternTask(
                taskId,
                internEmail
        );

        if (task.getStatus() == TaskStatus.SUBMITTED) {
            throw new IllegalArgumentException(
                    "Submitted task progress cannot be changed"
            );
        }

        if (task.getStatus() == TaskStatus.COMPLETED) {
            throw new IllegalArgumentException(
                    "Completed task progress cannot be changed"
            );
        }

        task.setProgress(request.progress());

        if (request.progress() > 0
                && (task.getStatus() == TaskStatus.TODO
                || task.getStatus()
                == TaskStatus.REVISION_REQUIRED)) {

            task.setStatus(TaskStatus.IN_PROGRESS);
        }

        task.setUpdatedAt(LocalDateTime.now());

        return toResponse(taskRepository.save(task));
    }

    public TaskResponse startOrResumeTask(
            String taskId,
            String internEmail,
            TaskStatus requestedStatus
    ) {
        Task task = findInternTask(
                taskId,
                internEmail
        );

        if (requestedStatus != TaskStatus.IN_PROGRESS) {
            throw new IllegalArgumentException(
                    "Intern can only change status to IN_PROGRESS"
            );
        }

        if (task.getStatus() != TaskStatus.TODO
                && task.getStatus()
                != TaskStatus.REVISION_REQUIRED) {

            throw new IllegalArgumentException(
                    "Only TODO or REVISION_REQUIRED tasks can be started"
            );
        }

        task.setStatus(TaskStatus.IN_PROGRESS);
        task.setUpdatedAt(LocalDateTime.now());

        return toResponse(taskRepository.save(task));
    }

    public TaskResponse submitTask(
            String taskId,
            String internEmail,
            TaskSubmissionRequest request
    ) {
        Task task = findInternTask(
                taskId,
                internEmail
        );

        if (task.getStatus() != TaskStatus.IN_PROGRESS
                && task.getStatus()
                != TaskStatus.REVISION_REQUIRED) {

            throw new IllegalArgumentException(
                    "Only active or revision tasks can be submitted"
            );
        }

        task.setSubmissionLink(
                request.submissionLink().trim()
        );
        task.setSubmissionNote(
                request.submissionNote().trim()
        );
        task.setProgress(100);
        task.setStatus(TaskStatus.SUBMITTED);
        task.setSubmittedAt(LocalDateTime.now());
        task.setCompletedAt(null);
        task.setUpdatedAt(LocalDateTime.now());

        return toResponse(taskRepository.save(task));
    }

    public TaskResponse reviewTask(
            String taskId,
            TaskReviewRequest request
    ) {
        Task task = findTask(taskId);

        if (task.getStatus() != TaskStatus.SUBMITTED) {
            throw new IllegalArgumentException(
                    "Only submitted tasks can be reviewed"
            );
        }

        if (request.status()
                != TaskStatus.REVISION_REQUIRED
                && request.status()
                != TaskStatus.COMPLETED) {

            throw new IllegalArgumentException(
                    "Review decision must be REVISION_REQUIRED or COMPLETED"
            );
        }

        task.setStatus(request.status());
        task.setSupervisorFeedback(
                request.feedback().trim()
        );

        if (request.status() == TaskStatus.COMPLETED) {
            task.setProgress(100);
            task.setCompletedAt(LocalDateTime.now());
        } else {
            task.setCompletedAt(null);
        }

        task.setUpdatedAt(LocalDateTime.now());

        return toResponse(taskRepository.save(task));
    }

    private Project validateAssignment(
            String projectId,
            String internProfileId,
            LocalDate taskDeadline
    ) {
        Project project = projectRepository
                .findById(projectId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Project not found"
                        )
                );

        InternProfile profile =
                internProfileRepository
                        .findById(internProfileId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Intern profile not found"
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
                    "Task cannot be assigned to an inactive intern"
            );
        }

        if (project.getAssignedInternIds() == null
                || !project.getAssignedInternIds()
                .contains(internProfileId)) {

            throw new IllegalArgumentException(
                    "Intern must first be assigned to the project"
            );
        }

        if (taskDeadline.isBefore(
                project.getStartDate()
        )) {
            throw new IllegalArgumentException(
                    "Task deadline cannot be before project start date"
            );
        }

        if (taskDeadline.isAfter(
                project.getDeadline()
        )) {
            throw new IllegalArgumentException(
                    "Task deadline cannot be after project deadline"
            );
        }

        return project;
    }

    private Task findTask(String taskId) {
        return taskRepository.findById(taskId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Task not found"
                        )
                );
    }

    private Task findInternTask(
            String taskId,
            String internEmail
    ) {
        InternProfile profile =
                findInternProfileByEmail(internEmail);

        Task task = findTask(taskId);

        if (!task.getAssignedInternId()
                .equals(profile.getId())) {

            throw new ResourceNotFoundException(
                    "Assigned task not found"
            );
        }

        return task;
    }

    private InternProfile findInternProfileByEmail(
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

    private TaskResponse toResponse(Task task) {
        Project project = projectRepository
                .findById(task.getProjectId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Associated project not found"
                        )
                );

        InternProfile profile =
                internProfileRepository
                        .findById(
                                task.getAssignedInternId()
                        )
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Assigned intern profile not found"
                                )
                        );

        User user = userRepository
                .findById(profile.getUserId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Assigned intern account not found"
                        )
                );

        boolean overdue =
                task.getDeadline().isBefore(LocalDate.now())
                        && task.getStatus()
                        != TaskStatus.COMPLETED;

        AssignedInternSummary assignedIntern =
                new AssignedInternSummary(
                        profile.getId(),
                        profile.getInternCode(),
                        user.getName(),
                        user.getEmail()
                );

        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                project.getId(),
                project.getName(),
                assignedIntern,
                task.getPriority(),
                task.getStatus(),
                task.getDeadline(),
                task.getProgress(),
                overdue,
                task.getSubmissionLink(),
                task.getSubmissionNote(),
                task.getSupervisorFeedback(),
                task.getSubmittedAt(),
                task.getCompletedAt(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }

    private boolean matchesSearch(
            TaskResponse task,
            String search
    ) {
        return contains(task.title(), search)
                || contains(task.description(), search)
                || contains(task.projectName(), search)
                || contains(
                        task.assignedIntern().name(),
                        search
                )
                || contains(
                        task.assignedIntern().internCode(),
                        search
                );
    }

    private boolean contains(
            String value,
            String search
    ) {
        return value != null
                && value.toLowerCase(Locale.ROOT)
                .contains(search);
    }
}