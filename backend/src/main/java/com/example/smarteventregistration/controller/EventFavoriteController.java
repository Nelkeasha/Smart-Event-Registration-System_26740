package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.EventDTO;
import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.mapper.EventMapper;
import com.example.smarteventregistration.service.EventFavoriteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/events/favorites")
@CrossOrigin(origins = "*")
public class EventFavoriteController {
    
    @Autowired
    private EventFavoriteService eventFavoriteService;
    
    @Autowired
    private EventMapper eventMapper;
    
    @PostMapping("/{eventId}")
    @PreAuthorize("hasAnyRole('ATTENDEE', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<Map<String, Object>> addFavorite(
            @PathVariable Long eventId,
            Authentication authentication) {
        try {
            Long personId = getPersonIdFromAuth(authentication);
            eventFavoriteService.addFavorite(personId, eventId);
            return ResponseEntity.ok(Map.of("message", "Event added to favorites", "favorited", true));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage(), "favorited", false));
        }
    }
    
    @DeleteMapping("/{eventId}")
    @PreAuthorize("hasAnyRole('ATTENDEE', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<Map<String, Object>> removeFavorite(
            @PathVariable Long eventId,
            Authentication authentication) {
        try {
            Long personId = getPersonIdFromAuth(authentication);
            eventFavoriteService.removeFavorite(personId, eventId);
            return ResponseEntity.ok(Map.of("message", "Event removed from favorites", "favorited", false));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", e.getMessage(), "favorited", true));
        }
    }
    
    @GetMapping("/{eventId}/status")
    @PreAuthorize("hasAnyRole('ATTENDEE', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<Map<String, Boolean>> getFavoriteStatus(
            @PathVariable Long eventId,
            Authentication authentication) {
        try {
            Long personId = getPersonIdFromAuth(authentication);
            boolean isFavorited = eventFavoriteService.isFavorited(personId, eventId);
            return ResponseEntity.ok(Map.of("favorited", isFavorited));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("favorited", false));
        }
    }
    
    @GetMapping
    @PreAuthorize("hasAnyRole('ATTENDEE', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<List<EventDTO>> getMyFavorites(Authentication authentication) {
        try {
            Long personId = getPersonIdFromAuth(authentication);
            List<Event> favorites = eventFavoriteService.getFavoriteEvents(personId);
            return ResponseEntity.ok(favorites.stream()
                    .map(eventMapper::toDto)
                    .toList());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/{eventId}/count")
    public ResponseEntity<Map<String, Long>> getFavoriteCount(@PathVariable Long eventId) {
        try {
            long count = eventFavoriteService.getFavoriteCount(eventId);
            return ResponseEntity.ok(Map.of("count", count));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("count", 0L));
        }
    }
    
    @Autowired
    private com.example.smarteventregistration.repository.PersonRepository personRepository;
    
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

