package com.internship.management.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "work_logs")
public class WorkLog {

    @Id
    private String id;

    private String internProfileId;

    private List<String> taskIds;

    private LocalDate workDate;

    private String completedWork;

    private String currentWork;

    private String challenges;

    private double hoursWorked;

    private String nextDayPlan;

    private String supervisorFeedback;

    private String reviewedBy;

    private LocalDateTime reviewedAt;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}