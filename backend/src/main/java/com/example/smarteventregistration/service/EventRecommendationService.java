package com.example.smarteventregistration.service;

import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.entity.Registration;
import com.example.smarteventregistration.repository.EventRepository;
import com.example.smarteventregistration.repository.PersonRepository;
import com.example.smarteventregistration.repository.RegistrationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class EventRecommendationService {
    
    @Autowired
    private EventRepository eventRepository;
    
    @Autowired
    private PersonRepository personRepository;
    
    @Autowired
    private RegistrationRepository registrationRepository;
    
    /**
     * Get recommended events for a user based on their registration history
     */
    public List<Event> getRecommendedEvents(Long personId) {
        Person person = personRepository.findById(personId).orElse(null);
        if (person == null) {
            return getTrendingEvents();
        }
        
        // Get user's past registrations
        List<Registration> userRegistrations = registrationRepository.findByAttendee(person);
        if (userRegistrations.isEmpty()) {
            return getTrendingEvents();
        }
        
        // Extract keywords from user's registered events
        Set<String> keywords = new HashSet<>();
        for (Registration reg : userRegistrations) {
            if (reg.getEvent() != null) {
                Event event = reg.getEvent();
                keywords.addAll(extractKeywords(event.getTitle()));
                keywords.addAll(extractKeywords(event.getDescription()));
            }
        }
        
        // Find events with similar keywords that user hasn't registered for
        List<Event> allActiveEvents = eventRepository.findByStatusAndStartDateTimeAfter(
            Event.EventStatus.ACTIVE, 
            LocalDateTime.now()
        );
        
        Map<Event, Integer> eventScores = new HashMap<>();
        for (Event event : allActiveEvents) {
            // Skip events user already registered for
            boolean alreadyRegistered = userRegistrations.stream()
                .anyMatch(reg -> reg.getEvent() != null && reg.getEvent().getId().equals(event.getId()));
            if (alreadyRegistered) continue;
            
            // Calculate similarity score
            int score = calculateSimilarityScore(event, keywords);
            if (score > 0) {
                eventScores.put(event, score);
            }
        }
        
        // Sort by score and return top recommendations
        return eventScores.entrySet().stream()
            .sorted((e1, e2) -> e2.getValue().compareTo(e1.getValue()))
            .limit(10)
            .map(Map.Entry::getKey)
            .collect(Collectors.toList());
    }
    
    /**
     * Get trending events based on registration count and recency
     */
    public List<Event> getTrendingEvents() {
        LocalDateTime now = LocalDateTime.now();
        List<Event> activeEvents = eventRepository.findByStatusAndStartDateTimeAfter(
            Event.EventStatus.ACTIVE, 
            now
        );
        
        // Sort by a combination of registrations and recency
        return activeEvents.stream()
            .sorted((e1, e2) -> {
                // Score = registrations * 0.7 + recency_score * 0.3
                int regScore1 = e1.getCurrentRegistrations() != null ? e1.getCurrentRegistrations() : 0;
                int regScore2 = e2.getCurrentRegistrations() != null ? e2.getCurrentRegistrations() : 0;
                
                // Recency score (higher for more recent events)
                long daysDiff1 = java.time.temporal.ChronoUnit.DAYS.between(
                    e1.getCreatedAt() != null ? e1.getCreatedAt() : now, now);
                long daysDiff2 = java.time.temporal.ChronoUnit.DAYS.between(
                    e2.getCreatedAt() != null ? e2.getCreatedAt() : now, now);
                int recency1 = Math.max(0, 30 - (int)daysDiff1);
                int recency2 = Math.max(0, 30 - (int)daysDiff2);
                
                double score1 = regScore1 * 0.7 + recency1 * 0.3;
                double score2 = regScore2 * 0.7 + recency2 * 0.3;
                
                return Double.compare(score2, score1);
            })
            .limit(10)
            .collect(Collectors.toList());
    }
    
    /**
     * Get events happening this week
     */
    public List<Event> getThisWeekEvents() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime nextWeek = now.plusDays(7);
        
        return eventRepository.findByStatusAndStartDateTimeBetween(
            Event.EventStatus.ACTIVE,
            now,
            nextWeek
        ).stream()
            .sorted(Comparator.comparing(Event::getStartDateTime))
            .collect(Collectors.toList());
    }
    
    /**
     * Get events happening near a location
     */
    public List<Event> getNearbyEvents(String locationQuery) {
        LocalDateTime now = LocalDateTime.now();
        List<Event> activeEvents = eventRepository.findByStatusAndStartDateTimeAfter(
            Event.EventStatus.ACTIVE,
            now
        );
        
        String queryLower = locationQuery.toLowerCase();
        return activeEvents.stream()
            .filter(event -> event.getLocation() != null && 
                           event.getLocation().toLowerCase().contains(queryLower))
            .sorted(Comparator.comparing(Event::getStartDateTime))
            .limit(20)
            .collect(Collectors.toList());
    }
    
    private Set<String> extractKeywords(String text) {
        if (text == null) return new HashSet<>();
        Set<String> keywords = new HashSet<>();
        String[] words = text.toLowerCase().split("\\s+");
        for (String word : words) {
            if (word.length() > 3) { // Only meaningful words
                keywords.add(word);
            }
        }
        return keywords;
    }
    
    private int calculateSimilarityScore(Event event, Set<String> keywords) {
        int score = 0;
        String title = event.getTitle() != null ? event.getTitle().toLowerCase() : "";
        String description = event.getDescription() != null ? event.getDescription().toLowerCase() : "";
        String fullText = title + " " + description;
        
        for (String keyword : keywords) {
            if (fullText.contains(keyword)) {
                score += 10; // Title matches worth more
                if (title.contains(keyword)) {
                    score += 5;
                }
            }
        }
        
        return score;
    }
}

