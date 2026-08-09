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
@Document(collection = "projects")
public class Project {

    @Id
    private String id;

    private String name;

    private String description;

    private List<String> technologies;

    private LocalDate startDate;

    private LocalDate deadline;

    private ProjectStatus status;

    private List<String> assignedInternIds;

    private String createdBy;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}