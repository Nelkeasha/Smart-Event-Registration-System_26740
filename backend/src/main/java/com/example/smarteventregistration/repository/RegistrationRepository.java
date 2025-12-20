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
    Optional<Registration> findByQrCodeData(String qrCodeData);
    

    boolean existsByEventAndAttendeeEmail(Event event, String attendeeEmail);
    boolean existsByEventAndAttendee(Event event, Person attendee);
    boolean existsByAttendeeEmail(String attendeeEmail);
    boolean existsByStatus(Registration.RegistrationStatus status);
    boolean existsByUniqueRegistrationToken(String token);
    

    List<Registration> findAllByOrderByRegistrationDateDesc();
    List<Registration> findAllByOrderByCreatedAtDesc();
    List<Registration> findByEventOrderByRegistrationDateDesc(Event event);
    List<Registration> findByAttendeeOrderByRegistrationDateDesc(Person attendee);
    List<Registration> findByStatusOrderByRegistrationDateDesc(Registration.RegistrationStatus status);
    List<Registration> findByAttendeeNameContainingIgnoreCaseOrderByRegistrationDateDesc(String attendeeName);
    

    Page<Registration> findAll(Pageable pageable);
    Page<Registration> findByEvent(Event event, Pageable pageable);
    Page<Registration> findByAttendee(Person attendee, Pageable pageable);
    Page<Registration> findByStatus(Registration.RegistrationStatus status, Pageable pageable);
    Page<Registration> findByAttendeeNameContainingIgnoreCase(String attendeeName, Pageable pageable);
    Page<Registration> findByAttendeeEmailContainingIgnoreCase(String attendeeEmail, Pageable pageable);
    

    @Query("""
            SELECT DISTINCT r FROM Registration r
            LEFT JOIN r.attendee.location loc
            LEFT JOIN loc.parent parent1
            LEFT JOIN parent1.parent parent2
            LEFT JOIN parent2.parent parent3
            LEFT JOIN parent3.parent parent4
            WHERE
                (loc.locationType = 'PROVINCE' AND loc.id = :provinceId)
             OR (loc.locationType = 'DISTRICT' AND parent1.id = :provinceId)
             OR (loc.locationType = 'SECTOR' AND parent2.id = :provinceId)
             OR (loc.locationType = 'CELL' AND parent3.id = :provinceId)
             OR (loc.locationType = 'VILLAGE' AND parent4.id = :provinceId)
            """)
    List<Registration> findByProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("""
            SELECT DISTINCT r FROM Registration r
            LEFT JOIN r.attendee.location loc
            LEFT JOIN loc.parent parent1
            LEFT JOIN parent1.parent parent2
            LEFT JOIN parent2.parent parent3
            LEFT JOIN parent3.parent parent4
            WHERE
                (loc.locationType = 'PROVINCE' AND loc.name = :provinceName)
             OR (loc.locationType = 'DISTRICT' AND parent1.name = :provinceName)
             OR (loc.locationType = 'SECTOR' AND parent2.name = :provinceName)
             OR (loc.locationType = 'CELL' AND parent3.name = :provinceName)
             OR (loc.locationType = 'VILLAGE' AND parent4.name = :provinceName)
            """)
    List<Registration> findByProvinceName(@Param("provinceName") String provinceName);
    
    @Query("""
            SELECT DISTINCT r FROM Registration r
            LEFT JOIN r.event.organizer.person.location eventLoc
            LEFT JOIN eventLoc.parent eParent1
            LEFT JOIN eParent1.parent eParent2
            LEFT JOIN eParent2.parent eParent3
            LEFT JOIN eParent3.parent eParent4
            WHERE
                (eventLoc.locationType = 'PROVINCE' AND eventLoc.id = :provinceId)
             OR (eventLoc.locationType = 'DISTRICT' AND eParent1.id = :provinceId)
             OR (eventLoc.locationType = 'SECTOR' AND eParent2.id = :provinceId)
             OR (eventLoc.locationType = 'CELL' AND eParent3.id = :provinceId)
             OR (eventLoc.locationType = 'VILLAGE' AND eParent4.id = :provinceId)
            """)
    List<Registration> findByEventProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("""
            SELECT DISTINCT r FROM Registration r
            LEFT JOIN r.event.organizer.person.location eventLoc
            LEFT JOIN eventLoc.parent eParent1
            LEFT JOIN eParent1.parent eParent2
            LEFT JOIN eParent2.parent eParent3
            LEFT JOIN eParent3.parent eParent4
            WHERE
                (eventLoc.locationType = 'PROVINCE' AND eventLoc.name = :provinceName)
             OR (eventLoc.locationType = 'DISTRICT' AND eParent1.name = :provinceName)
             OR (eventLoc.locationType = 'SECTOR' AND eParent2.name = :provinceName)
             OR (eventLoc.locationType = 'CELL' AND eParent3.name = :provinceName)
             OR (eventLoc.locationType = 'VILLAGE' AND eParent4.name = :provinceName)
            """)
    List<Registration> findByEventProvinceName(@Param("provinceName") String provinceName);
    
    @Query("""
            SELECT DISTINCT r FROM Registration r
            LEFT JOIN r.attendee.location loc
            LEFT JOIN loc.parent parent1
            LEFT JOIN parent1.parent parent2
            LEFT JOIN parent2.parent parent3
            WHERE
                (loc.locationType = 'DISTRICT' AND loc.id = :districtId)
             OR (loc.locationType = 'SECTOR' AND parent1.id = :districtId)
             OR (loc.locationType = 'CELL' AND parent2.id = :districtId)
             OR (loc.locationType = 'VILLAGE' AND parent3.id = :districtId)
            """)
    List<Registration> findByDistrictId(@Param("districtId") Long districtId);
    
    @Query("""
            SELECT DISTINCT r FROM Registration r
            LEFT JOIN r.attendee.location loc
            LEFT JOIN loc.parent parent1
            LEFT JOIN parent1.parent parent2
            LEFT JOIN parent2.parent parent3
            WHERE
                (loc.locationType = 'DISTRICT' AND loc.name = :districtName)
             OR (loc.locationType = 'SECTOR' AND parent1.name = :districtName)
             OR (loc.locationType = 'CELL' AND parent2.name = :districtName)
             OR (loc.locationType = 'VILLAGE' AND parent3.name = :districtName)
            """)
    List<Registration> findByDistrictName(@Param("districtName") String districtName);
    

    @Query("SELECT r FROM Registration r WHERE r.event = :event AND r.status = :status")
    List<Registration> findByEventAndStatus(@Param("event") Event event, @Param("status") Registration.RegistrationStatus status);
    
    @Query("""
            SELECT DISTINCT r FROM Registration r
            LEFT JOIN r.attendee.location loc
            LEFT JOIN loc.parent parent1
            LEFT JOIN parent1.parent parent2
            LEFT JOIN parent2.parent parent3
            LEFT JOIN parent3.parent parent4
            WHERE (
                (loc.locationType = 'PROVINCE' AND loc.name = :provinceName)
             OR (loc.locationType = 'DISTRICT' AND parent1.name = :provinceName)
             OR (loc.locationType = 'SECTOR' AND parent2.name = :provinceName)
             OR (loc.locationType = 'CELL' AND parent3.name = :provinceName)
             OR (loc.locationType = 'VILLAGE' AND parent4.name = :provinceName)
            ) AND r.status = :status
            """)
    List<Registration> findByProvinceNameAndStatus(@Param("provinceName") String provinceName, @Param("status") Registration.RegistrationStatus status);
    
    @Query("SELECT COUNT(r) FROM Registration r WHERE r.event = :event")
    long countByEvent(@Param("event") Event event);
    
    @Query("SELECT COUNT(r) FROM Registration r WHERE r.event = :event AND r.status = :status")
    long countByEventAndStatus(@Param("event") Event event, @Param("status") Registration.RegistrationStatus status);
    
    @Query("""
            SELECT COUNT(DISTINCT r) FROM Registration r
            LEFT JOIN r.attendee.location loc
            LEFT JOIN loc.parent parent1
            LEFT JOIN parent1.parent parent2
            LEFT JOIN parent2.parent parent3
            LEFT JOIN parent3.parent parent4
            WHERE
                (loc.locationType = 'PROVINCE' AND loc.id = :provinceId)
             OR (loc.locationType = 'DISTRICT' AND parent1.id = :provinceId)
             OR (loc.locationType = 'SECTOR' AND parent2.id = :provinceId)
             OR (loc.locationType = 'CELL' AND parent3.id = :provinceId)
             OR (loc.locationType = 'VILLAGE' AND parent4.id = :provinceId)
            """)
    long countByProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("""
            SELECT COUNT(DISTINCT r) FROM Registration r
            LEFT JOIN r.attendee.location loc
            LEFT JOIN loc.parent parent1
            LEFT JOIN parent1.parent parent2
            LEFT JOIN parent2.parent parent3
            LEFT JOIN parent3.parent parent4
            WHERE
                (loc.locationType = 'PROVINCE' AND loc.name = :provinceName)
             OR (loc.locationType = 'DISTRICT' AND parent1.name = :provinceName)
             OR (loc.locationType = 'SECTOR' AND parent2.name = :provinceName)
             OR (loc.locationType = 'CELL' AND parent3.name = :provinceName)
             OR (loc.locationType = 'VILLAGE' AND parent4.name = :provinceName)
            """)
    long countByProvinceName(@Param("provinceName") String provinceName);
    
    // Pagination for location-based queries
    @Query("""
            SELECT DISTINCT r FROM Registration r
            LEFT JOIN r.attendee.location loc
            LEFT JOIN loc.parent parent1
            LEFT JOIN parent1.parent parent2
            LEFT JOIN parent2.parent parent3
            LEFT JOIN parent3.parent parent4
            WHERE
                (loc.locationType = 'PROVINCE' AND loc.id = :provinceId)
             OR (loc.locationType = 'DISTRICT' AND parent1.id = :provinceId)
             OR (loc.locationType = 'SECTOR' AND parent2.id = :provinceId)
             OR (loc.locationType = 'CELL' AND parent3.id = :provinceId)
             OR (loc.locationType = 'VILLAGE' AND parent4.id = :provinceId)
            """)
    Page<Registration> findByProvinceId(@Param("provinceId") Long provinceId, Pageable pageable);
    
    @Query("""
            SELECT DISTINCT r FROM Registration r
            LEFT JOIN r.attendee.location loc
            LEFT JOIN loc.parent parent1
            LEFT JOIN parent1.parent parent2
            LEFT JOIN parent2.parent parent3
            LEFT JOIN parent3.parent parent4
            WHERE
                (loc.locationType = 'PROVINCE' AND loc.name = :provinceName)
             OR (loc.locationType = 'DISTRICT' AND parent1.name = :provinceName)
             OR (loc.locationType = 'SECTOR' AND parent2.name = :provinceName)
             OR (loc.locationType = 'CELL' AND parent3.name = :provinceName)
             OR (loc.locationType = 'VILLAGE' AND parent4.name = :provinceName)
            """)
    Page<Registration> findByProvinceName(@Param("provinceName") String provinceName, Pageable pageable);
}
