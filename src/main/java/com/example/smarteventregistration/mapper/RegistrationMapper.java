package com.example.smarteventregistration.mapper;

import com.example.smarteventregistration.dto.RegistrationDTO;
import com.example.smarteventregistration.entity.Registration;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface RegistrationMapper {

    @Mapping(target = "eventId", source = "event.id")
    @Mapping(target = "eventTitle", source = "event.title")
    @Mapping(target = "attendeeId", source = "attendee.id")
    @Mapping(target = "status", expression = "java(registration.getStatus() != null ? registration.getStatus().name() : null)")
    RegistrationDTO toDto(Registration registration);
}


