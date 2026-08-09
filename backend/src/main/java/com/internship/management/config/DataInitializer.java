package com.internship.management.config;

import com.internship.management.model.Role;
import com.internship.management.model.User;
import com.internship.management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.Index;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import com.internship.management.model.InternProfile;
import com.internship.management.model.Task;
import com.internship.management.model.WorkLog;
import org.bson.Document;
import org.springframework.data.mongodb.core.index.CompoundIndexDefinition;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final MongoTemplate mongoTemplate;

    @Value("${app.admin.name}")
    private String adminName;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    public DataInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            MongoTemplate mongoTemplate
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.mongoTemplate = mongoTemplate;
    }

    @Override
    public void run(String... args) {

        mongoTemplate.indexOps(User.class)
                .ensureIndex(
                        new Index()
                                .on("email", Sort.Direction.ASC)
                                .unique()
                );
                mongoTemplate.indexOps(InternProfile.class)
        .ensureIndex(
                new Index()
                        .on("internCode", Sort.Direction.ASC)
                        .unique()
        );

mongoTemplate.indexOps(InternProfile.class)
        .ensureIndex(
                new Index()
                        .on("userId", Sort.Direction.ASC)
                        .unique()
        );
        mongoTemplate.indexOps(Task.class)
        .ensureIndex(
                new Index()
                        .on(
                                "projectId",
                                Sort.Direction.ASC
                        )
        );

mongoTemplate.indexOps(Task.class)
        .ensureIndex(
                new Index()
                        .on(
                                "assignedInternId",
                                Sort.Direction.ASC
                        )
        );

mongoTemplate.indexOps(Task.class)
        .ensureIndex(
                new Index()
                        .on(
                                "status",
                                Sort.Direction.ASC
                        )
        );
        mongoTemplate.indexOps(WorkLog.class)
        .ensureIndex(
                new CompoundIndexDefinition(
                        new Document(
                                "internProfileId",
                                1
                        ).append("workDate", 1)
                ).unique()
        );

        String email = adminEmail.toLowerCase().trim();

        if (!userRepository.existsByEmailIgnoreCase(email)) {

            User supervisor = User.builder()
                    .name(adminName.trim())
                    .email(email)
                    .password(passwordEncoder.encode(adminPassword))
                    .role(Role.SUPERVISOR)
                    .active(true)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();

            userRepository.save(supervisor);

            System.out.println(
                    "Supervisor account created: " + email
            );
        } else {
            System.out.println(
                    "Supervisor account already exists: " + email
            );
        }
    }
}