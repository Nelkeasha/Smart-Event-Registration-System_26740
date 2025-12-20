package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.EventDTO;
import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.mapper.EventMapper;
import com.example.smarteventregistration.service.EventRecommendationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/events/recommendations")
@CrossOrigin(origins = "*")
public class EventRecommendationController {
    
    @Autowired
    private EventRecommendationService recommendationService;
    
    @Autowired
    private EventMapper eventMapper;
    
    @Autowired
    private com.example.smarteventregistration.repository.PersonRepository personRepository;
    
    @GetMapping("/personalized")
    @PreAuthorize("hasAnyRole('ATTENDEE', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<List<EventDTO>> getPersonalizedRecommendations(Authentication authentication) {
        try {
            Long personId = getPersonIdFromAuth(authentication);
            List<Event> recommendations = recommendationService.getRecommendedEvents(personId);
            return ResponseEntity.ok(recommendations.stream()
                    .map(eventMapper::toDto)
                    .toList());
        } catch (Exception e) {
            return ResponseEntity.ok(List.of());
        }
    }
    
    @GetMapping("/trending")
    public ResponseEntity<List<EventDTO>> getTrendingEvents() {
        try {
            List<Event> trending = recommendationService.getTrendingEvents();
            return ResponseEntity.ok(trending.stream()
                    .map(eventMapper::toDto)
                    .toList());
        } catch (Exception e) {
            return ResponseEntity.ok(List.of());
        }
    }
    
    @GetMapping("/this-week")
    public ResponseEntity<List<EventDTO>> getThisWeekEvents() {
        try {
            List<Event> thisWeek = recommendationService.getThisWeekEvents();
            return ResponseEntity.ok(thisWeek.stream()
                    .map(eventMapper::toDto)
                    .toList());
        } catch (Exception e) {
            return ResponseEntity.ok(List.of());
        }
    }
    
    @GetMapping("/nearby")
    public ResponseEntity<List<EventDTO>> getNearbyEvents(@RequestParam String location) {
        try {
            List<Event> nearby = recommendationService.getNearbyEvents(location);
            return ResponseEntity.ok(nearby.stream()
                    .map(eventMapper::toDto)
                    .toList());
        } catch (Exception e) {
            return ResponseEntity.ok(List.of());
        }
    }
    
    private Long getPersonIdFromAuth(Authentication authentication) {
        if (authentication == null) {
            throw new RuntimeException("User not authenticated");
        }
        String email = authentication.getName();
        return personRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }
}

