package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.entity.Registration;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface RegistrationRepository extends JpaRepository<Registration, Long> {
    
    // findBy methods
    List<Registration> findByEvent(Event event);
    List<Registration> findByEventId(Long eventId);
    List<Registration> findByAttendee(Person attendee);
    List<Registration> findByAttendeeId(Long attendeeId);
    List<Registration> findByAttendeeName(String attendeeName);
    List<Registration> findByAttendeeNameContainingIgnoreCase(String attendeeName);
    List<Registration> findByAttendeeEmail(String attendeeEmail);
    List<Registration> findByAttendeeEmailContainingIgnoreCase(String attendeeEmail);
    List<Registration> findByStatus(Registration.RegistrationStatus status);
    List<Registration> findByRegistrationDateBetween(LocalDateTime startDate, LocalDateTime endDate);
    List<Registration> findByCheckInTimeBetween(LocalDateTime startDate, LocalDateTime endDate);
    List<Registration> findByCheckOutTimeBetween(LocalDateTime startDate, LocalDateTime endDate);
    List<Registration> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
    Optional<Registration> findByUniqueRegistrationToken(String token);
    Optional<Registration> findByQrCodeHash(String qrCodeHash);
    
    // existsBy methods
    boolean existsByEventAndAttendeeEmail(Event event, String attendeeEmail);
    boolean existsByEventAndAttendee(Event event, Person attendee);
    boolean existsByAttendeeEmail(String attendeeEmail);
    boolean existsByStatus(Registration.RegistrationStatus status);
    boolean existsByUniqueRegistrationToken(String token);
    
    // Sorting methods
    List<Registration> findAllByOrderByRegistrationDateDesc();
    List<Registration> findAllByOrderByCreatedAtDesc();
    List<Registration> findByEventOrderByRegistrationDateDesc(Event event);
    List<Registration> findByAttendeeOrderByRegistrationDateDesc(Person attendee);
    List<Registration> findByStatusOrderByRegistrationDateDesc(Registration.RegistrationStatus status);
    List<Registration> findByAttendeeNameContainingIgnoreCaseOrderByRegistrationDateDesc(String attendeeName);
    
    // Pagination methods
    Page<Registration> findAll(Pageable pageable);
    Page<Registration> findByEvent(Event event, Pageable pageable);
    Page<Registration> findByAttendee(Person attendee, Pageable pageable);
    Page<Registration> findByStatus(Registration.RegistrationStatus status, Pageable pageable);
    Page<Registration> findByAttendeeNameContainingIgnoreCase(String attendeeName, Pageable pageable);
    Page<Registration> findByAttendeeEmailContainingIgnoreCase(String attendeeEmail, Pageable pageable);
    
    // Custom query methods for location-based queries
    @Query("SELECT r FROM Registration r WHERE r.attendee.location.cell.sector.district.province.id = :provinceId")
    List<Registration> findByProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("SELECT r FROM Registration r WHERE r.attendee.location.cell.sector.district.province.name = :provinceName")
    List<Registration> findByProvinceName(@Param("provinceName") String provinceName);
    
    @Query("SELECT r FROM Registration r WHERE r.event.organizer.person.location.cell.sector.district.province.id = :provinceId")
    List<Registration> findByEventProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("SELECT r FROM Registration r WHERE r.event.organizer.person.location.cell.sector.district.province.name = :provinceName")
    List<Registration> findByEventProvinceName(@Param("provinceName") String provinceName);
    
    @Query("SELECT r FROM Registration r WHERE r.attendee.location.cell.sector.district.id = :districtId")
    List<Registration> findByDistrictId(@Param("districtId") Long districtId);
    
    @Query("SELECT r FROM Registration r WHERE r.attendee.location.cell.sector.district.name = :districtName")
    List<Registration> findByDistrictName(@Param("districtName") String districtName);
    
    // Complex queries
    @Query("SELECT r FROM Registration r WHERE r.event = :event AND r.status = :status")
    List<Registration> findByEventAndStatus(@Param("event") Event event, @Param("status") Registration.RegistrationStatus status);
    
    @Query("SELECT r FROM Registration r WHERE r.attendee.location.cell.sector.district.province.name = :provinceName AND r.status = :status")
    List<Registration> findByProvinceNameAndStatus(@Param("provinceName") String provinceName, @Param("status") Registration.RegistrationStatus status);
    
    @Query("SELECT COUNT(r) FROM Registration r WHERE r.event = :event")
    long countByEvent(@Param("event") Event event);
    
    @Query("SELECT COUNT(r) FROM Registration r WHERE r.event = :event AND r.status = :status")
    long countByEventAndStatus(@Param("event") Event event, @Param("status") Registration.RegistrationStatus status);
    
    @Query("SELECT COUNT(r) FROM Registration r WHERE r.attendee.location.cell.sector.district.province.id = :provinceId")
    long countByProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("SELECT COUNT(r) FROM Registration r WHERE r.attendee.location.cell.sector.district.province.name = :provinceName")
    long countByProvinceName(@Param("provinceName") String provinceName);
    
    // Pagination for location-based queries
    @Query("SELECT r FROM Registration r WHERE r.attendee.location.cell.sector.district.province.id = :provinceId")
    Page<Registration> findByProvinceId(@Param("provinceId") Long provinceId, Pageable pageable);
    
    @Query("SELECT r FROM Registration r WHERE r.attendee.location.cell.sector.district.province.name = :provinceName")
    Page<Registration> findByProvinceName(@Param("provinceName") String provinceName, Pageable pageable);
}
