package com.example.smarteventregistration.dto;

import com.example.smarteventregistration.entity.Location;
import com.example.smarteventregistration.entity.Person;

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
        dto.villageId = p.getLocation() != null ? p.getLocation().getId() : null;
        dto.villageName = p.getLocation() != null ? p.getLocation().getName() : null;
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
