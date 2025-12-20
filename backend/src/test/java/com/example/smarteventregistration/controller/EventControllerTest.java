package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.Location;
import com.example.smarteventregistration.entity.Organizer;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.EventRepository;
import com.example.smarteventregistration.repository.LocationRepository;
import com.example.smarteventregistration.repository.OrganizerRepository;
import com.example.smarteventregistration.repository.PersonRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class EventControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private OrganizerRepository organizerRepository;

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private Organizer testOrganizer;
    private Location testProvince;
    private Event testEvent;

    @BeforeEach
    public void setup() {
        eventRepository.deleteAll();
        organizerRepository.deleteAll();
        personRepository.deleteAll();
        locationRepository.deleteAll();

        // Create test data
        Person person = new Person();
        person.setFirstName("Test");
        person.setLastName("Organizer");
        person.setEmail("organizer@test.com");
        person.setPasswordHash("hash");
        person.setEnabled(true);
        person = personRepository.save(person);

        testOrganizer = new Organizer();
        testOrganizer.setPerson(person);
        testOrganizer.setOrganizationName("Test Organization");
        testOrganizer.setRole(Organizer.OrganizerRole.ORGANIZER);
        testOrganizer = organizerRepository.save(testOrganizer);

        testProvince = new Location();
        testProvince.setName("Kigali");
        testProvince.setCode("KG");
        testProvince.setLocationType(Location.LocationType.PROVINCE);
        testProvince = locationRepository.save(testProvince);

        testEvent = new Event();
        testEvent.setTitle("Test Event");
        testEvent.setDescription("Test Description");
        testEvent.setLocation("Kigali Convention Center");
        testEvent.setStartDateTime(LocalDateTime.now().plusDays(1));
        testEvent.setEndDateTime(LocalDateTime.now().plusDays(2));
        testEvent.setMaxCapacity(100);
        testEvent.setOrganizer(testOrganizer);
        testEvent.setStatus(Event.EventStatus.ACTIVE);
        testEvent = eventRepository.save(testEvent);
    }

    @Test
    public void testCreateEvent_Success() throws Exception {
        Event newEvent = new Event();
        newEvent.setTitle("New Test Event");
        newEvent.setDescription("New Description");
        newEvent.setLocation("New Location");
        newEvent.setStartDateTime(LocalDateTime.now().plusDays(5));
        newEvent.setEndDateTime(LocalDateTime.now().plusDays(6));
        newEvent.setMaxCapacity(50);
        newEvent.setOrganizer(testOrganizer);
        newEvent.setStatus(Event.EventStatus.DRAFT);

        mockMvc.perform(post("/api/events")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(newEvent)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("New Test Event"))
                .andExpect(jsonPath("$.id").exists());
    }

    @Test
    public void testGetAllEvents_Success() throws Exception {
        mockMvc.perform(get("/api/events"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].title").exists());
    }

    @Test
    public void testGetAllEventsPaged_Success() throws Exception {
        mockMvc.perform(get("/api/events/paged")
                .param("page", "0")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray())
                .andExpect(jsonPath("$.totalElements").exists());
    }

    @Test
    public void testGetEventById_Success() throws Exception {
        mockMvc.perform(get("/api/events/{id}", testEvent.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(testEvent.getId()))
                .andExpect(jsonPath("$.title").value("Test Event"));
    }

    @Test
    public void testGetEventById_NotFound() throws Exception {
        mockMvc.perform(get("/api/events/{id}", 99999L))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testUpdateEvent_Success() throws Exception {
        Event updatedEvent = new Event();
        updatedEvent.setTitle("Updated Event Title");
        updatedEvent.setDescription("Updated Description");
        updatedEvent.setLocation("Updated Location");
        updatedEvent.setStartDateTime(LocalDateTime.now().plusDays(10));
        updatedEvent.setEndDateTime(LocalDateTime.now().plusDays(11));
        updatedEvent.setMaxCapacity(200);
        updatedEvent.setOrganizer(testOrganizer);
        updatedEvent.setStatus(Event.EventStatus.ACTIVE);

        mockMvc.perform(put("/api/events/{id}", testEvent.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatedEvent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated Event Title"));
    }

    @Test
    public void testUpdateEvent_NotFound() throws Exception {
        Event updatedEvent = new Event();
        updatedEvent.setTitle("Updated Title");
        updatedEvent.setOrganizer(testOrganizer);

        mockMvc.perform(put("/api/events/{id}", 99999L)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatedEvent)))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testDeleteEvent_Success() throws Exception {
        mockMvc.perform(delete("/api/events/{id}", testEvent.getId()))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testDeleteEvent_NotFound() throws Exception {
        mockMvc.perform(delete("/api/events/{id}", 99999L))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetEventsByTitle_Success() throws Exception {
        mockMvc.perform(get("/api/events/search/title/{title}", "Test"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testGetEventsByLocation_Success() throws Exception {
        mockMvc.perform(get("/api/events/search/location/{location}", "Kigali"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testGetEventsByStatus_Success() throws Exception {
        mockMvc.perform(get("/api/events/search/status/{status}", "ACTIVE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testGetEventsByOrganizerId_Success() throws Exception {
        mockMvc.perform(get("/api/events/search/organizer/{organizerId}", testOrganizer.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testGetAvailableEvents_Success() throws Exception {
        mockMvc.perform(get("/api/events/search/available"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testGetEventsByProvinceName_Success() throws Exception {
        mockMvc.perform(get("/api/events/location/province/name/{provinceName}", "Kigali"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testCountEventsByStatus_Success() throws Exception {
        mockMvc.perform(get("/api/events/count/status/{status}", "ACTIVE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isNumber());
    }

    @Test
    public void testCountAllEvents_Success() throws Exception {
        mockMvc.perform(get("/api/events/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isNumber());
    }

    @Test
    public void testExistsByTitle_Success() throws Exception {
        mockMvc.perform(get("/api/events/exists/title/{title}", "Test Event"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isBoolean());
    }
}


