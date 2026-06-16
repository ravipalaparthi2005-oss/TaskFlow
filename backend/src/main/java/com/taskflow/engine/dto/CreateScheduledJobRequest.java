package com.taskflow.engine.dto;

import com.taskflow.engine.domain.JobType;
import com.taskflow.engine.domain.Priority;
import com.taskflow.engine.domain.ScheduleType;
import jakarta.validation.constraints.*;

public record CreateScheduledJobRequest(
        @NotBlank @Size(min = 3, max = 100) String name,
        @NotNull JobType type,
        @Size(max = 500) String description,
        @NotNull Priority priority,
        @NotNull ScheduleType scheduleType
) {}
