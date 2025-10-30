package com.example.smarteventregistration.mapper;

import com.example.smarteventregistration.dto.OrganizerDTO;
import com.example.smarteventregistration.entity.Organizer;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface OrganizerMapper {
    @Mapping(target = "personId", source = "person.id")
    @Mapping(target = "personName", expression = "java(o.getPerson() != null ? o.getPerson().getFullName() : null)")
    @Mapping(target = "role", expression = "java(o.getRole() != null ? o.getRole().name() : null)")
    OrganizerDTO toDto(Organizer o);
}


