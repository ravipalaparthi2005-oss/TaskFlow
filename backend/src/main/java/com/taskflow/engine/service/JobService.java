package com.taskflow.engine.service;

import com.taskflow.engine.domain.*;
import com.taskflow.engine.dto.*;
import com.taskflow.engine.repository.JobRepository;
import com.taskflow.engine.repository.ScheduledJobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/** Producer side: validates and enqueues jobs; also exposes read/metrics APIs. */
@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final ScheduledJobRepository scheduledJobRepository;

    @Transactional
    public JobResponse submit(CreateJobRequest req, Long scheduledJobId) {
        Instant now = Instant.now();
        Job job = Job.builder()
                .name(req.name()).type(req.type()).description(req.description())
                .priority(req.priority()).status(JobStatus.PENDING)
                .createdAt(now).retryCount(0).maxRetries(3)
                .scheduledJobId(scheduledJobId)
                .build();
        job.getExecutions().add(JobExecution.builder()
                .job(job).status(JobStatus.PENDING).occurredAt(now).note("Job enqueued").build());
        return JobResponse.from(jobRepository.save(job));
    }

    @Transactional(readOnly = true)
    public List<JobResponse> findAll() {
        return jobRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream().map(JobResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public JobResponse findById(Long id) {
        return JobResponse.from(jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job " + id + " not found")));
    }

    @Transactional
    public JobResponse requeue(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job " + id + " not found"));
        if (job.getStatus() != JobStatus.FAILED) {
            throw new IllegalStateException("Only FAILED jobs can be re-queued");
        }
        job.setStatus(JobStatus.PENDING);
        job.setStartedAt(null);
        job.setFinishedAt(null);
        job.setFailureReason(null);
        job.getExecutions().add(JobExecution.builder()
                .job(job).status(JobStatus.PENDING).occurredAt(Instant.now()).note("Manual re-queue").build());
        return JobResponse.from(jobRepository.save(job));
    }

    @Transactional(readOnly = true)
    public DashboardMetrics metrics() {
        long completed = jobRepository.countByStatus(JobStatus.COMPLETED);
        long failed = jobRepository.countByStatus(JobStatus.FAILED);
        long finished = completed + failed;
        double avg = jobRepository.findAll().stream()
                .filter(j -> j.getDurationMs() != null)
                .mapToLong(Job::getDurationMs).average().orElse(0);
        return new DashboardMetrics(
                jobRepository.count(),
                jobRepository.countByStatus(JobStatus.PENDING),
                jobRepository.countByStatus(JobStatus.PROCESSING),
                completed, failed,
                scheduledJobRepository.countByEnabledTrue(),
                finished == 0 ? 0 : (completed * 100.0 / finished),
                avg
        );
    }
}
