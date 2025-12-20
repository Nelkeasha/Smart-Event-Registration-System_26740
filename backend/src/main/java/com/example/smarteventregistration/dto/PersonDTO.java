package com.example.smarteventregistration.dto;

import com.example.smarteventregistration.entity.Location;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.entity.Organizer;

import java.time.LocalDateTime;

public class PersonDTO {
    public Long id;
    public String firstName;
    public String lastName;
    public String email;
    public String phoneNumber;
    public String gender; // enum as String
    public String nationalId;
    public Long villageId;
    public String villageName;
    public String role;
    public boolean twoFactorEnabled;
    public LocalDateTime createdAt;
    public OrganizerDTO organizer; // Include organizer info if available

    public static PersonDTO fromEntity(Person p) {
        if (p == null)
            return null;
        PersonDTO dto = new PersonDTO();
        dto.id = p.getId();
        dto.firstName = p.getFirstName();
        dto.lastName = p.getLastName();
        dto.email = p.getEmail();
        dto.phoneNumber = p.getPhoneNumber();
        dto.gender = p.getGender() != null ? p.getGender().name() : null;
        dto.role = p.getRole() != null ? p.getRole().name() : "USER";
        dto.twoFactorEnabled = p.isTwoFactorEnabled();
        dto.nationalId = p.getNationalId();
        
        // Safely handle lazy-loaded location
        try {
            Location location = p.getLocation();
            if (location != null) {
                dto.villageId = location.getId();
                dto.villageName = location.getName();
            } else {
                dto.villageId = null;
                dto.villageName = null;
            }
        } catch (Exception e) {
            // If location is a proxy and session is closed, set to null
            dto.villageId = null;
            dto.villageName = null;
        }
        
        // Safely handle lazy-loaded organizer (avoid circular reference)
        try {
            Organizer organizer = p.getOrganizer();
            if (organizer != null) {
                dto.organizer = OrganizerDTO.fromEntity(organizer);
            } else {
                dto.organizer = null;
            }
        } catch (Exception e) {
            // If organizer is a proxy and session is closed, set to null
            dto.organizer = null;
        }
        
        dto.createdAt = p.getCreatedAt();
        return dto;
    }

    public static Person toEntity(PersonDTO dto, Location location) {
        if (dto == null)
            return null;
        Person p = new Person();
        p.setId(dto.id);
        p.setFirstName(dto.firstName);
        p.setLastName(dto.lastName);
        p.setEmail(dto.email);
        p.setPhoneNumber(dto.phoneNumber);
        if (dto.gender != null) {
            p.setGender(Person.Gender.valueOf(dto.gender));
        }
        if (dto.role != null) {
            p.setRole(Person.Role.valueOf(dto.role));
        }
        p.setTwoFactorEnabled(dto.twoFactorEnabled);
        p.setNationalId(dto.nationalId);
        if (location != null) {
            p.setLocation(location);
        }
        return p;
    }
}
