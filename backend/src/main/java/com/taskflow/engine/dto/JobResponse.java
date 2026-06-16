package com.taskflow.engine.dto;

import com.taskflow.engine.domain.*;
import java.time.Instant;
import java.util.List;

/** Read model returned to clients. */
public record JobResponse(
        Long id, String name, JobType type, String description, Priority priority,
        JobStatus status, Instant createdAt, Instant startedAt, Instant finishedAt,
        Long durationMs, int retryCount, int maxRetries, String failureReason,
        List<ExecutionDto> statusHistory, List<RetryDto> retryHistory
) {
    public record ExecutionDto(JobStatus status, Instant at, String note) {}
    public record RetryDto(int attempt, Instant at, String reason) {}

    public static JobResponse from(Job j) {
        return new JobResponse(
                j.getId(), j.getName(), j.getType(), j.getDescription(), j.getPriority(),
                j.getStatus(), j.getCreatedAt(), j.getStartedAt(), j.getFinishedAt(),
                j.getDurationMs(), j.getRetryCount(), j.getMaxRetries(), j.getFailureReason(),
                j.getExecutions().stream().map(e -> new ExecutionDto(e.getStatus(), e.getOccurredAt(), e.getNote())).toList(),
                j.getRetryHistory().stream().map(r -> new RetryDto(r.getAttempt(), r.getOccurredAt(), r.getReason())).toList()
        );
    }
}
