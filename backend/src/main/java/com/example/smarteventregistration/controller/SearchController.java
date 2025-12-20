package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.SearchResultDTO;
import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.EventRepository;
import com.example.smarteventregistration.repository.PersonRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/search")
@CrossOrigin(origins = "*")
public class SearchController {

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private EventRepository eventRepository;

    @GetMapping("/global")
    public ResponseEntity<List<SearchResultDTO>> globalSearch(@RequestParam(required = false) String query) {
        List<SearchResultDTO> results = new ArrayList<>();
        
        try {
            // Validate query - return empty if null, empty, or too short
            if (query == null || query.trim().isEmpty() || query.trim().length() < 2) {
                return ResponseEntity.ok(new ArrayList<>());
            }
            
            String searchQuery = query.trim();
            // Sanitize query to prevent SQL injection-like issues
            if (searchQuery.length() > 100) {
                searchQuery = searchQuery.substring(0, 100);
            }
            
            int maxResults = 20; // Limit results for performance

            // Search Persons - by first name, last name, or email
            List<Person> persons = new ArrayList<>();
            
            try {
                // Search by first name
                List<Person> firstNameMatches = personRepository.findByFirstNameContainingIgnoreCase(searchQuery);
                if (firstNameMatches != null) {
                    persons.addAll(firstNameMatches);
                }
            } catch (Exception e) {
                System.err.println("Error searching by first name: " + e.getMessage());
            }
            
            try {
                // Search by last name
                List<Person> lastNameMatches = personRepository.findByLastNameContainingIgnoreCase(searchQuery);
                if (lastNameMatches != null) {
                    persons.addAll(lastNameMatches);
                }
            } catch (Exception e) {
                System.err.println("Error searching by last name: " + e.getMessage());
            }
            
            // Search by email (exact match if contains @)
            if (searchQuery.contains("@")) {
                try {
                    personRepository.findByEmail(searchQuery).ifPresent(persons::add);
                } catch (Exception e) {
                    System.err.println("Error searching by email: " + e.getMessage());
                }
            }
            
            // Remove duplicates using Set based on ID
            try {
                persons = persons.stream()
                        .filter(p -> p != null && p.getId() != null)
                        .collect(Collectors.toMap(Person::getId, p -> p, (p1, p2) -> p1))
                        .values()
                        .stream()
                        .collect(Collectors.toList());
            } catch (Exception e) {
                System.err.println("Error removing duplicate persons: " + e.getMessage());
                persons = new ArrayList<>();
            }

            // Add person results (limit to 10)
            int personCount = 0;
            for (Person p : persons) {
                if (personCount >= 10) break;
                if (p == null || p.getId() == null) continue;
                
                try {
                    String firstName = p.getFirstName() != null ? p.getFirstName() : "";
                    String lastName = p.getLastName() != null ? p.getLastName() : "";
                    String fullName = (firstName + " " + lastName).trim();
                    if (fullName.isEmpty()) {
                        fullName = "Unknown";
                    }
                    
                    results.add(new SearchResultDTO(
                            "Person", 
                            p.getId(), 
                            fullName, 
                            p.getEmail() != null ? p.getEmail() : "No email"
                    ));
                    personCount++;
                } catch (Exception e) {
                    System.err.println("Error creating person result: " + e.getMessage());
                }
            }

            // Search Events - using keyword search that includes title, description, and location
            List<Event> events = new ArrayList<>();
            try {
                // Try the keyword search first
                try {
                    List<Event> keywordResults = eventRepository.findByKeywordInTitleOrDescriptionOrLocation(searchQuery);
                    if (keywordResults != null) {
                        events.addAll(keywordResults);
                    }
                } catch (Exception e) {
                    System.err.println("Warning: Keyword search failed: " + e.getMessage());
                    e.printStackTrace();
                }
                
                // If no results from keyword search, try title search
                if (events.isEmpty()) {
                    try {
                        List<Event> titleResults = eventRepository.findByTitleContainingIgnoreCase(searchQuery);
                        if (titleResults != null) {
                            events.addAll(titleResults);
                        }
                    } catch (Exception e) {
                        System.err.println("Warning: Title search failed: " + e.getMessage());
                        e.printStackTrace();
                    }
                }
                
                // Remove duplicates and nulls safely
                if (!events.isEmpty()) {
                    events = events.stream()
                            .filter(e -> e != null && e.getId() != null)
                            .collect(Collectors.toMap(Event::getId, e -> e, (e1, e2) -> e1))
                            .values()
                            .stream()
                            .collect(Collectors.toList());
                }
            } catch (Exception e) {
                System.err.println("Error in event search: " + e.getMessage());
                e.printStackTrace();
                events = new ArrayList<>();
            }

            // Sort events by relevance (title matches first, then description)
            try {
                String lowerQuery = searchQuery.toLowerCase();
                events.sort((e1, e2) -> {
                    try {
                        if (e1 == null || e2 == null) return 0;
                        
                        String e1Title = e1.getTitle() != null ? e1.getTitle().toLowerCase() : "";
                        String e2Title = e2.getTitle() != null ? e2.getTitle().toLowerCase() : "";
                        
                        boolean e1TitleMatch = e1Title.contains(lowerQuery);
                        boolean e2TitleMatch = e2Title.contains(lowerQuery);
                        boolean e1StartsWith = e1Title.startsWith(lowerQuery);
                        boolean e2StartsWith = e2Title.startsWith(lowerQuery);
                        
                        // Prioritize: starts with query > title contains
                        if (e1StartsWith && !e2StartsWith) return -1;
                        if (!e1StartsWith && e2StartsWith) return 1;
                        if (e1TitleMatch && !e2TitleMatch) return -1;
                        if (!e1TitleMatch && e2TitleMatch) return 1;
                        
                        // Then by registration count (popularity)
                        Integer e1Reg = e1.getCurrentRegistrations() != null ? e1.getCurrentRegistrations() : 0;
                        Integer e2Reg = e2.getCurrentRegistrations() != null ? e2.getCurrentRegistrations() : 0;
                        return Integer.compare(e2Reg, e1Reg);
                    } catch (Exception ex) {
                        return 0;
                    }
                });
            } catch (Exception e) {
                System.err.println("Error sorting events: " + e.getMessage());
            }

            // Add event results (limit to 10)
            int eventCount = 0;
            for (Event e : events) {
                if (eventCount >= 10) break;
                if (e == null || e.getId() == null) continue;
                
                try {
                    String title = e.getTitle() != null ? e.getTitle() : "Untitled Event";
                    String description = e.getDescription();
                    if (description != null && description.length() > 100) {
                        description = description.substring(0, 100) + "...";
                    }
                    
                    results.add(new SearchResultDTO(
                            "Event", 
                            e.getId(), 
                            title, 
                            description != null ? description : "No description"
                    ));
                    eventCount++;
                } catch (Exception ex) {
                    System.err.println("Error creating event result: " + ex.getMessage());
                }
            }

            // Limit total results
            if (results.size() > maxResults) {
                results = results.subList(0, maxResults);
            }

            return ResponseEntity.ok(results);
        } catch (Throwable e) {
            // Log the full exception for debugging
            System.err.println("Global search error for query '" + query + "': " + e.getMessage());
            e.printStackTrace();
            // Return empty results instead of throwing exception - always return 200 OK
            return ResponseEntity.ok(new ArrayList<>());
        }
    }
}
