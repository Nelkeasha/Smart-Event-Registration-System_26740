package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.Organizer;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.EventRepository;
import com.example.smarteventregistration.repository.OrganizerRepository;
import com.example.smarteventregistration.repository.PersonRepository;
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
public class OrganizerControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private OrganizerRepository organizerRepository;

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private Organizer testOrganizer;
    private Event testEvent;

    @BeforeEach
    public void setup() {
        eventRepository.deleteAll();
        organizerRepository.deleteAll();
        personRepository.deleteAll();

        // Create person
        Person person = new Person();
        person.setFirstName("Organizer");
        person.setLastName("Test");
        person.setEmail("organizer@test.com");
        person.setPasswordHash("hash");
        person.setEnabled(true);
        person = personRepository.save(person);

        // Create organizer
        testOrganizer = new Organizer();
        testOrganizer.setPerson(person);
        testOrganizer.setOrganizationName("Test Organization");
        testOrganizer.setDescription("Test Description");
        testOrganizer.setRole(Organizer.OrganizerRole.ORGANIZER);
        testOrganizer = organizerRepository.save(testOrganizer);

        // Create event
        testEvent = new Event();
        testEvent.setTitle("Test Event");
        testEvent.setDescription("Test Description");
        testEvent.setLocation("Test Location");
        testEvent.setStartDateTime(LocalDateTime.now().plusDays(1));
        testEvent.setEndDateTime(LocalDateTime.now().plusDays(2));
        testEvent.setMaxCapacity(100);
        testEvent.setOrganizer(testOrganizer);
        testEvent.setStatus(Event.EventStatus.ACTIVE);
        testEvent = eventRepository.save(testEvent);
    }

    @Test
    public void testCreateOrganizer_Success() throws Exception {
        Person newPerson = new Person();
        newPerson.setFirstName("New");
        newPerson.setLastName("Organizer");
        newPerson.setEmail("new.organizer@test.com");
        newPerson.setPasswordHash("hash");
        newPerson.setEnabled(true);
        newPerson = personRepository.save(newPerson);

        Organizer newOrganizer = new Organizer();
        newOrganizer.setPerson(newPerson);
        newOrganizer.setOrganizationName("New Organization");
        newOrganizer.setRole(Organizer.OrganizerRole.ORGANIZER);

        mockMvc.perform(post("/api/organizers")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(newOrganizer)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.organizationName").value("New Organization"));
    }

    @Test
    public void testGetAllOrganizers_Success() throws Exception {
        mockMvc.perform(get("/api/organizers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].id").exists());
    }

    @Test
    public void testGetOrganizerById_Success() throws Exception {
        mockMvc.perform(get("/api/organizers/{id}", testOrganizer.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(testOrganizer.getId()))
                .andExpect(jsonPath("$.organizationName").value("Test Organization"));
    }

    @Test
    public void testGetOrganizerById_NotFound() throws Exception {
        mockMvc.perform(get("/api/organizers/{id}", 99999L))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetOrganizerSummary_Success() throws Exception {
        mockMvc.perform(get("/api/organizers/{id}/dashboard/summary", testOrganizer.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.organizerId").value(testOrganizer.getId()))
                .andExpect(jsonPath("$.totalEvents").exists())
                .andExpect(jsonPath("$.totalRegistrations").exists());
    }

    @Test
    public void testGetOrganizerSummary_NotFound() throws Exception {
        mockMvc.perform(get("/api/organizers/{id}/dashboard/summary", 99999L))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetOrganizerEventsDashboard_Success() throws Exception {
        mockMvc.perform(get("/api/organizers/{id}/dashboard/events", testOrganizer.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].eventId").exists());
    }

    @Test
    public void testGetOrganizerEventsDashboard_NotFound() throws Exception {
        mockMvc.perform(get("/api/organizers/{id}/dashboard/events", 99999L))
                .andExpect(status().isNotFound());
    }
}


