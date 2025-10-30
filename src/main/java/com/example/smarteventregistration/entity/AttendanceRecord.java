package com.example.smarteventregistration.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Entity
@Table(name = "attendance_records", indexes = {
        @Index(name = "idx_attendance_event_registration", columnList = "event_id,registration_id")
})
public class AttendanceRecord {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotNull(message = "Registration is required")
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "registration_id", nullable = false, unique = true)
    private Registration registration;
    
    @NotNull(message = "Event is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;
    
    @Column(name = "check_in_time", nullable = false)
    private LocalDateTime checkInTime;
    
    @Column(name = "check_out_time")
    private LocalDateTime checkOutTime;
    
    @Column(name = "scanner_id")
    private String scannerId;
    
    @Column(name = "scanner_location")
    private String scannerLocation;

    @Enumerated(EnumType.STRING)
    @Column(name = "method", nullable = false)
    private Method method = Method.QR_CODE;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private Status status = Status.VALID;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "checked_in_by_user_id")
    private Person checkedInBy;
    
    @Column(name = "notes", length = 500)
    private String notes;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // Constructors
    public AttendanceRecord() {
        this.createdAt = LocalDateTime.now();
    }
    
    public AttendanceRecord(Registration registration, Event event, String scannerId, String scannerLocation) {
        this();
        this.registration = registration;
        this.event = event;
        this.scannerId = scannerId;
        this.scannerLocation = scannerLocation;
        this.checkInTime = LocalDateTime.now();
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Registration getRegistration() {
        return registration;
    }
    
    public void setRegistration(Registration registration) {
        this.registration = registration;
    }
    
    public Event getEvent() {
        return event;
    }
    
    public void setEvent(Event event) {
        this.event = event;
    }
    
    public LocalDateTime getCheckInTime() {
        return checkInTime;
    }
    
    public void setCheckInTime(LocalDateTime checkInTime) {
        this.checkInTime = checkInTime;
    }
    
    public LocalDateTime getCheckOutTime() {
        return checkOutTime;
    }
    
    public void setCheckOutTime(LocalDateTime checkOutTime) {
        this.checkOutTime = checkOutTime;
    }
    
    public String getScannerId() {
        return scannerId;
    }
    
    public void setScannerId(String scannerId) {
        this.scannerId = scannerId;
    }
    
    public String getScannerLocation() {
        return scannerLocation;
    }
    
    public void setScannerLocation(String scannerLocation) {
        this.scannerLocation = scannerLocation;
    }

    public Method getMethod() {
        return method;
    }

    public void setMethod(Method method) {
        this.method = method;
    }

    public Status getStatus() {
        return status;
    }

    public void setStatus(Status status) {
        this.status = status;
    }

    public Person getCheckedInBy() {
        return checkedInBy;
    }

    public void setCheckedInBy(Person checkedInBy) {
        this.checkedInBy = checkedInBy;
    }
    
    public String getNotes() {
        return notes;
    }
    
    public void setNotes(String notes) {
        this.notes = notes;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    // Helper methods
    public void checkOut() {
        this.checkOutTime = LocalDateTime.now();
    }
    
    public boolean isCheckedOut() {
        return checkOutTime != null;
    }
    
    public Long getDurationInMinutes() {
        if (checkOutTime != null) {
            return java.time.Duration.between(checkInTime, checkOutTime).toMinutes();
        }
        return null;
    }
    
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
    
    @Override
    public String toString() {
        return "AttendanceRecord{" +
                "id=" + id +
                ", event=" + (event != null ? event.getTitle() : "null") +
                ", checkInTime=" + checkInTime +
                ", checkOutTime=" + checkOutTime +
                ", scannerId='" + scannerId + '\'' +
                '}';
    }

    public enum Method { QR_CODE, MANUAL }
    public enum Status { VALID, DUPLICATE, REVOKED }
}
