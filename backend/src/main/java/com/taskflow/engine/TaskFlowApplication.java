package com.taskflow.engine;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * TaskFlow Engine — Intelligent Job Processing Platform.
 * Demonstrates async producer-consumer processing, job lifecycle tracking,
 * retry/fault-tolerance and cron-based scheduling on Spring Boot + PostgreSQL.
 */
@SpringBootApplication
@EnableScheduling
@EnableAsync
public class TaskFlowApplication {
    public static void main(String[] args) {
        SpringApplication.run(TaskFlowApplication.class, args);
    }
}
