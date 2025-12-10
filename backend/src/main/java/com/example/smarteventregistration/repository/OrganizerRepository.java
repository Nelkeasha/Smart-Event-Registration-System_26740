package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.Organizer;
import com.example.smarteventregistration.entity.Person;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrganizerRepository extends JpaRepository<Organizer, Long> {
    

    List<Organizer> findByOrganizationName(String organizationName);
    List<Organizer> findByOrganizationNameContainingIgnoreCase(String organizationName);
    List<Organizer> findByPerson(Person person);
    List<Organizer> findByPersonId(Long personId);
    List<Organizer> findByRole(Organizer.OrganizerRole role);
    List<Organizer> findByIsActive(Boolean isActive);
    List<Organizer> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
    List<Organizer> findByDescriptionContainingIgnoreCase(String description);
    

    boolean existsByPerson(Person person);
    boolean existsByPersonId(Long personId);
    boolean existsByOrganizationName(String organizationName);
    boolean existsByRole(Organizer.OrganizerRole role);
    boolean existsByIsActive(Boolean isActive);
    

    List<Organizer> findAllByOrderByOrganizationNameAsc();
    List<Organizer> findAllByOrderByCreatedAtDesc();
    List<Organizer> findByRoleOrderByOrganizationNameAsc(Organizer.OrganizerRole role);
    List<Organizer> findByIsActiveOrderByCreatedAtDesc(Boolean isActive);
    List<Organizer> findByOrganizationNameContainingIgnoreCaseOrderByCreatedAtDesc(String organizationName);
    

    Page<Organizer> findAll(Pageable pageable);
    Page<Organizer> findByRole(Organizer.OrganizerRole role, Pageable pageable);
    Page<Organizer> findByIsActive(Boolean isActive, Pageable pageable);
    Page<Organizer> findByOrganizationNameContainingIgnoreCase(String organizationName, Pageable pageable);
    

    @Query("""
            SELECT DISTINCT o FROM Organizer o
            LEFT JOIN o.person.location loc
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
    List<Organizer> findByProvinceId(@Param("provinceId") Long provinceId);
    
    @Query("""
            SELECT DISTINCT o FROM Organizer o
            LEFT JOIN o.person.location loc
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
    List<Organizer> findByProvinceName(@Param("provinceName") String provinceName);
    
    @Query("SELECT o FROM Organizer o WHERE o.role = :role AND o.isActive = true")
    List<Organizer> findActiveOrganizersByRole(@Param("role") Organizer.OrganizerRole role);
    
    @Query("SELECT COUNT(o) FROM Organizer o WHERE o.isActive = true")
    long countActiveOrganizers();
    
    @Query("SELECT COUNT(o) FROM Organizer o WHERE o.role = :role AND o.isActive = true")
    long countActiveOrganizersByRole(@Param("role") Organizer.OrganizerRole role);
    

    @Query("""
            SELECT DISTINCT o FROM Organizer o
            LEFT JOIN o.person.location loc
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
            ) AND o.role = :role
            """)
    List<Organizer> findByProvinceNameAndRole(@Param("provinceName") String provinceName, @Param("role") Organizer.OrganizerRole role);
    
    @Query("SELECT o FROM Organizer o WHERE o.organizationName LIKE %:keyword% OR o.description LIKE %:keyword%")
    List<Organizer> findByKeywordInOrganizationOrDescription(@Param("keyword") String keyword);
    
    // Pagination for location-based queries
    @Query("""
            SELECT DISTINCT o FROM Organizer o
            LEFT JOIN o.person.location loc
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
    Page<Organizer> findByProvinceId(@Param("provinceId") Long provinceId, Pageable pageable);
    
    @Query("""
            SELECT DISTINCT o FROM Organizer o
            LEFT JOIN o.person.location loc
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
    Page<Organizer> findByProvinceName(@Param("provinceName") String provinceName, Pageable pageable);
}
