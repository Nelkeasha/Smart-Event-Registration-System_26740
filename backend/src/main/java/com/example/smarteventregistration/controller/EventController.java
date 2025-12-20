package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.EventDTO;
import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.Organizer;
import com.example.smarteventregistration.mapper.EventMapper;
import com.example.smarteventregistration.service.EventService;
import com.example.smarteventregistration.service.OrganizerService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "*")
public class EventController {

    @Autowired
    private EventService eventService;

    @Autowired
    private OrganizerService organizerService;

    @Autowired
    private EventMapper eventMapper;

    /**
     * Create a new event.
     * Only EVENT_ORGANIZER, ORG_ADMIN, and SYSTEM_ADMIN can create events.
     * 
     * @param event The event to create (must be valid)
     * @return Created event DTO
     */
    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<EventDTO> createEvent(@Valid @RequestBody Event event) {
        Event createdEvent = eventService.createEvent(event);
        return new ResponseEntity<>(eventMapper.toDto(createdEvent), HttpStatus.CREATED);
    }

    /**
     * Get all events.
     * 
     * @return List of all event DTOs
     */
    @GetMapping
    public ResponseEntity<List<EventDTO>> getAllEvents() {
        List<Event> events = eventService.getAllEvents();
        return new ResponseEntity<>(events.stream().map(eventMapper::toDto).toList(), HttpStatus.OK);
    }

    /**
     * Get all events with pagination.
     * 
     * @param pageable Pagination parameters
     * @return Paginated list of event DTOs
     */
    @GetMapping("/paged")
    public ResponseEntity<Page<EventDTO>> getAllEvents(Pageable pageable) {
        Page<EventDTO> events = eventService.getAllEvents(pageable).map(eventMapper::toDto);
        return new ResponseEntity<>(events, HttpStatus.OK);
    }

    /**
     * Get event by ID.
     * 
     * @param id Event ID
     * @return Event DTO if found
     * @throws ResourceNotFoundException if event not found
     */
    @GetMapping("/{id}")
    public ResponseEntity<EventDTO> getEventById(@PathVariable Long id) {
        Event event = eventService.getEventById(id)
                .orElseThrow(() -> new com.example.smarteventregistration.exception.ResourceNotFoundException("Event", id));
        return new ResponseEntity<>(eventMapper.toDto(event), HttpStatus.OK);
    }

    /**
     * Update an existing event.
     * 
     * @param id Event ID
     * @param eventDetails Updated event data (must be valid)
     * @return Updated event DTO
     * @throws ResourceNotFoundException if event not found
     */
    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<EventDTO> updateEvent(@PathVariable Long id, @Valid @RequestBody Event eventDetails) {
        Event updatedEvent = eventService.updateEvent(id, eventDetails);
        return new ResponseEntity<>(eventMapper.toDto(updatedEvent), HttpStatus.OK);
    }

    /**
     * Delete an event by ID.
     * 
     * @param id Event ID
     * @return No content on success
     * @throws ResourceNotFoundException if event not found
     */
    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<HttpStatus> deleteEvent(@PathVariable Long id) {
        eventService.deleteEvent(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    @GetMapping("/search/title/{title}")
    public ResponseEntity<List<EventDTO>> getEventsByTitle(@PathVariable String title) {
        try {
            List<EventDTO> events = eventService.getEventsByTitle(title).stream().map(eventMapper::toDto).toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search/location/{location}")
    public ResponseEntity<List<EventDTO>> getEventsByLocation(@PathVariable String location) {
        try {
            List<EventDTO> events = eventService.getEventsByLocation(location).stream().map(eventMapper::toDto)
                    .toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search/status/{status}")
    public ResponseEntity<List<EventDTO>> getEventsByStatus(@PathVariable Event.EventStatus status) {
        try {
            List<EventDTO> events = eventService.getEventsByStatus(status).stream().map(eventMapper::toDto).toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search/organizer/{organizerId}")
    public ResponseEntity<List<EventDTO>> getEventsByOrganizerId(@PathVariable Long organizerId) {
        try {
            List<EventDTO> events = eventService.getEventsByOrganizerId(organizerId).stream().map(eventMapper::toDto)
                    .toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search/capacity/{capacity}")
    public ResponseEntity<List<EventDTO>> getEventsByMaxCapacityGreaterThan(@PathVariable Integer capacity) {
        try {
            List<EventDTO> events = eventService.getEventsByMaxCapacityGreaterThan(capacity).stream()
                    .map(eventMapper::toDto).toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search/available")
    public ResponseEntity<List<EventDTO>> getAvailableEvents() {
        try {
            List<EventDTO> events = eventService.getAvailableEvents().stream().map(eventMapper::toDto).toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search/full")
    public ResponseEntity<List<EventDTO>> getFullEvents() {
        try {
            List<EventDTO> events = eventService.getFullEvents().stream().map(eventMapper::toDto).toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search/upcoming/{status}")
    public ResponseEntity<List<EventDTO>> getUpcomingEventsByStatus(@PathVariable Event.EventStatus status) {
        try {
            List<EventDTO> events = eventService.getUpcomingEventsByStatus(status).stream().map(eventMapper::toDto)
                    .toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search/keyword/{keyword}")
    public ResponseEntity<List<EventDTO>> getEventsByKeyword(@PathVariable String keyword) {
        try {
            List<EventDTO> events = eventService.getEventsByKeyword(keyword).stream().map(eventMapper::toDto).toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/province/id/{provinceId}")
    public ResponseEntity<List<EventDTO>> getEventsByProvinceId(@PathVariable Long provinceId) {
        try {
            List<EventDTO> events = eventService.getEventsByProvinceId(provinceId).stream().map(eventMapper::toDto)
                    .toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/province/name/{provinceName}")
    public ResponseEntity<List<EventDTO>> getEventsByProvinceName(@PathVariable String provinceName) {
        try {
            List<EventDTO> events = eventService.getEventsByProvinceName(provinceName).stream().map(eventMapper::toDto)
                    .toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/province/id/{provinceId}/paged")
    public ResponseEntity<Page<EventDTO>> getEventsByProvinceId(@PathVariable Long provinceId, Pageable pageable) {
        try {
            Page<EventDTO> events = eventService.getEventsByProvinceId(provinceId, pageable).map(eventMapper::toDto);
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/province/name/{provinceName}/paged")
    public ResponseEntity<Page<EventDTO>> getEventsByProvinceName(@PathVariable String provinceName,
            Pageable pageable) {
        try {
            Page<EventDTO> events = eventService.getEventsByProvinceName(provinceName, pageable)
                    .map(eventMapper::toDto);
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/province/name/{provinceName}/status/{status}")
    public ResponseEntity<List<EventDTO>> getEventsByProvinceNameAndStatus(
            @PathVariable String provinceName,
            @PathVariable Event.EventStatus status) {
        try {
            List<EventDTO> events = eventService.getEventsByProvinceNameAndStatus(provinceName, status).stream()
                    .map(eventMapper::toDto).toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/date-range")
    public ResponseEntity<List<EventDTO>> getActiveEventsInDateRange(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        try {
            LocalDateTime start = LocalDateTime.parse(startDate);
            LocalDateTime end = LocalDateTime.parse(endDate);
            List<EventDTO> events = eventService.getActiveEventsInDateRange(start, end).stream().map(eventMapper::toDto)
                    .toList();
            return new ResponseEntity<>(events, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/count/organizer/{organizerId}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<Long> countEventsByOrganizerId(@PathVariable Long organizerId) {
        try {
            Optional<Organizer> organizer = organizerService.getOrganizerById(organizerId);
            if (organizer.isPresent()) {
                long count = eventService.countEventsByOrganizer(organizer.get());
                return new ResponseEntity<>(count, HttpStatus.OK);
            } else {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/count/status/{status}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<Long> countEventsByStatus(@PathVariable Event.EventStatus status) {
        try {
            long count = eventService.countEventsByStatus(status);
            return new ResponseEntity<>(count, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/count/province/id/{provinceId}")
    public ResponseEntity<Long> countEventsByProvinceId(@PathVariable Long provinceId) {
        try {
            long count = eventService.countEventsByProvinceId(provinceId);
            return new ResponseEntity<>(count, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/count/province/name/{provinceName}")
    public ResponseEntity<Long> countEventsByProvinceName(@PathVariable String provinceName) {
        try {
            long count = eventService.countEventsByProvinceName(provinceName);
            return new ResponseEntity<>(count, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/exists/title/{title}")
    public ResponseEntity<Boolean> existsByTitle(@PathVariable String title) {
        try {
            boolean exists = eventService.existsByTitle(title);
            return new ResponseEntity<>(exists, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/exists/status/{status}")
    public ResponseEntity<Boolean> existsByStatus(@PathVariable Event.EventStatus status) {
        try {
            boolean exists = eventService.existsByStatus(status);
            return new ResponseEntity<>(exists, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/count")
    public ResponseEntity<Long> countAllEvents() {
        try {
            long count = eventService.countAllEvents();
            return new ResponseEntity<>(count, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
