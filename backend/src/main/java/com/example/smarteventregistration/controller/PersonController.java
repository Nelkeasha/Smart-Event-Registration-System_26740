package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.PersonDTO;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.service.PersonService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/persons")
@CrossOrigin(origins = "*")
public class PersonController {

    @Autowired
    private PersonService personService;

    // Basic CRUD operations
    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<PersonDTO> createPerson(@RequestBody Person person) {
        try {
            Person createdPerson = personService.createPerson(person);
            return new ResponseEntity<>(PersonDTO.fromEntity(createdPerson), HttpStatus.CREATED);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<List<PersonDTO>> getAllPersons() {
        try {
            List<Person> persons = personService.getAllPersons();
            return new ResponseEntity<>(persons.stream().map(PersonDTO::fromEntity).toList(), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/paged")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<Page<PersonDTO>> getAllPersons(Pageable pageable) {
        try {
            Page<PersonDTO> persons = personService.getAllPersons(pageable).map(PersonDTO::fromEntity);
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/sorted")
    public ResponseEntity<List<PersonDTO>> getAllPersonsSorted() {
        try {
            List<PersonDTO> persons = personService.getPersonsOrderedByFirstName().stream().map(PersonDTO::fromEntity)
                    .toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN') or (authentication.name == @personService.getPersonById(#id).orElse(null)?.email)")
    public ResponseEntity<PersonDTO> getPersonById(@PathVariable Long id) {
        Optional<Person> person = personService.getPersonById(id);
        return person.map(value -> new ResponseEntity<>(PersonDTO.fromEntity(value), HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<PersonDTO> getPersonByEmail(@PathVariable String email) {
        Optional<Person> person = personService.getPersonByEmail(email);
        return person.map(value -> new ResponseEntity<>(PersonDTO.fromEntity(value), HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ORG_ADMIN', 'SYSTEM_ADMIN') or (authentication.name == @personService.getPersonById(#id).orElse(null)?.email)")
    public ResponseEntity<PersonDTO> updatePerson(@PathVariable Long id, @RequestBody Person personDetails) {
        try {
            Person updatedPerson = personService.updatePerson(id, personDetails);
            return new ResponseEntity<>(PersonDTO.fromEntity(updatedPerson), HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('SYSTEM_ADMIN')")
    public ResponseEntity<HttpStatus> deletePerson(@PathVariable Long id) {
        try {
            personService.deletePerson(id);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Search and filter operations
    @GetMapping("/search/firstname/{firstName}")
    public ResponseEntity<List<PersonDTO>> getPersonsByFirstName(@PathVariable String firstName) {
        try {
            List<PersonDTO> persons = personService.getPersonsByFirstName(firstName).stream().map(PersonDTO::fromEntity)
                    .toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search/lastname/{lastName}")
    public ResponseEntity<List<PersonDTO>> getPersonsByLastName(@PathVariable String lastName) {
        try {
            List<PersonDTO> persons = personService.getPersonsByLastName(lastName).stream().map(PersonDTO::fromEntity)
                    .toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search/gender/{gender}")
    public ResponseEntity<List<PersonDTO>> getPersonsByGender(@PathVariable Person.Gender gender) {
        try {
            List<PersonDTO> persons = personService.getPersonsByGender(gender).stream().map(PersonDTO::fromEntity)
                    .toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search/phone/{phoneNumber}")
    public ResponseEntity<List<PersonDTO>> getPersonsByPhoneNumber(@PathVariable String phoneNumber) {
        try {
            List<PersonDTO> persons = personService.getPersonsByPhoneNumber(phoneNumber).stream()
                    .map(PersonDTO::fromEntity).toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/search/nationalid/{nationalId}")
    public ResponseEntity<List<PersonDTO>> getPersonsByNationalId(@PathVariable String nationalId) {
        try {
            List<PersonDTO> persons = personService.getPersonsByNationalId(nationalId).stream()
                    .map(PersonDTO::fromEntity).toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Location-based queries (Key requirement for midterm)
    @GetMapping("/location/province/id/{provinceId}")
    public ResponseEntity<List<PersonDTO>> getPersonsByProvinceId(@PathVariable Long provinceId) {
        try {
            List<PersonDTO> persons = personService.getPersonsByProvinceId(provinceId).stream()
                    .map(PersonDTO::fromEntity).toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/province/name/{provinceName}")
    public ResponseEntity<List<PersonDTO>> getPersonsByProvinceName(@PathVariable String provinceName) {
        try {
            List<PersonDTO> persons = personService.getPersonsByProvinceName(provinceName).stream()
                    .map(PersonDTO::fromEntity).toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/province/id/{provinceId}/paged")
    public ResponseEntity<Page<PersonDTO>> getPersonsByProvinceId(@PathVariable Long provinceId, Pageable pageable) {
        try {
            Page<PersonDTO> persons = personService.getPersonsByProvinceId(provinceId, pageable)
                    .map(PersonDTO::fromEntity);
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/province/name/{provinceName}/paged")
    public ResponseEntity<Page<PersonDTO>> getPersonsByProvinceName(@PathVariable String provinceName,
            Pageable pageable) {
        try {
            Page<PersonDTO> persons = personService.getPersonsByProvinceName(provinceName, pageable)
                    .map(PersonDTO::fromEntity);
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/district/id/{districtId}")
    public ResponseEntity<List<PersonDTO>> getPersonsByDistrictId(@PathVariable Long districtId) {
        try {
            List<PersonDTO> persons = personService.getPersonsByDistrictId(districtId).stream()
                    .map(PersonDTO::fromEntity).toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/district/name/{districtName}")
    public ResponseEntity<List<PersonDTO>> getPersonsByDistrictName(@PathVariable String districtName) {
        try {
            List<PersonDTO> persons = personService.getPersonsByDistrictName(districtName).stream()
                    .map(PersonDTO::fromEntity).toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/sector/id/{sectorId}")
    public ResponseEntity<List<PersonDTO>> getPersonsBySectorId(@PathVariable Long sectorId) {
        try {
            List<PersonDTO> persons = personService.getPersonsBySectorId(sectorId).stream().map(PersonDTO::fromEntity)
                    .toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/sector/name/{sectorName}")
    public ResponseEntity<List<PersonDTO>> getPersonsBySectorName(@PathVariable String sectorName) {
        try {
            List<PersonDTO> persons = personService.getPersonsBySectorName(sectorName).stream()
                    .map(PersonDTO::fromEntity).toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/cell/id/{cellId}")
    public ResponseEntity<List<PersonDTO>> getPersonsByCellId(@PathVariable Long cellId) {
        try {
            List<PersonDTO> persons = personService.getPersonsByCellId(cellId).stream().map(PersonDTO::fromEntity)
                    .toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/location/cell/name/{cellName}")
    public ResponseEntity<List<PersonDTO>> getPersonsByCellName(@PathVariable String cellName) {
        try {
            List<PersonDTO> persons = personService.getPersonsByCellName(cellName).stream().map(PersonDTO::fromEntity)
                    .toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Complex location-based queries
    @GetMapping("/location/province/name/{provinceName}/gender/{gender}")
    public ResponseEntity<List<PersonDTO>> getPersonsByProvinceNameAndGender(
            @PathVariable String provinceName,
            @PathVariable Person.Gender gender) {
        try {
            List<PersonDTO> persons = personService.getPersonsByProvinceNameAndGender(provinceName, gender).stream()
                    .map(PersonDTO::fromEntity).toList();
            return new ResponseEntity<>(persons, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Count operations
    @GetMapping("/count")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<Long> countAllPersons() {
        try {
            long count = personService.countAllPersons();
            return new ResponseEntity<>(count, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/count/province/id/{provinceId}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<Long> countPersonsByProvinceId(@PathVariable Long provinceId) {
        try {
            long count = personService.countPersonsByProvinceId(provinceId);
            return new ResponseEntity<>(count, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/count/province/name/{provinceName}")
    @org.springframework.security.access.prepost.PreAuthorize("hasAnyRole('EVENT_ORGANIZER', 'ORG_ADMIN', 'SYSTEM_ADMIN')")
    public ResponseEntity<Long> countPersonsByProvinceName(@PathVariable String provinceName) {
        try {
            long count = personService.countPersonsByProvinceName(provinceName);
            return new ResponseEntity<>(count, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Exists checks
    @GetMapping("/exists/email/{email}")
    public ResponseEntity<Boolean> existsByEmail(@PathVariable String email) {
        try {
            boolean exists = personService.existsByEmail(email);
            return new ResponseEntity<>(exists, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/exists/phone/{phoneNumber}")
    public ResponseEntity<Boolean> existsByPhoneNumber(@PathVariable String phoneNumber) {
        try {
            boolean exists = personService.existsByPhoneNumber(phoneNumber);
            return new ResponseEntity<>(exists, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/exists/nationalid/{nationalId}")
    public ResponseEntity<Boolean> existsByNationalId(@PathVariable String nationalId) {
        try {
            boolean exists = personService.existsByNationalId(nationalId);
            return new ResponseEntity<>(exists, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
