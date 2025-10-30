package com.example.smarteventregistration.service;

import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.Organizer;
import com.example.smarteventregistration.repository.EventRepository;
import com.example.smarteventregistration.repository.OrganizerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class EventService {
    
    @Autowired
    private EventRepository eventRepository;
    
    // Create
    public Event createEvent(Event event) {
        return eventRepository.save(event);
    }
    
    // Read
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }
    
    public Optional<Event> getEventById(Long id) {
        return eventRepository.findById(id);
    }
    
    public List<Event> getEventsByTitle(String title) {
        return eventRepository.findByTitleContainingIgnoreCase(title);
    }
    
    public List<Event> getEventsByLocation(String location) {
        return eventRepository.findByLocationContainingIgnoreCase(location);
    }
    
    public List<Event> getEventsByOrganizer(Organizer organizer) {
        return eventRepository.findByOrganizer(organizer);
    }
    
    public List<Event> getEventsByOrganizerId(Long organizerId) {
        return eventRepository.findByOrganizerId(organizerId);
    }
    
    public List<Event> getEventsByStatus(Event.EventStatus status) {
        return eventRepository.findByStatus(status);
    }
    
    public List<Event> getEventsByStartDateTimeBetween(LocalDateTime startDate, LocalDateTime endDate) {
        return eventRepository.findByStartDateTimeBetween(startDate, endDate);
    }
    
    public List<Event> getEventsByEndDateTimeBetween(LocalDateTime startDate, LocalDateTime endDate) {
        return eventRepository.findByEndDateTimeBetween(startDate, endDate);
    }
    
    public List<Event> getEventsByMaxCapacity(Integer maxCapacity) {
        return eventRepository.findByMaxCapacity(maxCapacity);
    }
    
    public List<Event> getEventsByMaxCapacityGreaterThan(Integer capacity) {
        return eventRepository.findByMaxCapacityGreaterThan(capacity);
    }
    
    public List<Event> getEventsByCurrentRegistrationsLessThan(Integer registrations) {
        return eventRepository.findByCurrentRegistrationsLessThan(registrations);
    }
    
    public List<Event> getEventsByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate) {
        return eventRepository.findByCreatedAtBetween(startDate, endDate);
    }
    
    public List<Event> getEventsByRegistrationDeadlineBefore(LocalDateTime deadline) {
        return eventRepository.findByRegistrationDeadlineBefore(deadline);
    }
    
    public List<Event> getEventsByRegistrationDeadlineAfter(LocalDateTime deadline) {
        return eventRepository.findByRegistrationDeadlineAfter(deadline);
    }
    
    public Page<Event> getAllEvents(Pageable pageable) {
        return eventRepository.findAll(pageable);
    }
    
    public Page<Event> getEventsByStatus(Event.EventStatus status, Pageable pageable) {
        return eventRepository.findByStatus(status, pageable);
    }
    
    public Page<Event> getEventsByOrganizer(Organizer organizer, Pageable pageable) {
        return eventRepository.findByOrganizer(organizer, pageable);
    }
    
    public Page<Event> getEventsByTitle(String title, Pageable pageable) {
        return eventRepository.findByTitleContainingIgnoreCase(title, pageable);
    }
    
    public Page<Event> getEventsByLocation(String location, Pageable pageable) {
        return eventRepository.findByLocationContainingIgnoreCase(location, pageable);
    }
    
    public List<Event> getEventsOrderedByTitle() {
        return eventRepository.findAllByOrderByTitleAsc();
    }
    
    public List<Event> getEventsOrderedByStartDateTime() {
        return eventRepository.findAllByOrderByStartDateTimeAsc();
    }
    
    public List<Event> getEventsOrderedByCreatedAt() {
        return eventRepository.findAllByOrderByCreatedAtDesc();
    }
    
    public List<Event> getEventsByStatusOrderedByStartDateTime(Event.EventStatus status) {
        return eventRepository.findByStatusOrderByStartDateTimeAsc(status);
    }
    
    public List<Event> getEventsByOrganizerOrderedByStartDateTime(Organizer organizer) {
        return eventRepository.findByOrganizerOrderByStartDateTimeDesc(organizer);
    }
    
    public List<Event> getEventsByTitleOrderedByStartDateTime(String title) {
        return eventRepository.findByTitleContainingIgnoreCaseOrderByStartDateTimeAsc(title);
    }
    
    // Update
    public Event updateEvent(Long id, Event eventDetails) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found with id: " + id));
        
        event.setTitle(eventDetails.getTitle());
        event.setDescription(eventDetails.getDescription());
        event.setLocation(eventDetails.getLocation());
        event.setStartDateTime(eventDetails.getStartDateTime());
        event.setEndDateTime(eventDetails.getEndDateTime());
        event.setMaxCapacity(eventDetails.getMaxCapacity());
        event.setOrganizer(eventDetails.getOrganizer());
        event.setStatus(eventDetails.getStatus());
        event.setQrCodeSecret(eventDetails.getQrCodeSecret());
        event.setRegistrationDeadline(eventDetails.getRegistrationDeadline());
        
        return eventRepository.save(event);
    }
    
    // Delete
    public void deleteEvent(Long id) {
        if (!eventRepository.existsById(id)) {
            throw new RuntimeException("Event not found with id: " + id);
        }
        eventRepository.deleteById(id);
    }
    
    // Exists checks
    public boolean existsByTitle(String title) {
        return eventRepository.existsByTitle(title);
    }
    
    public boolean existsByOrganizer(Organizer organizer) {
        return eventRepository.existsByOrganizer(organizer);
    }
    
    public boolean existsByStatus(Event.EventStatus status) {
        return eventRepository.existsByStatus(status);
    }
    
    public boolean existsByMaxCapacity(Integer maxCapacity) {
        return eventRepository.existsByMaxCapacity(maxCapacity);
    }
    
    public boolean existsByCurrentRegistrationsLessThan(Integer registrations) {
        return eventRepository.existsByCurrentRegistrationsLessThan(registrations);
    }
    
    // Location-based queries (Key requirement for midterm)
    public List<Event> getEventsByProvinceId(Long provinceId) {
        return eventRepository.findByProvinceId(provinceId);
    }
    
    public List<Event> getEventsByProvinceName(String provinceName) {
        return eventRepository.findByProvinceName(provinceName);
    }
    
    public Page<Event> getEventsByProvinceId(Long provinceId, Pageable pageable) {
        return eventRepository.findByProvinceId(provinceId, pageable);
    }
    
    public Page<Event> getEventsByProvinceName(String provinceName, Pageable pageable) {
        return eventRepository.findByProvinceName(provinceName, pageable);
    }
    
    // Custom queries
    public List<Event> getUpcomingEventsByStatus(Event.EventStatus status) {
        return eventRepository.findUpcomingEventsByStatus(status, LocalDateTime.now());
    }
    
    public List<Event> getAvailableEvents() {
        return eventRepository.findAvailableEvents();
    }
    
    public List<Event> getFullEvents() {
        return eventRepository.findFullEvents();
    }
    
    public long countEventsByOrganizer(Organizer organizer) {
        return eventRepository.countByOrganizer(organizer);
    }
    
    public long countEventsByStatus(Event.EventStatus status) {
        return eventRepository.countByStatus(status);
    }
    
    // Complex location-based queries
    public List<Event> getEventsByProvinceNameAndStatus(String provinceName, Event.EventStatus status) {
        return eventRepository.findByProvinceNameAndStatus(provinceName, status);
    }
    
    public List<Event> getActiveEventsInDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return eventRepository.findActiveEventsInDateRange(startDate, endDate);
    }
    
    public List<Event> getEventsByKeyword(String keyword) {
        return eventRepository.findByKeywordInTitleOrDescriptionOrLocation(keyword);
    }
    
    public long countEventsByProvinceId(Long provinceId) {
        return eventRepository.countByProvinceId(provinceId);
    }
    
    public long countEventsByProvinceName(String provinceName) {
        return eventRepository.countByProvinceName(provinceName);
    }
}
