package com.internship.management.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "tasks")
public class Task {

    @Id
    private String id;

    private String title;

    private String description;

    private String projectId;

    private String assignedInternId;

    private TaskPriority priority;

    private TaskStatus status;

    private LocalDate deadline;

    private int progress;

    private String submissionLink;

    private String submissionNote;

    private String supervisorFeedback;

    private String createdBy;

    private LocalDateTime submittedAt;

    private LocalDateTime completedAt;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}