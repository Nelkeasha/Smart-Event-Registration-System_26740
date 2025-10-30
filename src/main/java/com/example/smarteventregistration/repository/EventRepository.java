package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.Event;
import com.example.smarteventregistration.entity.Organizer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    
    // findBy methods
    List<Event> findByTitle(String title);
    List<Event> findByTitleContainingIgnoreCase(String title);
    List<Event> findByLocation(String location);
    List<Event> findByLocationContainingIgnoreCase(String location);
    List<Event> findByOrganizer(Organizer organizer);
    List<Event> findByOrganizerId(Long organizerId);
    List<Event> findByStatus(Event.EventStatus status);
    List<Event> findByStartDateTimeBetween(LocalDateTime startDate, LocalDateTime endDate);
    List<Event> findByEndDateTimeBetween(LocalDateTime startDate, LocalDateTime endDate);
    List<Event> findByMaxCapacity(Integer maxCapacity);
    List<Event> findByMaxCapacityGreaterThan(Integer capacity);
    List<Event> findByCurrentRegistrationsLessThan(Integer registrations);
    List<Event> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
    List<Event> findByRegistrationDeadlineBefore(LocalDateTime deadline);
    List<Event> findByRegistrationDeadlineAfter(LocalDateTime deadline);
    
    // existsBy methods
    boolean existsByTitle(String title);
    boolean existsByOrganizer(Organizer organizer);
    boolean existsByStatus(Event.EventStatus status);
    boolean existsByMaxCapacity(Integer maxCapacity);
    boolean existsByCurrentRegistrationsLessThan(Integer registrations);
    
    // Sorting methods
    List<Event> findAllByOrderByTitleAsc();
    List<Event> findAllByOrderByStartDateTimeAsc();
    List<Event> findAllByOrderByCreatedAtDesc();
    List<Event> findByStatusOrderByStartDateTimeAsc(Event.EventStatus status);
    List<Event> findByOrganizerOrderByStartDateTimeDesc(Organizer organizer);
    List<Event> findByTitleContainingIgnoreCaseOrderByStartDateTimeAsc(String title);
    
    // Pagination methods
    Page<Event> findAll(Pageable pageable);
    Page<Event> findByStatus(Event.EventStatus status, Pageable pageable);
    Page<Event> findByOrganizer(Organizer organizer, Pageable pageable);
    Page<Event> findByTitleContainingIgnoreCase(String title, Pageable pageable);
    Page<Event> findByLocationContainingIgnoreCase(String location, Pageable pageable);
    
    // Custom query methods
    @Query("SELECT e FROM Event e WHERE e.organizer.person.location.cell.sector.district.province.id = :provinceId")
    List<Event> findByProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("SELECT e FROM Event e WHERE e.organizer.person.location.cell.sector.district.province.name = :provinceName")
    List<Event> findByProvinceName(@Param("provinceName") String provinceName);
    
    @Query("SELECT e FROM Event e WHERE e.status = :status AND e.startDateTime > :currentTime")
    List<Event> findUpcomingEventsByStatus(@Param("status") Event.EventStatus status, @Param("currentTime") LocalDateTime currentTime);
    
    @Query("SELECT e FROM Event e WHERE e.currentRegistrations < e.maxCapacity AND e.status = 'ACTIVE'")
    List<Event> findAvailableEvents();
    
    @Query("SELECT e FROM Event e WHERE e.currentRegistrations >= e.maxCapacity")
    List<Event> findFullEvents();
    
    @Query("SELECT COUNT(e) FROM Event e WHERE e.organizer = :organizer")
    long countByOrganizer(@Param("organizer") Organizer organizer);
    
    @Query("SELECT COUNT(e) FROM Event e WHERE e.status = :status")
    long countByStatus(@Param("status") Event.EventStatus status);
    
    // Complex queries
    @Query("SELECT e FROM Event e WHERE e.organizer.person.location.cell.sector.district.province.name = :provinceName AND e.status = :status")
    List<Event> findByProvinceNameAndStatus(@Param("provinceName") String provinceName, @Param("status") Event.EventStatus status);
    
    @Query("SELECT e FROM Event e WHERE e.startDateTime BETWEEN :startDate AND :endDate AND e.status = 'ACTIVE'")
    List<Event> findActiveEventsInDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT e FROM Event e WHERE e.title LIKE %:keyword% OR e.description LIKE %:keyword% OR e.location LIKE %:keyword%")
    List<Event> findByKeywordInTitleOrDescriptionOrLocation(@Param("keyword") String keyword);
    
    // Pagination for location-based queries
    @Query("SELECT e FROM Event e WHERE e.organizer.person.location.cell.sector.district.province.id = :provinceId")
    Page<Event> findByProvinceId(@Param("provinceId") Long provinceId, Pageable pageable);
    
    @Query("SELECT e FROM Event e WHERE e.organizer.person.location.cell.sector.district.province.name = :provinceName")
    Page<Event> findByProvinceName(@Param("provinceName") String provinceName, Pageable pageable);
    
    // Count methods for location-based queries
    @Query("SELECT COUNT(e) FROM Event e WHERE e.organizer.person.location.cell.sector.district.province.id = :provinceId")
    long countByProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("SELECT COUNT(e) FROM Event e WHERE e.organizer.person.location.cell.sector.district.province.name = :provinceName")
    long countByProvinceName(@Param("provinceName") String provinceName);
}
