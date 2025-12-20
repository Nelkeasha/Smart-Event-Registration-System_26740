package com.example.smarteventregistration.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

@Entity
@Table(name = "registrations", uniqueConstraints = {
        @UniqueConstraint(name = "uk_registration_event_attendee", columnNames = {"event_id", "attendee_id"})
}, indexes = {
        @Index(name = "idx_registration_qr_hash", columnList = "qr_code_hash")
})
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Registration {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotNull(message = "Event is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;
    
    @NotNull(message = "Attendee is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "attendee_id", nullable = false)
    private Person attendee;
    
    @NotBlank(message = "Attendee name is required")
    @Size(min = 2, max = 100, message = "Attendee name must be between 2 and 100 characters")
    @Column(name = "attendee_name", nullable = false)
    private String attendeeName;
    
    @NotBlank(message = "Attendee email is required")
    @Email(message = "Email should be valid")
    @Column(name = "attendee_email", nullable = false)
    private String attendeeEmail;
    
    @Column(name = "registration_date", nullable = false)
    private LocalDateTime registrationDate;
    
    @Column(name = "qr_code_data")
    private String qrCodeData;

    @Column(name = "qr_code_hash")
    private String qrCodeHash;

    @Column(name = "qr_issued_at")
    private LocalDateTime qrIssuedAt;

    @Column(name = "qr_revoked_at")
    private LocalDateTime qrRevokedAt;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private RegistrationStatus status = RegistrationStatus.PENDING;
    
    @Column(name = "check_in_time")
    private LocalDateTime checkInTime;
    
    @Column(name = "check_out_time")
    private LocalDateTime checkOutTime;
    
    @Column(name = "unique_registration_token", unique = true)
    private String uniqueRegistrationToken;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    

    @OneToOne(mappedBy = "registration", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private AttendanceRecord attendanceRecord;
    
    // Constructors
    public Registration() {
        this.createdAt = LocalDateTime.now();
        this.registrationDate = LocalDateTime.now();
    }
    
    public Registration(Event event, Person attendee, String attendeeName, String attendeeEmail) {
        this();
        this.event = event;
        this.attendee = attendee;
        this.attendeeName = attendeeName;
        this.attendeeEmail = attendeeEmail;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Event getEvent() {
        return event;
    }
    
    public void setEvent(Event event) {
        this.event = event;
    }
    
    public Person getAttendee() {
        return attendee;
    }
    
    public void setAttendee(Person attendee) {
        this.attendee = attendee;
    }
    
    public String getAttendeeName() {
        return attendeeName;
    }
    
    public void setAttendeeName(String attendeeName) {
        this.attendeeName = attendeeName;
    }
    
    public String getAttendeeEmail() {
        return attendeeEmail;
    }
    
    public void setAttendeeEmail(String attendeeEmail) {
        this.attendeeEmail = attendeeEmail;
    }
    
    public LocalDateTime getRegistrationDate() {
        return registrationDate;
    }
    
    public void setRegistrationDate(LocalDateTime registrationDate) {
        this.registrationDate = registrationDate;
    }
    
    public String getQrCodeData() {
        return qrCodeData;
    }
    
    public void setQrCodeData(String qrCodeData) {
        this.qrCodeData = qrCodeData;
    }

    public String getQrCodeHash() {
        return qrCodeHash;
    }

    public void setQrCodeHash(String qrCodeHash) {
        this.qrCodeHash = qrCodeHash;
    }

    public LocalDateTime getQrIssuedAt() {
        return qrIssuedAt;
    }

    public void setQrIssuedAt(LocalDateTime qrIssuedAt) {
        this.qrIssuedAt = qrIssuedAt;
    }

    public LocalDateTime getQrRevokedAt() {
        return qrRevokedAt;
    }

    public void setQrRevokedAt(LocalDateTime qrRevokedAt) {
        this.qrRevokedAt = qrRevokedAt;
    }
    
    public RegistrationStatus getStatus() {
        return status;
    }
    
    public void setStatus(RegistrationStatus status) {
        this.status = status;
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
    
    public String getUniqueRegistrationToken() {
        return uniqueRegistrationToken;
    }
    
    public void setUniqueRegistrationToken(String uniqueRegistrationToken) {
        this.uniqueRegistrationToken = uniqueRegistrationToken;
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
    
    public AttendanceRecord getAttendanceRecord() {
        return attendanceRecord;
    }
    
    public void setAttendanceRecord(AttendanceRecord attendanceRecord) {
        this.attendanceRecord = attendanceRecord;
    }
    
    // Helper methods
    public void checkIn() {
        this.status = RegistrationStatus.CHECKED_IN;
        this.checkInTime = LocalDateTime.now();
    }
    
    public void checkOut() {
        this.status = RegistrationStatus.CHECKED_OUT;
        this.checkOutTime = LocalDateTime.now();
    }
    
    public void cancel() {
        this.status = RegistrationStatus.CANCELLED;
    }

    public void issueQr(String qrData, String qrHash) {
        this.qrCodeData = qrData;
        this.qrCodeHash = qrHash;
        this.qrIssuedAt = LocalDateTime.now();
    }

    public void revokeQr() {
        this.qrRevokedAt = LocalDateTime.now();
    }
    
    public boolean isCheckedIn() {
        return status == RegistrationStatus.CHECKED_IN;
    }
    
    public boolean isCheckedOut() {
        return status == RegistrationStatus.CHECKED_OUT;
    }
    
    public boolean isCancelled() {
        return status == RegistrationStatus.CANCELLED;
    }
    
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
    
    @Override
    public String toString() {
        return "Registration{" +
                "id=" + id +
                ", event=" + (event != null ? event.getTitle() : "null") +
                ", attendeeName='" + attendeeName + '\'' +
                ", attendeeEmail='" + attendeeEmail + '\'' +
                ", status=" + status +
                ", registrationDate=" + registrationDate +
                '}';
    }
    
    // Enum for Registration Status
    public enum RegistrationStatus {
        PENDING, CONFIRMED, CHECKED_IN, CHECKED_OUT, CANCELLED
    }
}
