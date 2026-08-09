package com.internship.management.repository;

import com.internship.management.model.Project;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

public interface ProjectRepository
        extends MongoRepository<Project, String> {

    @Query("{ 'assignedInternIds': ?0 }")
    List<Project> findAssignedToIntern(
            String internProfileId
    );
}