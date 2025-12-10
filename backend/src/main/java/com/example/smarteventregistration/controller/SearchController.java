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
public class SearchController {

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private EventRepository eventRepository;

    @GetMapping("/global")
    public ResponseEntity<List<SearchResultDTO>> globalSearch(@RequestParam String query) {
        List<SearchResultDTO> results = new ArrayList<>();

        // Search Persons
        List<Person> persons = personRepository.findByFirstNameContainingIgnoreCase(query);
        persons.addAll(personRepository.findByLastNameContainingIgnoreCase(query));
        // Remove duplicates if any (simple approach)
        persons = persons.stream().distinct().collect(Collectors.toList());

        for (Person p : persons) {
            results.add(
                    new SearchResultDTO("Person", p.getId(), p.getFirstName() + " " + p.getLastName(), p.getEmail()));
        }

        // Search Events
        List<Event> events = eventRepository.findByTitleContainingIgnoreCase(query);
        for (Event e : events) {
            results.add(new SearchResultDTO("Event", e.getId(), e.getTitle(), e.getDescription()));
        }

        return ResponseEntity.ok(results);
    }
}
