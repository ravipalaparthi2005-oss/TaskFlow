package com.taskflow.engine.dto;

public record DashboardMetrics(
        long total, long pending, long processing, long completed, long failed,
        long scheduled, double successRate, double avgDurationMs
) {}
