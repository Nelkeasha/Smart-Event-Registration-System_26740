package com.example.smarteventregistration.service;

import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.EventFavorite;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.EventFavoriteRepository;
import com.example.smarteventregistration.repository.EventRepository;
import com.example.smarteventregistration.repository.PersonRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class EventFavoriteService {
    
    @Autowired
    private EventFavoriteRepository eventFavoriteRepository;
    
    @Autowired
    private PersonRepository personRepository;
    
    @Autowired
    private EventRepository eventRepository;
    
    public EventFavorite addFavorite(Long personId, Long eventId) {
        Person person = personRepository.findById(personId)
                .orElseThrow(() -> new RuntimeException("Person not found"));
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        
        if (eventFavoriteRepository.existsByPersonAndEvent(person, event)) {
            throw new RuntimeException("Event already favorited");
        }
        
        EventFavorite favorite = new EventFavorite(person, event);
        return eventFavoriteRepository.save(favorite);
    }
    
    public void removeFavorite(Long personId, Long eventId) {
        Person person = personRepository.findById(personId)
                .orElseThrow(() -> new RuntimeException("Person not found"));
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        
        eventFavoriteRepository.deleteByPersonAndEvent(person, event);
    }
    
    public boolean isFavorited(Long personId, Long eventId) {
        Person person = personRepository.findById(personId).orElse(null);
        Event event = eventRepository.findById(eventId).orElse(null);
        if (person == null || event == null) return false;
        return eventFavoriteRepository.existsByPersonAndEvent(person, event);
    }
    
    public List<Event> getFavoriteEvents(Long personId) {
        Person person = personRepository.findById(personId)
                .orElseThrow(() -> new RuntimeException("Person not found"));
        return eventFavoriteRepository.findByPerson(person).stream()
                .map(EventFavorite::getEvent)
                .collect(Collectors.toList());
    }
    
    public long getFavoriteCount(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        return eventFavoriteRepository.countByEvent(event);
    }
}


