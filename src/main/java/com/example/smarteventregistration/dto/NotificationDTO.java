package com.example.smarteventregistration.dto;

import com.example.smarteventregistration.entity.Notification;

import java.time.LocalDateTime;

public class NotificationDTO {
    public Long id;
    public Long userId;
    public String channel;
    public String title;
    public String message;
    public String status;
    public LocalDateTime sentAt;
    public LocalDateTime readAt;
    public LocalDateTime createdAt;

    public static NotificationDTO fromEntity(Notification n) {
        if (n == null) return null;
        NotificationDTO dto = new NotificationDTO();
        dto.id = n.getId();
        dto.userId = n.getUser() != null ? n.getUser().getId() : null;
        dto.channel = n.getChannel() != null ? n.getChannel().name() : null;
        dto.title = n.getTitle();
        dto.message = n.getMessage();
        dto.status = n.getStatus() != null ? n.getStatus().name() : null;
        dto.sentAt = n.getSentAt();
        dto.readAt = n.getReadAt();
        dto.createdAt = n.getCreatedAt();
        return dto;
    }
}


