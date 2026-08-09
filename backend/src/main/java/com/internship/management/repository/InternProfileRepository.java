package com.internship.management.repository;

import com.internship.management.model.InternProfile;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface InternProfileRepository
        extends MongoRepository<InternProfile, String> {

    Optional<InternProfile> findByUserId(String userId);

    Optional<InternProfile> findByInternCodeIgnoreCase(
            String internCode
    );

    boolean existsByInternCodeIgnoreCase(String internCode);
}