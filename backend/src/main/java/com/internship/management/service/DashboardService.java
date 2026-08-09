package com.internship.management.service;

import com.internship.management.dto.*;
import com.internship.management.exception.ResourceNotFoundException;
import com.internship.management.model.*;
import com.internship.management.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final InternProfileRepository internProfileRepository;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final WorkLogRepository workLogRepository;

    public DashboardService(
            UserRepository userRepository,
            InternProfileRepository internProfileRepository,
            ProjectRepository projectRepository,
            TaskRepository taskRepository,
            WorkLogRepository workLogRepository
    ) {
        this.userRepository = userRepository;
        this.internProfileRepository =
                internProfileRepository;
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.workLogRepository = workLogRepository;
    }

    public SupervisorDashboardResponse
    getSupervisorDashboard() {

        List<User> users = userRepository.findAll();
        List<Project> projects =
                projectRepository.findAll();
        List<Task> tasks = taskRepository.findAll();
        List<WorkLog> workLogs =
                workLogRepository.findAll();

        long activeInterns = users.stream()
                .filter(user ->
                        user.getRole() == Role.INTERN
                                && user.isActive()
                )
                .count();

        long inactiveInterns = users.stream()
                .filter(user ->
                        user.getRole() == Role.INTERN
                                && !user.isActive()
                )
                .count();

        long activeProjects = projects.stream()
                .filter(project ->
                        project.getStatus()
                                == ProjectStatus.ACTIVE
                )
                .count();

        long pendingTasks = tasks.stream()
                .filter(task ->
                        task.getStatus()
                                != TaskStatus.COMPLETED
                )
                .count();

        long completedTasks = tasks.stream()
                .filter(task ->
                        task.getStatus()
                                == TaskStatus.COMPLETED
                )
                .count();

        long overdueTasks = tasks.stream()
                .filter(this::isOverdue)
                .count();

        long submittedTasks = tasks.stream()
                .filter(task ->
                        task.getStatus()
                                == TaskStatus.SUBMITTED
                )
                .count();

        long revisionRequiredTasks = tasks.stream()
                .filter(task ->
                        task.getStatus()
                                == TaskStatus.REVISION_REQUIRED
                )
                .count();

        long unreviewedWorkLogs = workLogs.stream()
                .filter(log -> log.getReviewedAt() == null)
                .count();

        return new SupervisorDashboardResponse(
                activeInterns,
                inactiveInterns,
                projects.size(),
                activeProjects,
                pendingTasks,
                completedTasks,
                overdueTasks,
                submittedTasks,
                revisionRequiredTasks,
                unreviewedWorkLogs,
                getRecentActivities(10)
        );
    }

    public InternDashboardResponse getInternDashboard(
            String internEmail
    ) {
        User user = userRepository
                .findByEmailIgnoreCase(internEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Intern account not found"
                        )
                );

        InternProfile profile =
                internProfileRepository
                        .findByUserId(user.getId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Intern profile not found"
                                )
                        );

        List<Project> projects =
                projectRepository.findAssignedToIntern(
                        profile.getId()
                );

        List<Task> tasks =
                taskRepository.findAssignedToIntern(
                        profile.getId()
                );

        List<WorkLog> workLogs =
                workLogRepository
                        .findByInternProfileIdOrderByWorkDateDesc(
                                profile.getId()
                        );

        long todoTasks =
                countStatus(tasks, TaskStatus.TODO);

        long inProgressTasks =
                countStatus(
                        tasks,
                        TaskStatus.IN_PROGRESS
                );

        long submittedTasks =
                countStatus(
                        tasks,
                        TaskStatus.SUBMITTED
                );

        long revisionTasks =
                countStatus(
                        tasks,
                        TaskStatus.REVISION_REQUIRED
                );

        long completedTasks =
                countStatus(
                        tasks,
                        TaskStatus.COMPLETED
                );

        long overdueTasks = tasks.stream()
                .filter(this::isOverdue)
                .count();

        AssignedInternSummary intern =
                new AssignedInternSummary(
                        profile.getId(),
                        profile.getInternCode(),
                        user.getName(),
                        user.getEmail()
                );

        return new InternDashboardResponse(
                intern,
                projects.size(),
                tasks.size(),
                todoTasks,
                inProgressTasks,
                submittedTasks,
                revisionTasks,
                completedTasks,
                overdueTasks,
                workLogs.size()
        );
    }

    public List<RecentActivityResponse>
    getRecentActivities(int requestedLimit) {

        int limit = Math.min(
                Math.max(requestedLimit, 1),
                50
        );

        List<RecentActivityResponse> activities =
                new ArrayList<>();

        addInternActivities(activities);
        addProjectActivities(activities);
        addTaskActivities(activities);
        addWorkLogActivities(activities);

        return activities.stream()
                .filter(activity ->
                        activity.timestamp() != null
                )
                .sorted(
                        Comparator.comparing(
                                RecentActivityResponse::timestamp
                        ).reversed()
                )
                .limit(limit)
                .toList();
    }

    private void addInternActivities(
            List<RecentActivityResponse> activities
    ) {
        for (InternProfile profile
                : internProfileRepository.findAll()) {

            String name = userRepository
                    .findById(profile.getUserId())
                    .map(User::getName)
                    .orElse(profile.getInternCode());

            activities.add(
                    new RecentActivityResponse(
                            "INTERN",
                            "CREATED",
                            "Intern profile created: " + name,
                            profile.getId(),
                            profile.getCreatedAt()
                    )
            );
        }
    }

    private void addProjectActivities(
            List<RecentActivityResponse> activities
    ) {
        for (Project project
                : projectRepository.findAll()) {

            activities.add(
                    new RecentActivityResponse(
                            "PROJECT",
                            project.getStatus().name(),
                            "Project "
                                    + project.getStatus().name()
                                    + ": "
                                    + project.getName(),
                            project.getId(),
                            latestTime(
                                    project.getCreatedAt(),
                                    project.getUpdatedAt()
                            )
                    )
            );
        }
    }

    private void addTaskActivities(
            List<RecentActivityResponse> activities
    ) {
        for (Task task : taskRepository.findAll()) {

            activities.add(
                    new RecentActivityResponse(
                            "TASK",
                            task.getStatus().name(),
                            "Task "
                                    + task.getStatus().name()
                                    + ": "
                                    + task.getTitle(),
                            task.getId(),
                            latestTime(
                                    task.getCreatedAt(),
                                    task.getUpdatedAt()
                            )
                    )
            );
        }
    }

    private void addWorkLogActivities(
            List<RecentActivityResponse> activities
    ) {
        for (WorkLog log
                : workLogRepository.findAll()) {

            String internName =
                    internProfileRepository
                            .findById(
                                    log.getInternProfileId()
                            )
                            .flatMap(profile ->
                                    userRepository.findById(
                                            profile.getUserId()
                                    )
                            )
                            .map(User::getName)
                            .orElse("Intern");

            boolean reviewed =
                    log.getReviewedAt() != null;

            activities.add(
                    new RecentActivityResponse(
                            "WORK_LOG",
                            reviewed
                                    ? "REVIEWED"
                                    : "SUBMITTED",
                            reviewed
                                    ? "Work log reviewed for "
                                    + internName
                                    : "Work log submitted by "
                                    + internName,
                            log.getId(),
                            reviewed
                                    ? log.getReviewedAt()
                                    : log.getCreatedAt()
                    )
            );
        }
    }

    private long countStatus(
            List<Task> tasks,
            TaskStatus status
    ) {
        return tasks.stream()
                .filter(task ->
                        task.getStatus() == status
                )
                .count();
    }

    private boolean isOverdue(Task task) {
        return task.getDeadline()
                .isBefore(LocalDate.now())
                && task.getStatus()
                != TaskStatus.COMPLETED;
    }

    private LocalDateTime latestTime(
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {
        if (updatedAt == null) {
            return createdAt;
        }

        if (createdAt == null) {
            return updatedAt;
        }

        return updatedAt.isAfter(createdAt)
                ? updatedAt
                : createdAt;
    }
}