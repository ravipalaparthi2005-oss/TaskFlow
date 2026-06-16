package com.taskflow.engine.service;

import com.taskflow.engine.domain.*;
import com.taskflow.engine.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Random;

/**
 * Consumer side: a polling worker that continuously drains the PENDING queue.
 * Demonstrates producer-consumer architecture, lifecycle transitions and
 * fault-tolerant retries (max 3 attempts) with exponential intent.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class JobWorker {

    private final JobRepository jobRepository;
    private final Random random = new Random();

    /** Picks the next batch of PENDING jobs by priority then FIFO and processes them. */
    @org.springframework.scheduling.annotation.Scheduled(fixedDelayString = "${taskflow.worker.poll-interval-ms:2000}")
    @Transactional
    public void poll() {
        List<Job> batch = jobRepository.findByStatusOrderByPriorityDescCreatedAtAsc(
                JobStatus.PENDING, Limit.of(5));
        for (Job job : batch) {
            process(job);
        }
    }

    private void process(Job job) {
        Instant start = Instant.now();
        job.setStatus(JobStatus.PROCESSING);
        job.setStartedAt(start);
        job.getExecutions().add(JobExecution.builder()
                .job(job).status(JobStatus.PROCESSING).occurredAt(start).note("Picked up by worker").build());
        jobRepository.saveAndFlush(job);

        try {
            execute(job); // domain work (report/file/email)
            Instant end = Instant.now();
            job.setStatus(JobStatus.COMPLETED);
            job.setFinishedAt(end);
            job.setDurationMs(Duration.between(start, end).toMillis());
            job.getExecutions().add(JobExecution.builder()
                    .job(job).status(JobStatus.COMPLETED).occurredAt(end).note("Processed successfully").build());
        } catch (Exception ex) {
            handleFailure(job, start, ex.getMessage());
        }
        jobRepository.save(job);
    }

    private void handleFailure(Job job, Instant start, String reason) {
        Instant now = Instant.now();
        if (job.getRetryCount() < job.getMaxRetries()) {
            int attempt = job.getRetryCount() + 1;
            job.setRetryCount(attempt);
            job.setStatus(JobStatus.PENDING); // re-queue for retry
            job.setStartedAt(null);
            job.setFailureReason(reason);
            job.getRetryHistory().add(RetryHistory.builder()
                    .job(job).attempt(attempt).occurredAt(now).reason(reason).build());
            job.getExecutions().add(JobExecution.builder()
                    .job(job).status(JobStatus.FAILED).occurredAt(now)
                    .note("Attempt " + attempt + " failed: " + reason).build());
            log.warn("Job {} failed (attempt {}/{}): {}", job.getId(), attempt, job.getMaxRetries(), reason);
        } else {
            job.setStatus(JobStatus.FAILED);
            job.setFinishedAt(now);
            job.setDurationMs(Duration.between(start, now).toMillis());
            job.setFailureReason(reason);
            job.getExecutions().add(JobExecution.builder()
                    .job(job).status(JobStatus.FAILED).occurredAt(now)
                    .note("Max retries reached: " + reason).build());
            log.error("Job {} permanently failed: {}", job.getId(), reason);
        }
    }

    /** Simulated domain execution; ~20% transient failure to exercise retries. */
    private void execute(Job job) throws InterruptedException {
        Thread.sleep(200 + random.nextInt(400));
        if (random.nextDouble() < 0.2) {
            throw new RuntimeException("Downstream service timeout");
        }
    }
}
