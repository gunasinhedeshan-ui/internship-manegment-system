package com.internship.management.repository;

import com.internship.management.model.Task;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

public interface TaskRepository
        extends MongoRepository<Task, String> {

    List<Task> findByProjectId(String projectId);

    @Query("{ 'assignedInternId': ?0 }")
    List<Task> findAssignedToIntern(
            String internProfileId
    );
}