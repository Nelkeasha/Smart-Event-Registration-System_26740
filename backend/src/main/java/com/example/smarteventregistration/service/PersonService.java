package com.example.smarteventregistration.service;

import com.example.smarteventregistration.entity.Location;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.PersonRepository;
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
public class PersonService {

    @Autowired
    private PersonRepository personRepository;

    // Create
    public Person createPerson(Person person) {
        return personRepository.save(person);
    }

    // Read
    public List<Person> getAllPersons() {
        return personRepository.findAll();
    }

    public Optional<Person> getPersonById(Long id) {
        return personRepository.findById(id);
    }

    public Optional<Person> getPersonByEmail(String email) {
        return personRepository.findByEmail(email);
    }

    public List<Person> getPersonsByFirstName(String firstName) {
        return personRepository.findByFirstNameContainingIgnoreCase(firstName);
    }

    public List<Person> getPersonsByLastName(String lastName) {
        return personRepository.findByLastNameContainingIgnoreCase(lastName);
    }

    public List<Person> getPersonsByLocation(Location location) {
        return personRepository.findByLocation(location);
    }

    public List<Person> getPersonsByGender(Person.Gender gender) {
        return personRepository.findByGender(gender);
    }

    public List<Person> getPersonsByPhoneNumber(String phoneNumber) {
        return personRepository.findByPhoneNumber(phoneNumber);
    }

    public List<Person> getPersonsByNationalId(String nationalId) {
        return personRepository.findByNationalId(nationalId);
    }

    public List<Person> getPersonsByDateOfBirthBetween(LocalDateTime startDate, LocalDateTime endDate) {
        return personRepository.findByDateOfBirthBetween(startDate, endDate);
    }

    public List<Person> getPersonsByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate) {
        return personRepository.findByCreatedAtBetween(startDate, endDate);
    }

    public Page<Person> getAllPersons(Pageable pageable) {
        return personRepository.findAll(pageable);
    }

    public Page<Person> getPersonsByLocation(Location location, Pageable pageable) {
        return personRepository.findByLocation(location, pageable);
    }

    public Page<Person> getPersonsByGender(Person.Gender gender, Pageable pageable) {
        return personRepository.findByGender(gender, pageable);
    }

    public Page<Person> getPersonsByFirstName(String firstName, Pageable pageable) {
        return personRepository.findByFirstNameContainingIgnoreCase(firstName, pageable);
    }

    public Page<Person> getPersonsByLastName(String lastName, Pageable pageable) {
        return personRepository.findByLastNameContainingIgnoreCase(lastName, pageable);
    }

    public List<Person> getPersonsOrderedByFirstName() {
        return personRepository.findAllByOrderByFirstNameAsc();
    }

    public List<Person> getPersonsOrderedByLastName() {
        return personRepository.findAllByOrderByLastNameAsc();
    }

    public List<Person> getPersonsOrderedByCreatedAt() {
        return personRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Person> getPersonsByLocationOrderedByFirstName(Location location) {
        return personRepository.findByLocationOrderByFirstNameAsc(location);
    }

    public List<Person> getPersonsByGenderOrderedByFirstName(Person.Gender gender) {
        return personRepository.findByGenderOrderByFirstNameAsc(gender);
    }

    // Update
    public Person updatePerson(Long id, Person personDetails) {
        Person person = personRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Person not found with id: " + id));

        person.setFirstName(personDetails.getFirstName());
        person.setLastName(personDetails.getLastName());
        person.setEmail(personDetails.getEmail());
        person.setPhoneNumber(personDetails.getPhoneNumber());
        person.setLocation(personDetails.getLocation());
        person.setDateOfBirth(personDetails.getDateOfBirth());
        person.setGender(personDetails.getGender());
        person.setNationalId(personDetails.getNationalId());

        return personRepository.save(person);
    }

    // Delete
    public void deletePerson(Long id) {
        if (!personRepository.existsById(id)) {
            throw new RuntimeException("Person not found with id: " + id);
        }
        personRepository.deleteById(id);
    }

    // Exists checks
    public boolean existsByEmail(String email) {
        return personRepository.existsByEmail(email);
    }

    public boolean existsByPhoneNumber(String phoneNumber) {
        return personRepository.existsByPhoneNumber(phoneNumber);
    }

    public boolean existsByNationalId(String nationalId) {
        return personRepository.existsByNationalId(nationalId);
    }

    public boolean existsByLocation(Location location) {
        return personRepository.existsByLocation(location);
    }

    public boolean existsByGender(Person.Gender gender) {
        return personRepository.existsByGender(gender);
    }

    // Location-based queries
    public List<Person> getPersonsByProvinceId(Long provinceId) {
        return personRepository.findByProvinceId(provinceId);
    }

    public List<Person> getPersonsByProvinceName(String provinceName) {
        return personRepository.findByProvinceName(provinceName);
    }

    public List<Person> getPersonsByDistrictId(Long districtId) {
        return personRepository.findByDistrictId(districtId);
    }

    public List<Person> getPersonsByDistrictName(String districtName) {
        return personRepository.findByDistrictName(districtName);
    }

    public List<Person> getPersonsBySectorId(Long sectorId) {
        return personRepository.findBySectorId(sectorId);
    }

    public List<Person> getPersonsBySectorName(String sectorName) {
        return personRepository.findBySectorName(sectorName);
    }

    public List<Person> getPersonsByCellId(Long cellId) {
        return personRepository.findByCellId(cellId);
    }

    public List<Person> getPersonsByCellName(String cellName) {
        return personRepository.findByCellName(cellName);
    }

    public Page<Person> getPersonsByProvinceId(Long provinceId, Pageable pageable) {
        return personRepository.findByProvinceId(provinceId, pageable);
    }

    public Page<Person> getPersonsByProvinceName(String provinceName, Pageable pageable) {
        return personRepository.findByProvinceName(provinceName, pageable);
    }

    // Complex location-based queries
    public List<Person> getPersonsByProvinceNameAndGender(String provinceName, Person.Gender gender) {
        return personRepository.findByProvinceNameAndGender(provinceName, gender);
    }

    public long countPersonsByProvinceId(Long provinceId) {
        return personRepository.countByProvinceId(provinceId);
    }

    public long countPersonsByProvinceName(String provinceName) {
        return personRepository.countByProvinceName(provinceName);
    }

    public long countAllPersons() {
        return personRepository.count();
    }

    @Autowired
    private com.example.smarteventregistration.repository.VerificationTokenRepository tokenRepository;

    @Autowired
    private EmailService emailService;

    public void createVerificationToken(Person person, String token) {
        com.example.smarteventregistration.entity.VerificationToken myToken = new com.example.smarteventregistration.entity.VerificationToken(
                token, person);
        tokenRepository.save(myToken);
    }

    public com.example.smarteventregistration.entity.VerificationToken getVerificationToken(String VerificationToken) {
        return tokenRepository.findByToken(VerificationToken);
    }

    public void enableUser(Person person) {
        person.setEnabled(true);
        personRepository.save(person);
    }
}
