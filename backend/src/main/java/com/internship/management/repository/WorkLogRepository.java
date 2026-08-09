package com.internship.management.repository;

import com.internship.management.model.WorkLog;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface WorkLogRepository
        extends MongoRepository<WorkLog, String> {

    List<WorkLog>
    findByInternProfileIdOrderByWorkDateDesc(
            String internProfileId
    );

    Optional<WorkLog>
    findByInternProfileIdAndWorkDate(
            String internProfileId,
            LocalDate workDate
    );
}