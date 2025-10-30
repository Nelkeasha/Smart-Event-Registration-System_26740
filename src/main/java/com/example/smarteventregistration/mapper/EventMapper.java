package com.example.smarteventregistration.mapper;

import com.example.smarteventregistration.dto.EventDTO;
import com.example.smarteventregistration.entity.Event;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface EventMapper {

    @Mapping(target = "status", expression = "java(event.getStatus() != null ? event.getStatus().name() : null)")
    @Mapping(target = "organizerId", source = "organizer.id")
    EventDTO toDto(Event event);
}


