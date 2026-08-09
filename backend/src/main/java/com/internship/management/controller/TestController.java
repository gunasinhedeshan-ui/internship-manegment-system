package com.internship.management.controller;

import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/test")
public class TestController {

    private final MongoTemplate mongoTemplate;

    public TestController(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @GetMapping
    public Map<String, Object> testBackend() {
        return Map.of(
                "success", true,
                "message", "Backend is running"
        );
    }

    @GetMapping("/database")
    public Map<String, Object> testDatabase() {

        Document result = mongoTemplate
                .getDb()
                .runCommand(new Document("ping", 1));

        return Map.of(
                "success", result.getDouble("ok") == 1.0,
                "message", "MongoDB is connected",
                "database", mongoTemplate.getDb().getName()
        );
    }
}