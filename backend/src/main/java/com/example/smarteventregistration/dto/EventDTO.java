package com.example.smarteventregistration.dto;

import com.example.smarteventregistration.entity.Event;

import java.time.LocalDateTime;

public class EventDTO {
    public Long id;
    public String title;
    public String description;
    public String location;
    public LocalDateTime startDateTime;
    public LocalDateTime endDateTime;
    public Integer maxCapacity;
    public Integer currentRegistrations;
    public String status;
    public LocalDateTime registrationOpensAt;
    public LocalDateTime registrationDeadline;
    public Boolean waitlistEnabled;
    public Long organizerId;
    public Double price;
    public Integer ticketsSold;
    public String imageUrl;

    public static EventDTO fromEntity(Event e) {
        if (e == null)
            return null;
        EventDTO dto = new EventDTO();
        dto.id = e.getId();
        dto.title = e.getTitle();
        dto.description = e.getDescription();
        dto.location = e.getLocation();
        dto.startDateTime = e.getStartDateTime();
        dto.endDateTime = e.getEndDateTime();
        dto.maxCapacity = e.getMaxCapacity();
        dto.currentRegistrations = e.getCurrentRegistrations();
        dto.status = e.getStatus() != null ? e.getStatus().name() : null;
        dto.registrationOpensAt = e.getRegistrationOpensAt();
        dto.registrationDeadline = e.getRegistrationDeadline();
        dto.waitlistEnabled = e.getWaitlistEnabled();
        dto.organizerId = e.getOrganizer() != null ? e.getOrganizer().getId() : null;
        dto.price = e.getPrice();
        dto.ticketsSold = e.getTicketsSold();
        dto.imageUrl = e.getImageUrl();
        return dto;
    }
}
