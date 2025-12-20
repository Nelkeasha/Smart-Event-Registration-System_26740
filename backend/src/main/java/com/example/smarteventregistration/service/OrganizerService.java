package com.example.smarteventregistration.service;

import com.example.smarteventregistration.entity.Organizer;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.OrganizerRepository;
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
public class OrganizerService {

    @Autowired
    private OrganizerRepository organizerRepository;

    @Autowired
    private PersonRepository personRepository;

    // Create
    public Organizer createOrganizer(Organizer organizer) {
        return organizerRepository.save(organizer);
    }

    // Create organizer for current user (self-registration) - returns existing if found
    public Organizer createOrganizerForCurrentUser(String email, Organizer organizerData) {
        // Check if organizer already exists for this person
        Person person = personRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // If organizer already exists, return it instead of throwing an error
        List<Organizer> existingOrganizers = organizerRepository.findByPersonId(person.getId());
        if (!existingOrganizers.isEmpty()) {
            return existingOrganizers.get(0); // Return the first (should be only one due to unique constraint)
        }

        // Set the person and default role if not provided
        organizerData.setPerson(person);
        if (organizerData.getRole() == null) {
            organizerData.setRole(Organizer.OrganizerRole.ORGANIZER);
        }
        if (organizerData.getOrganizationName() == null || organizerData.getOrganizationName().trim().isEmpty()) {
            organizerData.setOrganizationName(person.getFullName() + "'s Events");
        }

        return organizerRepository.save(organizerData);
    }

    // Read
    public List<Organizer> getAllOrganizers() {
        return organizerRepository.findAll();
    }

    public Optional<Organizer> getOrganizerById(Long id) {
        return organizerRepository.findById(id);
    }

    public List<Organizer> getOrganizersByOrganizationName(String organizationName) {
        return organizerRepository.findByOrganizationNameContainingIgnoreCase(organizationName);
    }

    public List<Organizer> getOrganizersByPerson(Person person) {
        return organizerRepository.findByPerson(person);
    }

    public List<Organizer> getOrganizersByPersonId(Long personId) {
        return organizerRepository.findByPersonId(personId);
    }

    public List<Organizer> getOrganizersByRole(Organizer.OrganizerRole role) {
        return organizerRepository.findByRole(role);
    }

    public List<Organizer> getOrganizersByIsActive(Boolean isActive) {
        return organizerRepository.findByIsActive(isActive);
    }

    public List<Organizer> getOrganizersByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate) {
        return organizerRepository.findByCreatedAtBetween(startDate, endDate);
    }

    public List<Organizer> getOrganizersByDescriptionContaining(String description) {
        return organizerRepository.findByDescriptionContainingIgnoreCase(description);
    }

    public Page<Organizer> getAllOrganizers(Pageable pageable) {
        return organizerRepository.findAll(pageable);
    }

    public Page<Organizer> getOrganizersByRole(Organizer.OrganizerRole role, Pageable pageable) {
        return organizerRepository.findByRole(role, pageable);
    }

    public Page<Organizer> getOrganizersByIsActive(Boolean isActive, Pageable pageable) {
        return organizerRepository.findByIsActive(isActive, pageable);
    }

    public Page<Organizer> getOrganizersByOrganizationName(String organizationName, Pageable pageable) {
        return organizerRepository.findByOrganizationNameContainingIgnoreCase(organizationName, pageable);
    }

    public List<Organizer> getOrganizersOrderedByOrganizationName() {
        return organizerRepository.findAllByOrderByOrganizationNameAsc();
    }

    public List<Organizer> getOrganizersOrderedByCreatedAt() {
        return organizerRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Organizer> getOrganizersByRoleOrderedByOrganizationName(Organizer.OrganizerRole role) {
        return organizerRepository.findByRoleOrderByOrganizationNameAsc(role);
    }

    public List<Organizer> getOrganizersByIsActiveOrderedByCreatedAt(Boolean isActive) {
        return organizerRepository.findByIsActiveOrderByCreatedAtDesc(isActive);
    }

    public List<Organizer> getOrganizersByOrganizationNameOrderedByCreatedAt(String organizationName) {
        return organizerRepository.findByOrganizationNameContainingIgnoreCaseOrderByCreatedAtDesc(organizationName);
    }

    // Update
    public Organizer updateOrganizer(Long id, Organizer organizerDetails) {
        Organizer organizer = organizerRepository.findById(id)
                .orElseThrow(() -> new com.example.smarteventregistration.exception.ResourceNotFoundException("Organizer", id));

        organizer.setOrganizationName(organizerDetails.getOrganizationName());
        organizer.setDescription(organizerDetails.getDescription());
        organizer.setRole(organizerDetails.getRole());
        organizer.setIsActive(organizerDetails.getIsActive());

        return organizerRepository.save(organizer);
    }

    // Delete
    public void deleteOrganizer(Long id) {
        if (!organizerRepository.existsById(id)) {
            throw new RuntimeException("Organizer not found with id: " + id);
        }
        organizerRepository.deleteById(id);
    }

    // Exists checks
    public boolean existsByPerson(Person person) {
        return organizerRepository.existsByPerson(person);
    }

    public boolean existsByPersonId(Long personId) {
        return organizerRepository.existsByPersonId(personId);
    }

    public boolean existsByOrganizationName(String organizationName) {
        return organizerRepository.existsByOrganizationName(organizationName);
    }

    public boolean existsByRole(Organizer.OrganizerRole role) {
        return organizerRepository.existsByRole(role);
    }

    public boolean existsByIsActive(Boolean isActive) {
        return organizerRepository.existsByIsActive(isActive);
    }

    // Location-based queries (Key requirement for midterm)
    public List<Organizer> getOrganizersByProvinceId(Long provinceId) {
        return organizerRepository.findByProvinceId(provinceId);
    }

    public List<Organizer> getOrganizersByProvinceName(String provinceName) {
        return organizerRepository.findByProvinceName(provinceName);
    }

    public Page<Organizer> getOrganizersByProvinceId(Long provinceId, Pageable pageable) {
        return organizerRepository.findByProvinceId(provinceId, pageable);
    }

    public Page<Organizer> getOrganizersByProvinceName(String provinceName, Pageable pageable) {
        return organizerRepository.findByProvinceName(provinceName, pageable);
    }

    // Custom queries
    public List<Organizer> getActiveOrganizersByRole(Organizer.OrganizerRole role) {
        return organizerRepository.findActiveOrganizersByRole(role);
    }

    public long countActiveOrganizers() {
        return organizerRepository.countActiveOrganizers();
    }

    public long countActiveOrganizersByRole(Organizer.OrganizerRole role) {
        return organizerRepository.countActiveOrganizersByRole(role);
    }

    // Complex location-based queries
    public List<Organizer> getOrganizersByProvinceNameAndRole(String provinceName, Organizer.OrganizerRole role) {
        return organizerRepository.findByProvinceNameAndRole(provinceName, role);
    }

    public List<Organizer> getOrganizersByKeyword(String keyword) {
        return organizerRepository.findByKeywordInOrganizationOrDescription(keyword);
    }
}
