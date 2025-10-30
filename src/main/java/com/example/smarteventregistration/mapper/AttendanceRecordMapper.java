package com.example.smarteventregistration.mapper;

import com.example.smarteventregistration.dto.AttendanceRecordDTO;
import com.example.smarteventregistration.entity.AttendanceRecord;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface AttendanceRecordMapper {

    @Mapping(target = "eventId", source = "event.id")
    @Mapping(target = "eventTitle", source = "event.title")
    @Mapping(target = "registrationId", source = "registration.id")
    @Mapping(target = "method", expression = "java(ar.getMethod() != null ? ar.getMethod().name() : null)")
    @Mapping(target = "status", expression = "java(ar.getStatus() != null ? ar.getStatus().name() : null)")
    @Mapping(target = "checkedInByPersonId", source = "checkedInBy.id")
    AttendanceRecordDTO toDto(AttendanceRecord ar);
}


