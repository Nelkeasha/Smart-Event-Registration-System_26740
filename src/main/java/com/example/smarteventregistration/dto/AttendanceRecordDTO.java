package com.example.smarteventregistration.dto;

import com.example.smarteventregistration.entity.AttendanceRecord;

import java.time.LocalDateTime;

public class AttendanceRecordDTO {
    public Long id;
    public Long eventId;
    public String eventTitle;
    public Long registrationId;
    public LocalDateTime checkInTime;
    public LocalDateTime checkOutTime;
    public String method;
    public String status;
    public String scannerId;
    public String scannerLocation;
    public Long checkedInByPersonId;

    public static AttendanceRecordDTO fromEntity(AttendanceRecord ar) {
        if (ar == null) return null;
        AttendanceRecordDTO dto = new AttendanceRecordDTO();
        dto.id = ar.getId();
        dto.eventId = ar.getEvent() != null ? ar.getEvent().getId() : null;
        dto.eventTitle = ar.getEvent() != null ? ar.getEvent().getTitle() : null;
        dto.registrationId = ar.getRegistration() != null ? ar.getRegistration().getId() : null;
        dto.checkInTime = ar.getCheckInTime();
        dto.checkOutTime = ar.getCheckOutTime();
        dto.method = ar.getMethod() != null ? ar.getMethod().name() : null;
        dto.status = ar.getStatus() != null ? ar.getStatus().name() : null;
        dto.scannerId = ar.getScannerId();
        dto.scannerLocation = ar.getScannerLocation();
        dto.checkedInByPersonId = ar.getCheckedInBy() != null ? ar.getCheckedInBy().getId() : null;
        return dto;
    }
}


