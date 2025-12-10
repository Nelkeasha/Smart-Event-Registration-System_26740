package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.AttendanceRecord;
import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.Registration;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {

        // findBy methods
        List<AttendanceRecord> findByEvent(Event event);

        List<AttendanceRecord> findByEventId(Long eventId);

        List<AttendanceRecord> findByRegistration(Registration registration);

        List<AttendanceRecord> findByRegistrationId(Long registrationId);

        List<AttendanceRecord> findByScannerId(String scannerId);

        List<AttendanceRecord> findByScannerLocation(String scannerLocation);

        List<AttendanceRecord> findByScannerLocationContainingIgnoreCase(String scannerLocation);

        List<AttendanceRecord> findByCheckInTimeBetween(LocalDateTime startDate, LocalDateTime endDate);

        List<AttendanceRecord> findByCheckOutTimeBetween(LocalDateTime startDate, LocalDateTime endDate);

        List<AttendanceRecord> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);

        List<AttendanceRecord> findByNotesContainingIgnoreCase(String notes);

        // existsBy methods
        boolean existsByRegistration(Registration registration);

        boolean existsByRegistrationId(Long registrationId);

        boolean existsByScannerId(String scannerId);

        boolean existsByScannerLocation(String scannerLocation);

        // Sorting methods
        List<AttendanceRecord> findAllByOrderByCheckInTimeDesc();

        List<AttendanceRecord> findAllByOrderByCreatedAtDesc();

        List<AttendanceRecord> findByEventOrderByCheckInTimeDesc(Event event);

        List<AttendanceRecord> findByScannerIdOrderByCheckInTimeDesc(String scannerId);

        List<AttendanceRecord> findByScannerLocationContainingIgnoreCaseOrderByCheckInTimeDesc(String scannerLocation);

        // Pagination methods
        @org.springframework.lang.NonNull
        Page<AttendanceRecord> findAll(@org.springframework.lang.NonNull Pageable pageable);

        Page<AttendanceRecord> findByEvent(Event event, @org.springframework.lang.NonNull Pageable pageable);

        Page<AttendanceRecord> findByScannerId(String scannerId, @org.springframework.lang.NonNull Pageable pageable);

        Page<AttendanceRecord> findByScannerLocationContainingIgnoreCase(String scannerLocation,
                        @org.springframework.lang.NonNull Pageable pageable);

        // Custom query methods for location-based queries
        @Query("""
                        SELECT DISTINCT ar FROM AttendanceRecord ar
                        LEFT JOIN ar.registration.attendee.location loc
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
        List<AttendanceRecord> findByProvinceId(@Param("provinceId") Long provinceId);

        @Query("""
                        SELECT DISTINCT ar FROM AttendanceRecord ar
                        LEFT JOIN ar.registration.attendee.location loc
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
        List<AttendanceRecord> findByProvinceName(@Param("provinceName") String provinceName);

        @Query("""
                        SELECT DISTINCT ar FROM AttendanceRecord ar
                        LEFT JOIN ar.event.organizer.person.location eventLoc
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
        List<AttendanceRecord> findByEventProvinceId(@Param("provinceId") Long provinceId);

        @Query("""
                        SELECT DISTINCT ar FROM AttendanceRecord ar
                        LEFT JOIN ar.event.organizer.person.location eventLoc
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
        List<AttendanceRecord> findByEventProvinceName(@Param("provinceName") String provinceName);

        @Query("""
                        SELECT DISTINCT ar FROM AttendanceRecord ar
                        LEFT JOIN ar.registration.attendee.location loc
                        LEFT JOIN loc.parent parent1
                        LEFT JOIN parent1.parent parent2
                        LEFT JOIN parent2.parent parent3
                        WHERE
                            (loc.locationType = 'DISTRICT' AND loc.id = :districtId)
                         OR (loc.locationType = 'SECTOR' AND parent1.id = :districtId)
                         OR (loc.locationType = 'CELL' AND parent2.id = :districtId)
                         OR (loc.locationType = 'VILLAGE' AND parent3.id = :districtId)
                        """)
        List<AttendanceRecord> findByDistrictId(@Param("districtId") Long districtId);

        @Query("""
                        SELECT DISTINCT ar FROM AttendanceRecord ar
                        LEFT JOIN ar.registration.attendee.location loc
                        LEFT JOIN loc.parent parent1
                        LEFT JOIN parent1.parent parent2
                        LEFT JOIN parent2.parent parent3
                        WHERE
                            (loc.locationType = 'DISTRICT' AND loc.name = :districtName)
                         OR (loc.locationType = 'SECTOR' AND parent1.name = :districtName)
                         OR (loc.locationType = 'CELL' AND parent2.name = :districtName)
                         OR (loc.locationType = 'VILLAGE' AND parent3.name = :districtName)
                        """)
        List<AttendanceRecord> findByDistrictName(@Param("districtName") String districtName);

        // Complex queries
        @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.event = :event AND ar.checkOutTime IS NULL")
        List<AttendanceRecord> findActiveAttendanceByEvent(@Param("event") Event event);

        @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.event = :event AND ar.checkOutTime IS NOT NULL")
        List<AttendanceRecord> findCompletedAttendanceByEvent(@Param("event") Event event);

        @Query("""
                        SELECT DISTINCT ar FROM AttendanceRecord ar
                        LEFT JOIN ar.registration.attendee.location loc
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
                        ) AND ar.checkOutTime IS NULL
                        """)
        List<AttendanceRecord> findActiveAttendanceByProvinceName(@Param("provinceName") String provinceName);

        @Query("SELECT COUNT(ar) FROM AttendanceRecord ar WHERE ar.event = :event")
        long countByEvent(@Param("event") Event event);

        @Query("SELECT COUNT(ar) FROM AttendanceRecord ar WHERE ar.event = :event AND ar.checkOutTime IS NULL")
        long countActiveAttendanceByEvent(@Param("event") Event event);

        @Query("""
                        SELECT COUNT(DISTINCT ar) FROM AttendanceRecord ar
                        LEFT JOIN ar.registration.attendee.location loc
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
                        SELECT COUNT(DISTINCT ar) FROM AttendanceRecord ar
                        LEFT JOIN ar.registration.attendee.location loc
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
                        SELECT DISTINCT ar FROM AttendanceRecord ar
                        LEFT JOIN ar.registration.attendee.location loc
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
        Page<AttendanceRecord> findByProvinceId(@Param("provinceId") Long provinceId,
                        @org.springframework.lang.NonNull Pageable pageable);

        @Query("""
                        SELECT DISTINCT ar FROM AttendanceRecord ar
                        LEFT JOIN ar.registration.attendee.location loc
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
        Page<AttendanceRecord> findByProvinceName(@Param("provinceName") String provinceName,
                        @org.springframework.lang.NonNull Pageable pageable);
}
