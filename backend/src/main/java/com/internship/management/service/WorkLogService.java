package com.internship.management.service;

import com.internship.management.dto.*;
import com.internship.management.exception.ConflictException;
import com.internship.management.exception.ResourceNotFoundException;
import com.internship.management.model.InternProfile;
import com.internship.management.model.Task;
import com.internship.management.model.User;
import com.internship.management.model.WorkLog;
import com.internship.management.repository.InternProfileRepository;
import com.internship.management.repository.TaskRepository;
import com.internship.management.repository.UserRepository;
import com.internship.management.repository.WorkLogRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;

@Service
public class WorkLogService {

    private final WorkLogRepository workLogRepository;
    private final InternProfileRepository internProfileRepository;
    private final UserRepository userRepository;
    private final TaskRepository taskRepository;

    public WorkLogService(
            WorkLogRepository workLogRepository,
            InternProfileRepository internProfileRepository,
            UserRepository userRepository,
            TaskRepository taskRepository
    ) {
        this.workLogRepository = workLogRepository;
        this.internProfileRepository = internProfileRepository;
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
    }

    public WorkLogResponse createLog(
            WorkLogRequest request,
            String internEmail
    ) {
        InternProfile profile =
                findInternProfile(internEmail);

        validateWorkDate(request.workDate());

        if (workLogRepository
                .findByInternProfileIdAndWorkDate(
                        profile.getId(),
                        request.workDate()
                )
                .isPresent()) {

            throw new ConflictException(
                    "A work log already exists for this date"
            );
        }

        List<String> taskIds = validateTasks(
                request.taskIds(),
                profile.getId()
        );

        LocalDateTime now = LocalDateTime.now();

        WorkLog workLog = WorkLog.builder()
                .internProfileId(profile.getId())
                .taskIds(taskIds)
                .workDate(request.workDate())
                .completedWork(
                        request.completedWork().trim()
                )
                .currentWork(
                        request.currentWork().trim()
                )
                .challenges(request.challenges().trim())
                .hoursWorked(request.hoursWorked())
                .nextDayPlan(
                        request.nextDayPlan().trim()
                )
                .createdAt(now)
                .updatedAt(now)
                .build();

        return toResponse(
                workLogRepository.save(workLog)
        );
    }

    public List<WorkLogResponse> getMyLogs(
            String internEmail
    ) {
        InternProfile profile =
                findInternProfile(internEmail);

        return workLogRepository
                .findByInternProfileIdOrderByWorkDateDesc(
                        profile.getId()
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public WorkLogResponse getMyLog(
            String logId,
            String internEmail
    ) {
        InternProfile profile =
                findInternProfile(internEmail);

        WorkLog log = findLog(logId);

        if (!log.getInternProfileId()
                .equals(profile.getId())) {

            throw new ResourceNotFoundException(
                    "Work log not found"
            );
        }

        return toResponse(log);
    }

    public WorkLogResponse updateLog(
            String logId,
            WorkLogRequest request,
            String internEmail
    ) {
        InternProfile profile =
                findInternProfile(internEmail);

        WorkLog log = findLog(logId);

        if (!log.getInternProfileId()
                .equals(profile.getId())) {

            throw new ResourceNotFoundException(
                    "Work log not found"
            );
        }

        if (log.getReviewedAt() != null) {
            throw new IllegalArgumentException(
                    "Reviewed work logs cannot be edited"
            );
        }

        validateWorkDate(request.workDate());

        workLogRepository
                .findByInternProfileIdAndWorkDate(
                        profile.getId(),
                        request.workDate()
                )
                .filter(existing ->
                        !existing.getId().equals(log.getId())
                )
                .ifPresent(existing -> {
                    throw new ConflictException(
                            "A work log already exists for this date"
                    );
                });

        log.setTaskIds(
                validateTasks(
                        request.taskIds(),
                        profile.getId()
                )
        );

        log.setWorkDate(request.workDate());
        log.setCompletedWork(
                request.completedWork().trim()
        );
        log.setCurrentWork(
                request.currentWork().trim()
        );
        log.setChallenges(
                request.challenges().trim()
        );
        log.setHoursWorked(request.hoursWorked());
        log.setNextDayPlan(
                request.nextDayPlan().trim()
        );
        log.setUpdatedAt(LocalDateTime.now());

        return toResponse(workLogRepository.save(log));
    }

    public List<WorkLogResponse> getSupervisorLogs(
            String internProfileId,
            LocalDate from,
            LocalDate to
    ) {
        if (from != null
                && to != null
                && to.isBefore(from)) {

            throw new IllegalArgumentException(
                    "End date cannot be before start date"
            );
        }

        return workLogRepository.findAll(
                        Sort.by(
                                Sort.Direction.DESC,
                                "workDate"
                        )
                )
                .stream()
                .filter(log ->
                        internProfileId == null
                                || internProfileId.isBlank()
                                || log.getInternProfileId()
                                .equals(internProfileId)
                )
                .filter(log ->
                        from == null
                                || !log.getWorkDate()
                                .isBefore(from)
                )
                .filter(log ->
                        to == null
                                || !log.getWorkDate()
                                .isAfter(to)
                )
                .map(this::toResponse)
                .toList();
    }

    public WorkLogResponse getSupervisorLog(
            String logId
    ) {
        return toResponse(findLog(logId));
    }

    public WorkLogResponse addFeedback(
            String logId,
            WorkLogFeedbackRequest request,
            String supervisorEmail
    ) {
        WorkLog log = findLog(logId);

        User supervisor = userRepository
                .findByEmailIgnoreCase(supervisorEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Supervisor account not found"
                        )
                );

        log.setSupervisorFeedback(
                request.feedback().trim()
        );
        log.setReviewedBy(supervisor.getId());
        log.setReviewedAt(LocalDateTime.now());
        log.setUpdatedAt(LocalDateTime.now());

        return toResponse(workLogRepository.save(log));
    }

    private List<String> validateTasks(
            List<String> taskIds,
            String internProfileId
    ) {
        List<String> uniqueIds =
                new ArrayList<>(
                        new LinkedHashSet<>(taskIds)
                );

        for (String taskId : uniqueIds) {
            Task task = taskRepository
                    .findById(taskId)
                    .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Task not found: " + taskId
                            )
                    );

            if (!task.getAssignedInternId()
                    .equals(internProfileId)) {

                throw new IllegalArgumentException(
                        "Work log contains a task not assigned to this intern"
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

    private WorkLog findLog(String logId) {
        return workLogRepository
                .findById(logId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Work log not found"
                        )
                );
    }

    private void validateWorkDate(LocalDate date) {
        if (date.isAfter(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "Work log date cannot be in the future"
            );
        }
    }

    private WorkLogResponse toResponse(WorkLog log) {
        InternProfile profile =
                internProfileRepository
                        .findById(log.getInternProfileId())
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

        AssignedInternSummary intern =
                new AssignedInternSummary(
                        profile.getId(),
                        profile.getInternCode(),
                        user.getName(),
                        user.getEmail()
                );

        List<WorkLogTaskSummary> taskSummaries =
                new ArrayList<>();

        for (String taskId : log.getTaskIds()) {
            taskRepository.findById(taskId)
                    .ifPresent(task ->
                            taskSummaries.add(
                                    new WorkLogTaskSummary(
                                            task.getId(),
                                            task.getTitle(),
                                            task.getStatus()
                                    )
                            )
                    );
        }

        String reviewerName = null;

        if (log.getReviewedBy() != null) {
            reviewerName = userRepository
                    .findById(log.getReviewedBy())
                    .map(User::getName)
                    .orElse(null);
        }

        return new WorkLogResponse(
                log.getId(),
                intern,
                taskSummaries,
                log.getWorkDate(),
                log.getCompletedWork(),
                log.getCurrentWork(),
                log.getChallenges(),
                log.getHoursWorked(),
                log.getNextDayPlan(),
                log.getSupervisorFeedback(),
                reviewerName,
                log.getReviewedAt(),
                log.getCreatedAt(),
                log.getUpdatedAt()
        );
    }
}