package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.entity.*;
import com.example.smarteventregistration.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class RegistrationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private RegistrationRepository registrationRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private OrganizerRepository organizerRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private Event testEvent;
    private Person testAttendee;
    private Registration testRegistration;

    @BeforeEach
    public void setup() {
        registrationRepository.deleteAll();
        eventRepository.deleteAll();
        organizerRepository.deleteAll();
        personRepository.deleteAll();
        locationRepository.deleteAll();

        // Create organizer
        Person organizerPerson = new Person();
        organizerPerson.setFirstName("Organizer");
        organizerPerson.setLastName("Test");
        organizerPerson.setEmail("organizer@test.com");
        organizerPerson.setPasswordHash("hash");
        organizerPerson.setEnabled(true);
        organizerPerson = personRepository.save(organizerPerson);

        Organizer organizer = new Organizer();
        organizer.setPerson(organizerPerson);
        organizer.setOrganizationName("Test Org");
        organizer.setRole(Organizer.OrganizerRole.ORGANIZER);
        organizer = organizerRepository.save(organizer);

        // Create event
        testEvent = new Event();
        testEvent.setTitle("Test Event");
        testEvent.setDescription("Test Description");
        testEvent.setLocation("Test Location");
        testEvent.setStartDateTime(LocalDateTime.now().plusDays(1));
        testEvent.setEndDateTime(LocalDateTime.now().plusDays(2));
        testEvent.setMaxCapacity(100);
        testEvent.setOrganizer(organizer);
        testEvent.setStatus(Event.EventStatus.ACTIVE);
        testEvent = eventRepository.save(testEvent);

        // Create attendee
        testAttendee = new Person();
        testAttendee.setFirstName("Attendee");
        testAttendee.setLastName("Test");
        testAttendee.setEmail("attendee@test.com");
        testAttendee.setPasswordHash("hash");
        testAttendee.setEnabled(true);
        testAttendee = personRepository.save(testAttendee);

        // Create registration
        testRegistration = new Registration();
        testRegistration.setEvent(testEvent);
        testRegistration.setAttendee(testAttendee);
        testRegistration.setAttendeeName(testAttendee.getFirstName() + " " + testAttendee.getLastName());
        testRegistration.setAttendeeEmail(testAttendee.getEmail());
        testRegistration.setStatus(Registration.RegistrationStatus.CONFIRMED);
        testRegistration = registrationRepository.save(testRegistration);
    }

    @Test
    public void testCreateRegistration_Success() throws Exception {
        Registration newRegistration = new Registration();
        newRegistration.setEvent(testEvent);
        newRegistration.setAttendee(testAttendee);
        newRegistration.setAttendeeName(testAttendee.getFirstName() + " " + testAttendee.getLastName());
        newRegistration.setAttendeeEmail(testAttendee.getEmail());
        newRegistration.setStatus(Registration.RegistrationStatus.PENDING);

        mockMvc.perform(post("/api/registrations")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(newRegistration)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists());
    }

    @Test
    public void testGetAllRegistrations_Success() throws Exception {
        mockMvc.perform(get("/api/registrations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testGetRegistrationById_Success() throws Exception {
        mockMvc.perform(get("/api/registrations/{id}", testRegistration.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(testRegistration.getId()));
    }

    @Test
    public void testGetRegistrationById_NotFound() throws Exception {
        mockMvc.perform(get("/api/registrations/{id}", 99999L))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetRegistrationsByAttendee_Success() throws Exception {
        mockMvc.perform(get("/api/registrations/attendee/{attendeeId}", testAttendee.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testIssueQr_Success() throws Exception {
        mockMvc.perform(post("/api/registrations/{id}/qr/issue", testRegistration.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.qrCodeHash").exists());
    }

    @Test
    public void testIssueQr_NotFound() throws Exception {
        mockMvc.perform(post("/api/registrations/{id}/qr/issue", 99999L))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testRevokeQr_Success() throws Exception {
        // First issue QR
        registrationRepository.findById(testRegistration.getId()).ifPresent(reg -> {
            reg.setQrCodeHash("test-hash");
            registrationRepository.save(reg);
        });

        mockMvc.perform(post("/api/registrations/{id}/qr/revoke", testRegistration.getId()))
                .andExpect(status().isOk());
    }

    @Test
    public void testCheckIn_Success() throws Exception {
        // Issue QR first
        registrationRepository.findById(testRegistration.getId()).ifPresent(reg -> {
            reg.setQrCodeHash("test-hash");
            registrationRepository.save(reg);
        });

        RegistrationController.CheckInRequest checkInRequest = new RegistrationController.CheckInRequest();
        checkInRequest.method = AttendanceRecord.Method.QR_CODE;
        checkInRequest.scannerId = "scanner-1";
        checkInRequest.scannerLocation = "Main Entrance";
        checkInRequest.checkedInByPersonId = testAttendee.getId();

        mockMvc.perform(post("/api/registrations/{id}/check-in", testRegistration.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(checkInRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.checkInTime").exists());
    }

    @Test
    public void testValidateByHash_Success() throws Exception {
        // Set QR hash
        registrationRepository.findById(testRegistration.getId()).ifPresent(reg -> {
            reg.setQrCodeHash("test-hash-123");
            registrationRepository.save(reg);
        });

        mockMvc.perform(get("/api/registrations/validate/hash/{hash}", "test-hash-123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(testRegistration.getId()));
    }

    @Test
    public void testValidateByHash_NotFound() throws Exception {
        mockMvc.perform(get("/api/registrations/validate/hash/{hash}", "invalid-hash"))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetQrPng_Success() throws Exception {
        // Issue QR first
        registrationRepository.findById(testRegistration.getId()).ifPresent(reg -> {
            reg.setQrCodeHash("test-hash");
            registrationRepository.save(reg);
        });

        mockMvc.perform(get("/api/registrations/{id}/qr.png", testRegistration.getId())
                .param("size", "256"))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/png"));
    }

    @Test
    public void testCountAllRegistrations_Success() throws Exception {
        mockMvc.perform(get("/api/registrations/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isNumber());
    }
}

