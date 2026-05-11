package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.ExternalEventDTO;
import com.example.smarteventregistration.service.ExternalEventService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/external-events")
public class ExternalEventController {

    private final ExternalEventService externalEventService;

    public ExternalEventController(ExternalEventService externalEventService) {
        this.externalEventService = externalEventService;
    }

    @GetMapping
    public ResponseEntity<List<ExternalEventDTO>> getExternalEvents(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "") String city,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(externalEventService.fetchEvents(keyword, city, size));
    }
}
