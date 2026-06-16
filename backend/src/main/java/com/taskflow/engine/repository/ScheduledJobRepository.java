package com.taskflow.engine.repository;

import com.taskflow.engine.domain.ScheduledJob;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;

public interface ScheduledJobRepository extends JpaRepository<ScheduledJob, Long> {
    List<ScheduledJob> findByEnabledTrueAndNextRunAtBefore(Instant when);
    long countByEnabledTrue();
}
