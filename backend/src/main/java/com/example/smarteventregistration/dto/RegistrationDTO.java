package com.example.smarteventregistration.dto;

import com.example.smarteventregistration.entity.Registration;

import java.time.LocalDateTime;

public class RegistrationDTO {
    public Long id;
    public Long eventId;
    public String eventTitle;
    public Long attendeeId;
    public String attendeeName;
    public String attendeeEmail;
    public String status;
    public LocalDateTime registrationDate;
    public String qrCodeHash;
    public LocalDateTime qrIssuedAt;
    public LocalDateTime qrRevokedAt;
    public String uniqueRegistrationToken;
    public EventDTO event;
    public AttendanceRecordDTO attendanceRecord;

    public static RegistrationDTO fromEntity(Registration r) {
        if (r == null)
            return null;
        RegistrationDTO dto = new RegistrationDTO();
        dto.id = r.getId();
        dto.eventId = r.getEvent() != null ? r.getEvent().getId() : null;
        dto.eventTitle = r.getEvent() != null ? r.getEvent().getTitle() : null;
        dto.attendeeId = r.getAttendee() != null ? r.getAttendee().getId() : null;
        dto.attendeeName = r.getAttendeeName();
        dto.attendeeEmail = r.getAttendeeEmail();
        dto.status = r.getStatus() != null ? r.getStatus().name() : null;
        dto.registrationDate = r.getRegistrationDate();
        dto.qrCodeHash = r.getQrCodeHash();
        dto.qrIssuedAt = r.getQrIssuedAt();
        dto.qrRevokedAt = r.getQrRevokedAt();
        dto.uniqueRegistrationToken = r.getUniqueRegistrationToken();
        dto.event = EventDTO.fromEntity(r.getEvent());
        dto.attendanceRecord = r.getAttendanceRecord() != null ? 
            AttendanceRecordDTO.fromEntity(r.getAttendanceRecord()) : null;
        return dto;
    }
}
