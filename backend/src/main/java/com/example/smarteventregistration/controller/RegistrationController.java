package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.AttendanceRecordDTO;
import com.example.smarteventregistration.dto.RegistrationDTO;
import com.example.smarteventregistration.mapper.AttendanceRecordMapper;
import com.example.smarteventregistration.mapper.RegistrationMapper;
import com.example.smarteventregistration.entity.AttendanceRecord;
import com.example.smarteventregistration.entity.Registration;
import com.example.smarteventregistration.service.RegistrationService;
import com.example.smarteventregistration.repository.PersonRepository;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/registrations")
@CrossOrigin(origins = "*")
public class RegistrationController {

    private final RegistrationService registrationService;
    private final RegistrationMapper registrationMapper;
    private final AttendanceRecordMapper attendanceRecordMapper;
    private final PersonRepository personRepository;

    public RegistrationController(RegistrationService registrationService, RegistrationMapper registrationMapper,
            AttendanceRecordMapper attendanceRecordMapper, PersonRepository personRepository) {
        this.registrationService = registrationService;
        this.registrationMapper = registrationMapper;
        this.attendanceRecordMapper = attendanceRecordMapper;
        this.personRepository = personRepository;
    }

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ATTENDEE', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<RegistrationDTO> create(@RequestBody Registration registration) {
        try {
            Registration created = registrationService.createRegistration(registration);
            return new ResponseEntity<>(registrationMapper.toDto(created), HttpStatus.CREATED);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<?> list() {
        return new ResponseEntity<>(registrationService.getAllRegistrations()
                .stream()
                .map(registrationMapper::toDto)
                .toList(), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<RegistrationDTO> get(@PathVariable Long id) {
        return registrationService.getRegistrationById(id)
                .map(registrationMapper::toDto)
                .map(dto -> new ResponseEntity<>(dto, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/attendee/{attendeeId}")
    public ResponseEntity<java.util.List<RegistrationDTO>> getByAttendee(@PathVariable Long attendeeId) {
        return new ResponseEntity<>(registrationService.getRegistrationsByAttendeeId(attendeeId)
                .stream()
                .map(registrationMapper::toDto)
                .toList(), HttpStatus.OK);
    }

    @GetMapping("/attendee/{attendeeId}/paged")
    public ResponseEntity<org.springframework.data.domain.Page<RegistrationDTO>> getByAttendeePaged(
            @PathVariable Long attendeeId,
            org.springframework.data.domain.Pageable pageable) {
        try {
            com.example.smarteventregistration.entity.Person attendee = personRepository
                    .findById(attendeeId)
                    .orElseThrow(() -> new RuntimeException("Attendee not found"));
            org.springframework.data.domain.Page<RegistrationDTO> page = registrationService
                    .getRegistrationsByAttendee(attendee, pageable)
                    .map(registrationMapper::toDto);
            return new ResponseEntity<>(page, HttpStatus.OK);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping("/{id}/qr/issue")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ATTENDEE', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<RegistrationDTO> issueQr(@PathVariable Long id, org.springframework.security.core.Authentication authentication) {
        try {
            Registration registration = registrationService.getRegistrationById(id)
                    .orElseThrow(() -> new RuntimeException("Registration not found"));
            
            // If user is ATTENDEE, verify they own this registration
            if (authentication != null) {
                String userEmail = authentication.getName();
                boolean isAttendee = authentication.getAuthorities().stream()
                        .anyMatch(a -> a.getAuthority().equals("ROLE_ATTENDEE"));
                if (isAttendee) {
                    // Check ownership by email match
                    boolean ownsRegistration = (registration.getAttendee() != null && 
                                              registration.getAttendee().getEmail() != null &&
                                              registration.getAttendee().getEmail().equals(userEmail)) ||
                                             (registration.getAttendeeEmail() != null &&
                                              registration.getAttendeeEmail().equals(userEmail));
                    if (!ownsRegistration) {
                        return new ResponseEntity<>(HttpStatus.FORBIDDEN);
                    }
                }
            }
            
            return new ResponseEntity<>(registrationMapper.toDto(registrationService.issueQr(id)), HttpStatus.OK);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping("/{id}/qr/revoke")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<RegistrationDTO> revokeQr(@PathVariable Long id) {
        try {
            return new ResponseEntity<>(registrationMapper.toDto(registrationService.revokeQr(id)), HttpStatus.OK);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    public static class CheckInRequest {
        public AttendanceRecord.Method method;
        public String scannerId;
        public String scannerLocation;
        public Long checkedInByPersonId;
    }

    @PostMapping("/{id}/check-in")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SCANNER_OPERATOR', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<AttendanceRecordDTO> checkIn(@PathVariable Long id, @RequestBody CheckInRequest req) {
        try {
            AttendanceRecord record = registrationService.checkIn(id,
                    req.method != null ? req.method : AttendanceRecord.Method.QR_CODE,
                    req.scannerId,
                    req.scannerLocation,
                    req.checkedInByPersonId);
            return new ResponseEntity<>(attendanceRecordMapper.toDto(record), HttpStatus.OK);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/validate/hash/{hash}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SCANNER_OPERATOR', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<RegistrationDTO> validateByHash(@PathVariable String hash) {
        try {
            return new ResponseEntity<>(registrationMapper.toDto(registrationService.validateByQrHash(hash)),
                    HttpStatus.OK);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping("/validate/payload/{payload}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('SCANNER_OPERATOR', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<RegistrationDTO> validateByPayload(@PathVariable String payload) {
        try {
            return new ResponseEntity<>(registrationMapper.toDto(registrationService.validateByQrPayload(payload)),
                    HttpStatus.OK);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping(value = "/{id}/qr.png")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ATTENDEE', 'EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<byte[]> qrPng(@PathVariable Long id, @RequestParam(defaultValue = "256") int size, 
                                        org.springframework.security.core.Authentication authentication) {
        try {
            Registration registration = registrationService.getRegistrationById(id)
                    .orElseThrow(() -> new RuntimeException("Registration not found"));
            
            // If user is ATTENDEE, verify they own this registration
            if (authentication != null) {
                String userEmail = authentication.getName();
                boolean isAttendee = authentication.getAuthorities().stream()
                        .anyMatch(a -> a.getAuthority().equals("ROLE_ATTENDEE"));
                if (isAttendee) {
                    // Check ownership by email match
                    boolean ownsRegistration = (registration.getAttendee() != null && 
                                              registration.getAttendee().getEmail() != null &&
                                              registration.getAttendee().getEmail().equals(userEmail)) ||
                                             (registration.getAttendeeEmail() != null &&
                                              registration.getAttendeeEmail().equals(userEmail));
                    if (!ownsRegistration) {
                        return new ResponseEntity<>(HttpStatus.FORBIDDEN);
                    }
                }
            }
            
            byte[] png = registrationService.getQrPng(id, size);
            HttpHeaders headers = new HttpHeaders();
            headers.add("Content-Type", "image/png");
            headers.add("Cache-Control", "no-store");
            return new ResponseEntity<>(png, headers, HttpStatus.OK);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping("/count")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<Long> countAllRegistrations() {
        try {
            long count = registrationService.countAllRegistrations();
            return new ResponseEntity<>(count, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/check/{eventId}/{attendeeId}")
    @org.springframework.security.access.prepost.PreAuthorize("isAuthenticated()")
    public ResponseEntity<Boolean> checkRegistration(@PathVariable Long eventId, @PathVariable Long attendeeId) {
        try {
            boolean isRegistered = registrationService.isUserRegisteredForEvent(eventId, attendeeId);
            return new ResponseEntity<>(isRegistered, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(false, HttpStatus.OK);
        }
    }
}
