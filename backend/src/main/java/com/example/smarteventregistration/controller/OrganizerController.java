package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.OrganizerDTO;
import com.example.smarteventregistration.dto.dashboard.EventDashboardDTO;
import com.example.smarteventregistration.dto.dashboard.OrganizerSummaryDTO;
import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.Organizer;
import com.example.smarteventregistration.mapper.OrganizerMapper;
import com.example.smarteventregistration.repository.AttendanceRecordRepository;
import com.example.smarteventregistration.repository.RegistrationRepository;
import com.example.smarteventregistration.service.EventService;
import com.example.smarteventregistration.service.OrganizerService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/organizers")
@CrossOrigin(origins = "*")
public class OrganizerController {

    private final OrganizerService organizerService;
    private final EventService eventService;
    private final RegistrationRepository registrationRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final OrganizerMapper organizerMapper;

    public OrganizerController(OrganizerService organizerService,
                               EventService eventService,
                               RegistrationRepository registrationRepository,
                               AttendanceRecordRepository attendanceRecordRepository,
                               OrganizerMapper organizerMapper) {
        this.organizerService = organizerService;
        this.eventService = eventService;
        this.registrationRepository = registrationRepository;
        this.attendanceRecordRepository = attendanceRecordRepository;
        this.organizerMapper = organizerMapper;
    }

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<OrganizerDTO> create(@RequestBody Organizer organizer) {
        Organizer created = organizerService.createOrganizer(organizer);
        return new ResponseEntity<>(organizerMapper.toDto(created), HttpStatus.CREATED);
    }

    @PostMapping("/self-register")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<OrganizerDTO> selfRegister(Authentication authentication, @RequestBody Organizer organizer) {
        Organizer created = organizerService.createOrganizerForCurrentUser(authentication.getName(), organizer);
        return new ResponseEntity<>(organizerMapper.toDto(created), HttpStatus.CREATED);
    }

    @GetMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<List<OrganizerDTO>> list() {
        List<OrganizerDTO> dtos = organizerService.getAllOrganizers().stream()
                .map(organizerMapper::toDto)
                .toList();
        return new ResponseEntity<>(dtos, HttpStatus.OK);
    }

    @GetMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<OrganizerDTO> get(@PathVariable Long id) {
        Optional<Organizer> o = organizerService.getOrganizerById(id);
        return o.map(value -> new ResponseEntity<>(organizerMapper.toDto(value), HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<OrganizerDTO> update(@PathVariable Long id, @RequestBody Organizer organizerDetails) {
        try {
            Organizer updated = organizerService.updateOrganizer(id, organizerDetails);
            return new ResponseEntity<>(organizerMapper.toDto(updated), HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping("/{id}/dashboard/summary")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<OrganizerSummaryDTO> summary(@PathVariable Long id) {
        Optional<Organizer> opt = organizerService.getOrganizerById(id);
        if (opt.isEmpty()) return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        Organizer organizer = opt.get();
        List<Event> events = eventService.getEventsByOrganizerId(organizer.getId());

        OrganizerSummaryDTO s = new OrganizerSummaryDTO();
        s.organizerId = organizer.getId();
        s.organizerName = organizer.getPerson() != null ? organizer.getPerson().getFullName() : null;
        s.organizationName = organizer.getOrganizationName();
        s.totalEvents = events.size();
        s.activeEvents = events.stream().filter(e -> e.getStatus() == Event.EventStatus.ACTIVE).count();
        s.completedEvents = events.stream().filter(e -> e.getStatus() == Event.EventStatus.COMPLETED).count();
        s.totalRegistrations = events.stream().mapToLong(registrationRepository::countByEvent).sum();
        s.totalCheckedIn = events.stream().mapToLong(attendanceRecordRepository::countActiveAttendanceByEvent).sum();
        return new ResponseEntity<>(s, HttpStatus.OK);
    }

    @GetMapping("/{id}/dashboard/events")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<List<EventDashboardDTO>> eventsDashboard(@PathVariable Long id) {
        Optional<Organizer> opt = organizerService.getOrganizerById(id);
        if (opt.isEmpty()) return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        List<Event> events = eventService.getEventsByOrganizerId(opt.get().getId());
        List<EventDashboardDTO> rows = events.stream().map(e -> {
            EventDashboardDTO dto = new EventDashboardDTO();
            dto.eventId = e.getId();
            dto.title = e.getTitle();
            dto.startDateTime = e.getStartDateTime();
            dto.status = e.getStatus() != null ? e.getStatus().name() : null;
            dto.capacity = e.getMaxCapacity() != null ? e.getMaxCapacity() : 0;
            dto.currentRegistrations = e.getCurrentRegistrations() != null ? e.getCurrentRegistrations() : 0;
            dto.registrationsTotal = registrationRepository.countByEvent(e);
            dto.checkedInCount = attendanceRecordRepository.countActiveAttendanceByEvent(e);
            return dto;
        }).collect(Collectors.toList());
        return new ResponseEntity<>(rows, HttpStatus.OK);
    }
}


