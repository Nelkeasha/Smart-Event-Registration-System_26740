package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.entity.Location;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.LocationRepository;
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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class PersonControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private Person testPerson;
    private Location testProvince;
    private Location testVillage;

    @BeforeEach
    public void setup() {
        personRepository.deleteAll();
        locationRepository.deleteAll();

        // Create location hierarchy
        testProvince = new Location();
        testProvince.setName("Kigali");
        testProvince.setCode("KG");
        testProvince.setLocationType(Location.LocationType.PROVINCE);
        testProvince = locationRepository.save(testProvince);

        testVillage = new Location();
        testVillage.setName("Test Village");
        testVillage.setCode("TV001");
        testVillage.setLocationType(Location.LocationType.VILLAGE);
        testVillage.setParent(testProvince);
        testVillage = locationRepository.save(testVillage);

        // Create test person
        testPerson = new Person();
        testPerson.setFirstName("John");
        testPerson.setLastName("Doe");
        testPerson.setEmail("john.doe@test.com");
        testPerson.setPhoneNumber("+250788123456");
        testPerson.setPasswordHash("hash");
        testPerson.setGender(Person.Gender.MALE);
        testPerson.setLocation(testVillage);
        testPerson.setEnabled(true);
        testPerson = personRepository.save(testPerson);
    }

    @Test
    public void testCreatePerson_Success() throws Exception {
        Person newPerson = new Person();
        newPerson.setFirstName("Jane");
        newPerson.setLastName("Smith");
        newPerson.setEmail("jane.smith@test.com");
        newPerson.setPhoneNumber("+250788654321");
        newPerson.setPasswordHash("hash");
        newPerson.setGender(Person.Gender.FEMALE);
        newPerson.setLocation(testVillage);

        mockMvc.perform(post("/api/persons")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(newPerson)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.firstName").value("Jane"))
                .andExpect(jsonPath("$.id").exists());
    }

    @Test
    public void testGetAllPersons_Success() throws Exception {
        mockMvc.perform(get("/api/persons"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].id").exists());
    }

    @Test
    public void testGetAllPersonsPaged_Success() throws Exception {
        mockMvc.perform(get("/api/persons/paged")
                .param("page", "0")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray());
    }

    @Test
    public void testGetPersonById_Success() throws Exception {
        mockMvc.perform(get("/api/persons/{id}", testPerson.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(testPerson.getId()))
                .andExpect(jsonPath("$.firstName").value("John"));
    }

    @Test
    public void testGetPersonById_NotFound() throws Exception {
        mockMvc.perform(get("/api/persons/{id}", 99999L))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testGetPersonByEmail_Success() throws Exception {
        mockMvc.perform(get("/api/persons/email/{email}", testPerson.getEmail()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(testPerson.getEmail()));
    }

    @Test
    public void testUpdatePerson_Success() throws Exception {
        Person updatedPerson = new Person();
        updatedPerson.setFirstName("John Updated");
        updatedPerson.setLastName("Doe Updated");
        updatedPerson.setEmail(testPerson.getEmail());
        updatedPerson.setPhoneNumber("+250788999999");
        updatedPerson.setLocation(testVillage);

        mockMvc.perform(put("/api/persons/{id}", testPerson.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(updatedPerson)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("John Updated"));
    }

    @Test
    public void testDeletePerson_Success() throws Exception {
        mockMvc.perform(delete("/api/persons/{id}", testPerson.getId()))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testGetPersonsByFirstName_Success() throws Exception {
        mockMvc.perform(get("/api/persons/search/firstname/{firstName}", "John"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testGetPersonsByGender_Success() throws Exception {
        mockMvc.perform(get("/api/persons/search/gender/{gender}", "MALE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testGetPersonsByProvinceName_Success() throws Exception {
        mockMvc.perform(get("/api/persons/location/province/name/{provinceName}", "Kigali"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testGetPersonsByProvinceId_Success() throws Exception {
        mockMvc.perform(get("/api/persons/location/province/id/{provinceId}", testProvince.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testGetPersonsByProvinceNameAndGender_Success() throws Exception {
        mockMvc.perform(get("/api/persons/location/province/name/{provinceName}/gender/{gender}", "Kigali", "MALE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray());
    }

    @Test
    public void testCountPersonsByProvinceName_Success() throws Exception {
        mockMvc.perform(get("/api/persons/count/province/name/{provinceName}", "Kigali"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isNumber());
    }

    @Test
    public void testExistsByEmail_Success() throws Exception {
        mockMvc.perform(get("/api/persons/exists/email/{email}", testPerson.getEmail()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isBoolean())
                .andExpect(jsonPath("$").value(true));
    }

    @Test
    public void testCountAllPersons_Success() throws Exception {
        mockMvc.perform(get("/api/persons/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isNumber());
    }
}


