package com.example.smarteventregistration.service;

import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.AttendanceRecord;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.entity.Registration;
import com.example.smarteventregistration.repository.RegistrationRepository;
import com.example.smarteventregistration.repository.AttendanceRecordRepository;
import com.example.smarteventregistration.repository.EventRepository;
import com.example.smarteventregistration.repository.PersonRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class RegistrationService {

    @Autowired
    private RegistrationRepository registrationRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private AttendanceRecordRepository attendanceRecordRepository;

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private QrCodeService qrCodeService;

    // Create
    public Registration createRegistration(Registration registration) {
        // Check if event exists and is available for registration
        Event event = eventRepository.findById(registration.getEvent().getId())
                .orElseThrow(() -> new RuntimeException("Event not found"));

        if (!event.isRegistrationOpen()) {
            throw new RuntimeException("Event registration is not open");
        }

        // Check if person is already registered for this event
        if (registrationRepository.existsByEventAndAttendeeEmail(event, registration.getAttendeeEmail())) {
            throw new RuntimeException("Person is already registered for this event");
        }

        // Update event registration count
        event.setCurrentRegistrations(event.getCurrentRegistrations() + 1);
        eventRepository.save(event);

        return registrationRepository.save(registration);
    }

    // Read
    public List<Registration> getAllRegistrations() {
        return registrationRepository.findAll();
    }

    public Optional<Registration> getRegistrationById(Long id) {
        return registrationRepository.findById(id);
    }

    public List<Registration> getRegistrationsByEvent(Event event) {
        return registrationRepository.findByEvent(event);
    }

    public List<Registration> getRegistrationsByEventId(Long eventId) {
        return registrationRepository.findByEventId(eventId);
    }

    public List<Registration> getRegistrationsByAttendee(Person attendee) {
        return registrationRepository.findByAttendee(attendee);
    }

    public List<Registration> getRegistrationsByAttendeeId(Long attendeeId) {
        return registrationRepository.findByAttendeeId(attendeeId);
    }

    public boolean isUserRegisteredForEvent(Long eventId, Long attendeeId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        Person attendee = personRepository.findById(attendeeId)
                .orElseThrow(() -> new RuntimeException("Attendee not found"));
        return registrationRepository.existsByEventAndAttendee(event, attendee);
    }

    public List<Registration> getRegistrationsByAttendeeName(String attendeeName) {
        return registrationRepository.findByAttendeeNameContainingIgnoreCase(attendeeName);
    }

    public List<Registration> getRegistrationsByAttendeeEmail(String attendeeEmail) {
        return registrationRepository.findByAttendeeEmailContainingIgnoreCase(attendeeEmail);
    }

    public List<Registration> getRegistrationsByStatus(Registration.RegistrationStatus status) {
        return registrationRepository.findByStatus(status);
    }

    public List<Registration> getRegistrationsByRegistrationDateBetween(LocalDateTime startDate,
            LocalDateTime endDate) {
        return registrationRepository.findByRegistrationDateBetween(startDate, endDate);
    }

    public List<Registration> getRegistrationsByCheckInTimeBetween(LocalDateTime startDate, LocalDateTime endDate) {
        return registrationRepository.findByCheckInTimeBetween(startDate, endDate);
    }

    public List<Registration> getRegistrationsByCheckOutTimeBetween(LocalDateTime startDate, LocalDateTime endDate) {
        return registrationRepository.findByCheckOutTimeBetween(startDate, endDate);
    }

    public List<Registration> getRegistrationsByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate) {
        return registrationRepository.findByCreatedAtBetween(startDate, endDate);
    }

    public Optional<Registration> getRegistrationByToken(String token) {
        return registrationRepository.findByUniqueRegistrationToken(token);
    }

    public Page<Registration> getAllRegistrations(Pageable pageable) {
        return registrationRepository.findAll(pageable);
    }

    public Page<Registration> getRegistrationsByEvent(Event event, Pageable pageable) {
        return registrationRepository.findByEvent(event, pageable);
    }

    public Page<Registration> getRegistrationsByAttendee(Person attendee, Pageable pageable) {
        return registrationRepository.findByAttendee(attendee, pageable);
    }

    public Page<Registration> getRegistrationsByStatus(Registration.RegistrationStatus status, Pageable pageable) {
        return registrationRepository.findByStatus(status, pageable);
    }

    public Page<Registration> getRegistrationsByAttendeeName(String attendeeName, Pageable pageable) {
        return registrationRepository.findByAttendeeNameContainingIgnoreCase(attendeeName, pageable);
    }

    public Page<Registration> getRegistrationsByAttendeeEmail(String attendeeEmail, Pageable pageable) {
        return registrationRepository.findByAttendeeEmailContainingIgnoreCase(attendeeEmail, pageable);
    }

    public List<Registration> getRegistrationsOrderedByRegistrationDate() {
        return registrationRepository.findAllByOrderByRegistrationDateDesc();
    }

    public List<Registration> getRegistrationsOrderedByCreatedAt() {
        return registrationRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Registration> getRegistrationsByEventOrderedByRegistrationDate(Event event) {
        return registrationRepository.findByEventOrderByRegistrationDateDesc(event);
    }

    public List<Registration> getRegistrationsByAttendeeOrderedByRegistrationDate(Person attendee) {
        return registrationRepository.findByAttendeeOrderByRegistrationDateDesc(attendee);
    }

    public List<Registration> getRegistrationsByStatusOrderedByRegistrationDate(
            Registration.RegistrationStatus status) {
        return registrationRepository.findByStatusOrderByRegistrationDateDesc(status);
    }

    public List<Registration> getRegistrationsByAttendeeNameOrderedByRegistrationDate(String attendeeName) {
        return registrationRepository.findByAttendeeNameContainingIgnoreCaseOrderByRegistrationDateDesc(attendeeName);
    }

    // Update
    public Registration updateRegistration(Long id, Registration registrationDetails) {
        Registration registration = registrationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Registration not found with id: " + id));

        registration.setAttendeeName(registrationDetails.getAttendeeName());
        registration.setAttendeeEmail(registrationDetails.getAttendeeEmail());
        registration.setStatus(registrationDetails.getStatus());
        registration.setQrCodeData(registrationDetails.getQrCodeData());
        registration.setUniqueRegistrationToken(registrationDetails.getUniqueRegistrationToken());

        return registrationRepository.save(registration);
    }

    // Delete
    public void deleteRegistration(Long id) {
        Registration registration = registrationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Registration not found with id: " + id));

        // Update event registration count
        Event event = registration.getEvent();
        event.setCurrentRegistrations(event.getCurrentRegistrations() - 1);
        eventRepository.save(event);

        registrationRepository.deleteById(id);
    }

    // Exists checks
    public boolean existsByEventAndAttendeeEmail(Event event, String attendeeEmail) {
        return registrationRepository.existsByEventAndAttendeeEmail(event, attendeeEmail);
    }

    public boolean existsByEventAndAttendee(Event event, Person attendee) {
        return registrationRepository.existsByEventAndAttendee(event, attendee);
    }

    public boolean existsByAttendeeEmail(String attendeeEmail) {
        return registrationRepository.existsByAttendeeEmail(attendeeEmail);
    }

    public boolean existsByStatus(Registration.RegistrationStatus status) {
        return registrationRepository.existsByStatus(status);
    }

    public boolean existsByUniqueRegistrationToken(String token) {
        return registrationRepository.existsByUniqueRegistrationToken(token);
    }

    // Location-based queries (Key requirement for midterm)
    public List<Registration> getRegistrationsByProvinceId(Long provinceId) {
        return registrationRepository.findByProvinceId(provinceId);
    }

    public List<Registration> getRegistrationsByProvinceName(String provinceName) {
        return registrationRepository.findByProvinceName(provinceName);
    }

    public List<Registration> getRegistrationsByEventProvinceId(Long provinceId) {
        return registrationRepository.findByEventProvinceId(provinceId);
    }

    public List<Registration> getRegistrationsByEventProvinceName(String provinceName) {
        return registrationRepository.findByEventProvinceName(provinceName);
    }

    public List<Registration> getRegistrationsByDistrictId(Long districtId) {
        return registrationRepository.findByDistrictId(districtId);
    }

    public List<Registration> getRegistrationsByDistrictName(String districtName) {
        return registrationRepository.findByDistrictName(districtName);
    }

    public Page<Registration> getRegistrationsByProvinceId(Long provinceId, Pageable pageable) {
        return registrationRepository.findByProvinceId(provinceId, pageable);
    }

    public Page<Registration> getRegistrationsByProvinceName(String provinceName, Pageable pageable) {
        return registrationRepository.findByProvinceName(provinceName, pageable);
    }

    // Complex queries
    public List<Registration> getRegistrationsByEventAndStatus(Event event, Registration.RegistrationStatus status) {
        return registrationRepository.findByEventAndStatus(event, status);
    }

    public List<Registration> getRegistrationsByProvinceNameAndStatus(String provinceName,
            Registration.RegistrationStatus status) {
        return registrationRepository.findByProvinceNameAndStatus(provinceName, status);
    }

    public long countRegistrationsByEvent(Event event) {
        return registrationRepository.countByEvent(event);
    }

    public long countRegistrationsByEventAndStatus(Event event, Registration.RegistrationStatus status) {
        return registrationRepository.countByEventAndStatus(event, status);
    }

    public long countRegistrationsByProvinceId(Long provinceId) {
        return registrationRepository.countByProvinceId(provinceId);
    }

    public long countRegistrationsByProvinceName(String provinceName) {
        return registrationRepository.countByProvinceName(provinceName);
    }

    // Business logic methods
    public Registration checkInAttendee(Long registrationId) {
        Registration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new RuntimeException("Registration not found"));

        registration.checkIn();
        return registrationRepository.save(registration);
    }

    public Registration checkOutAttendee(Long registrationId) {
        Registration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new RuntimeException("Registration not found"));

        registration.checkOut();
        return registrationRepository.save(registration);
    }

    public Registration cancelRegistration(Long registrationId) {
        Registration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new RuntimeException("Registration not found"));

        registration.cancel();

        // Update event registration count
        Event event = registration.getEvent();
        event.setCurrentRegistrations(event.getCurrentRegistrations() - 1);
        eventRepository.save(event);

        return registrationRepository.save(registration);
    }

    // QR code management
    public Registration issueQr(Long registrationId) {
        Registration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new RuntimeException("Registration not found"));
        String token = generateRandomToken();
        // Payload format: "REG:{id}:{random}" — human-readable prefix aids debugging while the random suffix prevents guessing.
        // The SHA-256 hash is stored separately so scanners can validate integrity without exposing the raw payload.
        String payload = "REG:" + registration.getId() + ":" + token;
        String hash = sha256Hex(payload);
        registration.issueQr(payload, hash);
        Registration saved = registrationRepository.save(registration);
        // Notify attendee
        try {
            notificationService.createInApp(
                    registration.getAttendee(),
                    "Your QR code is ready",
                    "QR issued for event '" + registration.getEvent().getTitle() + "'.");
        } catch (Exception ignored) {
        }
        return saved;
    }

    public Registration revokeQr(Long registrationId) {
        Registration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new RuntimeException("Registration not found"));
        registration.revokeQr();
        return registrationRepository.save(registration);
    }

    // Check-in with attendance record
    public AttendanceRecord checkIn(Long registrationId, AttendanceRecord.Method method, String scannerId,
            String scannerLocation, Long checkedInByPersonId) {
        Registration registration = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new RuntimeException("Registration not found"));
        
        // Prevent duplicate check-in: Check if already checked in
        if (registration.isCheckedIn() || registration.getStatus() == Registration.RegistrationStatus.CHECKED_IN) {
            throw new RuntimeException("This QR code has already been used. Attendee is already checked in.");
        }
        
        // Also check if attendance record already exists (additional safety check)
        if (attendanceRecordRepository.existsByRegistration(registration)) {
            throw new RuntimeException("This QR code has already been used. Attendance record already exists.");
        }
        
        // Prevent check-in if registration is cancelled
        if (registration.isCancelled() || registration.getStatus() == Registration.RegistrationStatus.CANCELLED) {
            throw new RuntimeException("Cannot check in: Registration has been cancelled.");
        }
        
        Event event = registration.getEvent();
        AttendanceRecord record = new AttendanceRecord(registration, event, scannerId, scannerLocation);
        record.setMethod(method);
        if (checkedInByPersonId != null) {
            personRepository.findById(checkedInByPersonId).ifPresent(record::setCheckedInBy);
        }
        record.setStatus(AttendanceRecord.Status.VALID);
        registration.checkIn();
        registrationRepository.save(registration);
        AttendanceRecord saved = attendanceRecordRepository.save(record);
        // Notify attendee
        try {
            notificationService.createInApp(
                    registration.getAttendee(),
                    "Checked in",
                    "You have been checked in to '" + event.getTitle() + "'.");
        } catch (Exception ignored) {
        }
        return saved;
    }

    private static String generateRandomToken() {
        // SecureRandom (not Random) is required here — cryptographically unpredictable bytes prevent QR forgery.
        byte[] bytes = new byte[16];
        new SecureRandom().nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }

    private static String sha256Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(input.getBytes()))
                    .toLowerCase();
        } catch (Exception e) {
            throw new RuntimeException("Failed to compute hash", e);
        }
    }

    // Validation by QR hash
    public Registration validateByQrHash(String hash) {
        return registrationRepository.findByQrCodeHash(hash)
                .orElseThrow(() -> new RuntimeException("QR not recognized"));
    }

    // Validation by QR payload (REG: format)
    public Registration validateByQrPayload(String payload) {
        // Find registration by matching the qrCodeData (payload)
        return registrationRepository.findByQrCodeData(payload)
                .orElseThrow(() -> new RuntimeException("QR not recognized"));
    }

    public byte[] getQrPng(Long registrationId, int size) {
        Registration reg = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new RuntimeException("Registration not found"));
        if (reg.getQrCodeData() == null) {
            throw new RuntimeException("QR not issued for this registration");
        }
        return qrCodeService.generatePng(reg.getQrCodeData(), size);
    }

    public long countAllRegistrations() {
        return registrationRepository.count();
    }
}
