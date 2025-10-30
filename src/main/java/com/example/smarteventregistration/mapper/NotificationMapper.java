package com.example.smarteventregistration.mapper;

import com.example.smarteventregistration.dto.NotificationDTO;
import com.example.smarteventregistration.entity.Notification;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface NotificationMapper {

    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "channel", expression = "java(n.getChannel() != null ? n.getChannel().name() : null)")
    @Mapping(target = "status", expression = "java(n.getStatus() != null ? n.getStatus().name() : null)")
    NotificationDTO toDto(Notification n);
}


