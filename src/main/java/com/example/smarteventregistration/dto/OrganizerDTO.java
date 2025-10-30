package com.example.smarteventregistration.dto;

import com.example.smarteventregistration.entity.Organizer;

import java.time.LocalDateTime;

public class OrganizerDTO {
    public Long id;
    public Long personId;
    public String personName;
    public String organizationName;
    public String description;
    public String role;
    public Boolean isActive;
    public LocalDateTime createdAt;

    public static OrganizerDTO fromEntity(Organizer o) {
        if (o == null) return null;
        OrganizerDTO dto = new OrganizerDTO();
        dto.id = o.getId();
        dto.personId = o.getPerson() != null ? o.getPerson().getId() : null;
        dto.personName = o.getPerson() != null ? o.getPerson().getFullName() : null;
        dto.organizationName = o.getOrganizationName();
        dto.description = o.getDescription();
        dto.role = o.getRole() != null ? o.getRole().name() : null;
        dto.isActive = o.getIsActive();
        dto.createdAt = o.getCreatedAt();
        return dto;
    }
}


