package com.taskflow.engine.dto;

import com.taskflow.engine.domain.JobType;
import com.taskflow.engine.domain.Priority;
import jakarta.validation.constraints.*;

/** Request payload for submitting a new job. */
public record CreateJobRequest(
        @NotBlank @Size(min = 3, max = 100) String name,
        @NotNull JobType type,
        @Size(max = 500) String description,
        @NotNull Priority priority
) {}
