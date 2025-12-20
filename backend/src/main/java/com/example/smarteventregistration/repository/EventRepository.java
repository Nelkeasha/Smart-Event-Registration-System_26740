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
    

    boolean existsByTitle(String title);
    boolean existsByOrganizer(Organizer organizer);
    boolean existsByStatus(Event.EventStatus status);
    boolean existsByMaxCapacity(Integer maxCapacity);
    boolean existsByCurrentRegistrationsLessThan(Integer registrations);
    

    List<Event> findAllByOrderByTitleAsc();
    List<Event> findAllByOrderByStartDateTimeAsc();
    List<Event> findAllByOrderByCreatedAtDesc();
    List<Event> findByStatusOrderByStartDateTimeAsc(Event.EventStatus status);
    List<Event> findByOrganizerOrderByStartDateTimeDesc(Organizer organizer);
    List<Event> findByTitleContainingIgnoreCaseOrderByStartDateTimeAsc(String title);
    

    Page<Event> findAll(Pageable pageable);
    Page<Event> findByStatus(Event.EventStatus status, Pageable pageable);
    Page<Event> findByOrganizer(Organizer organizer, Pageable pageable);
    Page<Event> findByTitleContainingIgnoreCase(String title, Pageable pageable);
    Page<Event> findByLocationContainingIgnoreCase(String location, Pageable pageable);
    

    @Query("""
            SELECT DISTINCT e FROM Event e
            LEFT JOIN e.organizer.person.location loc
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
    List<Event> findByProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("""
            SELECT DISTINCT e FROM Event e
            LEFT JOIN e.organizer.person.location loc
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
    

    @Query("""
            SELECT DISTINCT e FROM Event e
            LEFT JOIN e.organizer.person.location loc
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
            ) AND e.status = :status
            """)
    List<Event> findByProvinceNameAndStatus(@Param("provinceName") String provinceName, @Param("status") Event.EventStatus status);
    
    @Query("SELECT e FROM Event e WHERE e.startDateTime BETWEEN :startDate AND :endDate AND e.status = 'ACTIVE'")
    List<Event> findActiveEventsInDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT e FROM Event e WHERE " +
           "(LOWER(e.title) LIKE LOWER(CONCAT('%', :keyword, '%'))) OR " +
           "(LOWER(e.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) OR " +
           "(LOWER(e.location) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    List<Event> findByKeywordInTitleOrDescriptionOrLocation(@Param("keyword") String keyword);
    
    // Pagination for location-based queries
    @Query("""
            SELECT DISTINCT e FROM Event e
            LEFT JOIN e.organizer.person.location loc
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
    Page<Event> findByProvinceId(@Param("provinceId") Long provinceId, Pageable pageable);
    
    @Query("""
            SELECT DISTINCT e FROM Event e
            LEFT JOIN e.organizer.person.location loc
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
    Page<Event> findByProvinceName(@Param("provinceName") String provinceName, Pageable pageable);
    
    // Count methods for location-based queries
    @Query("""
            SELECT COUNT(DISTINCT e) FROM Event e
            LEFT JOIN e.organizer.person.location loc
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
            SELECT COUNT(DISTINCT e) FROM Event e
            LEFT JOIN e.organizer.person.location loc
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

    @Query("SELECT e FROM Event e WHERE e.status = :status AND e.startDateTime > :currentTime")
    List<Event> findByStatusAndStartDateTimeAfter(
        @Param("status") Event.EventStatus status, 
        @Param("currentTime") LocalDateTime currentTime
    );
    
    @Query("SELECT e FROM Event e WHERE e.status = :status AND e.startDateTime BETWEEN :startDate AND :endDate")
    List<Event> findByStatusAndStartDateTimeBetween(
        @Param("status") Event.EventStatus status, 
        @Param("startDate") LocalDateTime startDate, 
        @Param("endDate") LocalDateTime endDate
    );
}
