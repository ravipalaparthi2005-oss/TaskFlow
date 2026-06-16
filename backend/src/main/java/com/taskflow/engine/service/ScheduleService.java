package com.taskflow.engine.service;

import com.taskflow.engine.domain.*;
import com.taskflow.engine.dto.CreateJobRequest;
import com.taskflow.engine.dto.CreateScheduledJobRequest;
import com.taskflow.engine.repository.ScheduledJobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

/** Scheduling subsystem: dispatches due ScheduledJobs into the job queue. */
@Service
@RequiredArgsConstructor
public class ScheduleService {

    private final ScheduledJobRepository repository;
    private final JobService jobService;

    @Transactional
    public ScheduledJob create(CreateScheduledJobRequest req) {
        Instant now = Instant.now();
        ScheduledJob s = ScheduledJob.builder()
                .name(req.name()).type(req.type()).description(req.description())
                .priority(req.priority()).scheduleType(req.scheduleType())
                .enabled(true).createdAt(now).nextRunAt(computeNext(req.scheduleType(), now))
                .runCount(0).build();
        return repository.save(s);
    }

    public List<ScheduledJob> findAll() { return repository.findAll(); }

    @Transactional
    public ScheduledJob toggle(Long id) {
        ScheduledJob s = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scheduled job " + id + " not found"));
        s.setEnabled(!s.isEnabled());
        return repository.save(s);
    }

    @Transactional
    public void delete(Long id) { repository.deleteById(id); }

    /** Cron tick: evaluate schedules every 30 seconds. */
    @Scheduled(cron = "*/30 * * * * *")
    @Transactional
    public void dispatchDue() {
        Instant now = Instant.now();
        for (ScheduledJob s : repository.findByEnabledTrueAndNextRunAtBefore(now)) {
            jobService.submit(new CreateJobRequest(s.getName(), s.getType(), s.getDescription(), s.getPriority()), s.getId());
            s.setLastRunAt(now);
            s.setRunCount(s.getRunCount() + 1);
            if (s.getScheduleType() == ScheduleType.RUN_ONCE) {
                s.setEnabled(false);
            } else {
                s.setNextRunAt(computeNext(s.getScheduleType(), now));
            }
            repository.save(s);
        }
    }

    private Instant computeNext(ScheduleType type, Instant from) {
        return switch (type) {
            case DAILY -> from.plus(1, ChronoUnit.DAYS);
            case WEEKLY -> from.plus(7, ChronoUnit.DAYS);
            case RUN_ONCE -> from;
        };
    }
}
