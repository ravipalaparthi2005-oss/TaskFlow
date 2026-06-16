package com.taskflow.engine.repository;

import com.taskflow.engine.domain.Job;
import com.taskflow.engine.domain.JobStatus;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {

    long countByStatus(JobStatus status);

    List<Job> findByStatusOrderByPriorityDescCreatedAtAsc(JobStatus status, Limit limit);
}
