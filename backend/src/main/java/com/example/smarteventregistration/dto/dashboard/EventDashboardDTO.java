package com.example.smarteventregistration.dto.dashboard;

import java.time.LocalDateTime;

public class EventDashboardDTO {
    public Long eventId;
    public String title;
    public LocalDateTime startDateTime;
    public String status;
    public int capacity;
    public int currentRegistrations;
    public long registrationsTotal;
    public long checkedInCount;
}


