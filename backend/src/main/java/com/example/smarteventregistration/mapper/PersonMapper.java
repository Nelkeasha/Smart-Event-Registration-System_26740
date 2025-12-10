package com.example.smarteventregistration.mapper;

import com.example.smarteventregistration.dto.PersonDTO;
import com.example.smarteventregistration.entity.Person;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface PersonMapper {

    @Mapping(target = "gender", expression = "java(person.getGender() != null ? person.getGender().name() : null)")
    @Mapping(target = "role", expression = "java(person.getRole() != null ? person.getRole().name() : \"USER\")")
    @Mapping(target = "villageId", source = "location.id")
    @Mapping(target = "villageName", source = "location.name")
    PersonDTO toDto(Person person);
}
