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
    Page<AttendanceRecord> findAll(Pageable pageable);
    Page<AttendanceRecord> findByEvent(Event event, Pageable pageable);
    Page<AttendanceRecord> findByScannerId(String scannerId, Pageable pageable);
    Page<AttendanceRecord> findByScannerLocationContainingIgnoreCase(String scannerLocation, Pageable pageable);
    
    // Custom query methods for location-based queries
    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.registration.attendee.location.cell.sector.district.province.id = :provinceId")
    List<AttendanceRecord> findByProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.registration.attendee.location.cell.sector.district.province.name = :provinceName")
    List<AttendanceRecord> findByProvinceName(@Param("provinceName") String provinceName);
    
    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.event.organizer.person.location.cell.sector.district.province.id = :provinceId")
    List<AttendanceRecord> findByEventProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.event.organizer.person.location.cell.sector.district.province.name = :provinceName")
    List<AttendanceRecord> findByEventProvinceName(@Param("provinceName") String provinceName);
    
    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.registration.attendee.location.cell.sector.district.id = :districtId")
    List<AttendanceRecord> findByDistrictId(@Param("districtId") Long districtId);
    
    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.registration.attendee.location.cell.sector.district.name = :districtName")
    List<AttendanceRecord> findByDistrictName(@Param("districtName") String districtName);
    
    // Complex queries
    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.event = :event AND ar.checkOutTime IS NULL")
    List<AttendanceRecord> findActiveAttendanceByEvent(@Param("event") Event event);
    
    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.event = :event AND ar.checkOutTime IS NOT NULL")
    List<AttendanceRecord> findCompletedAttendanceByEvent(@Param("event") Event event);
    
    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.registration.attendee.location.cell.sector.district.province.name = :provinceName AND ar.checkOutTime IS NULL")
    List<AttendanceRecord> findActiveAttendanceByProvinceName(@Param("provinceName") String provinceName);
    
    @Query("SELECT COUNT(ar) FROM AttendanceRecord ar WHERE ar.event = :event")
    long countByEvent(@Param("event") Event event);
    
    @Query("SELECT COUNT(ar) FROM AttendanceRecord ar WHERE ar.event = :event AND ar.checkOutTime IS NULL")
    long countActiveAttendanceByEvent(@Param("event") Event event);
    
    @Query("SELECT COUNT(ar) FROM AttendanceRecord ar WHERE ar.registration.attendee.location.cell.sector.district.province.id = :provinceId")
    long countByProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("SELECT COUNT(ar) FROM AttendanceRecord ar WHERE ar.registration.attendee.location.cell.sector.district.province.name = :provinceName")
    long countByProvinceName(@Param("provinceName") String provinceName);
    
    // Pagination for location-based queries
    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.registration.attendee.location.cell.sector.district.province.id = :provinceId")
    Page<AttendanceRecord> findByProvinceId(@Param("provinceId") Long provinceId, Pageable pageable);
    
    @Query("SELECT ar FROM AttendanceRecord ar WHERE ar.registration.attendee.location.cell.sector.district.province.name = :provinceName")
    Page<AttendanceRecord> findByProvinceName(@Param("provinceName") String provinceName, Pageable pageable);
}
