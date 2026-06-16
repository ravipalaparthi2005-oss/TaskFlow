package com.taskflow.engine.web;

import com.taskflow.engine.domain.ScheduledJob;
import com.taskflow.engine.dto.CreateScheduledJobRequest;
import com.taskflow.engine.service.ScheduleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/scheduled-jobs")
@RequiredArgsConstructor
@CrossOrigin
public class ScheduledJobController {

    private final ScheduleService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ScheduledJob create(@Valid @RequestBody CreateScheduledJobRequest req) {
        return service.create(req);
    }

    @GetMapping
    public List<ScheduledJob> list() { return service.findAll(); }

    @PatchMapping("/{id}/toggle")
    public ScheduledJob toggle(@PathVariable Long id) { return service.toggle(id); }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
