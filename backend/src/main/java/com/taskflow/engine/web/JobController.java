package com.taskflow.engine.web;

import com.taskflow.engine.dto.*;
import com.taskflow.engine.service.JobService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
@CrossOrigin
public class JobController {

    private final JobService jobService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobResponse create(@Valid @RequestBody CreateJobRequest req) {
        return jobService.submit(req, null);
    }

    @GetMapping
    public List<JobResponse> list() { return jobService.findAll(); }

    @GetMapping("/{id}")
    public JobResponse get(@PathVariable Long id) { return jobService.findById(id); }

    @PostMapping("/{id}/retry")
    public JobResponse retry(@PathVariable Long id) { return jobService.requeue(id); }

    @GetMapping("/metrics")
    public DashboardMetrics metrics() { return jobService.metrics(); }
}
