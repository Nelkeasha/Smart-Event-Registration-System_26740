package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.Location;
import com.example.smarteventregistration.entity.Person;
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
public interface PersonRepository extends JpaRepository<Person, Long> {

       // findBy methods
       List<Person> findByFirstName(String firstName);

       List<Person> findByLastName(String lastName);

       List<Person> findByFirstNameContainingIgnoreCase(String firstName);

       List<Person> findByLastNameContainingIgnoreCase(String lastName);

       List<Person> findByFirstNameAndLastName(String firstName, String lastName);

       Optional<Person> findByEmail(String email);

       @Query("SELECT p FROM Person p LEFT JOIN FETCH p.organizer WHERE p.email = :email")
       Optional<Person> findByEmailWithOrganizer(@Param("email") String email);

       List<Person> findByPhoneNumber(String phoneNumber);

       List<Person> findByLocation(Location location);

       List<Person> findByLocationId(Long locationId);

       List<Person> findByGender(Person.Gender gender);

       List<Person> findByNationalId(String nationalId);

       List<Person> findByDateOfBirthBetween(LocalDateTime startDate, LocalDateTime endDate);

       List<Person> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);

       Optional<Person> findByResetToken(String resetToken);

       // existsBy methods
       boolean existsByEmail(String email);

       boolean existsByPhoneNumber(String phoneNumber);

       boolean existsByNationalId(String nationalId);

       boolean existsByLocation(Location location);

       boolean existsByGender(Person.Gender gender);

       // Sorting methods
       List<Person> findAllByOrderByFirstNameAsc();

       List<Person> findAllByOrderByLastNameAsc();

       List<Person> findAllByOrderByCreatedAtDesc();

       List<Person> findByLocationOrderByFirstNameAsc(Location location);

       List<Person> findByGenderOrderByFirstNameAsc(Person.Gender gender);

       List<Person> findByFirstNameContainingIgnoreCaseOrderByLastNameAsc(String firstName);

       // Pagination methods
       Page<Person> findAll(Pageable pageable);

       Page<Person> findByLocation(Location location, Pageable pageable);

       Page<Person> findByGender(Person.Gender gender, Pageable pageable);

       Page<Person> findByFirstNameContainingIgnoreCase(String firstName, Pageable pageable);

       Page<Person> findByLastNameContainingIgnoreCase(String lastName, Pageable pageable);

       // Location-based queries using hierarchy traversal
       @Query("SELECT DISTINCT p FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE (l.locationType = 'PROVINCE' AND l.id = :provinceId) OR " +
                     "(l.locationType = 'DISTRICT' AND l.parent.id = :provinceId) OR " +
                     "(l.locationType = 'SECTOR' AND l.parent.parent.id = :provinceId) OR " +
                     "(l.locationType = 'CELL' AND l.parent.parent.parent.id = :provinceId) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.parent.parent.parent.id = :provinceId)")
       List<Person> findByProvinceId(@Param("provinceId") Long provinceId);

       @Query("SELECT DISTINCT p FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE (l.locationType = 'PROVINCE' AND l.name = :provinceName) OR " +
                     "(l.locationType = 'DISTRICT' AND l.parent.name = :provinceName) OR " +
                     "(l.locationType = 'SECTOR' AND l.parent.parent.name = :provinceName) OR " +
                     "(l.locationType = 'CELL' AND l.parent.parent.parent.name = :provinceName) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.parent.parent.parent.name = :provinceName)")
       List<Person> findByProvinceName(@Param("provinceName") String provinceName);

       @Query("SELECT DISTINCT p FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE (l.locationType = 'DISTRICT' AND l.id = :districtId) OR " +
                     "(l.locationType = 'SECTOR' AND l.parent.id = :districtId) OR " +
                     "(l.locationType = 'CELL' AND l.parent.parent.id = :districtId) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.parent.parent.id = :districtId)")
       List<Person> findByDistrictId(@Param("districtId") Long districtId);

       @Query("SELECT DISTINCT p FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE (l.locationType = 'DISTRICT' AND l.name = :districtName) OR " +
                     "(l.locationType = 'SECTOR' AND l.parent.name = :districtName) OR " +
                     "(l.locationType = 'CELL' AND l.parent.parent.name = :districtName) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.parent.parent.name = :districtName)")
       List<Person> findByDistrictName(@Param("districtName") String districtName);

       @Query("SELECT DISTINCT p FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE (l.locationType = 'SECTOR' AND l.id = :sectorId) OR " +
                     "(l.locationType = 'CELL' AND l.parent.id = :sectorId) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.parent.id = :sectorId)")
       List<Person> findBySectorId(@Param("sectorId") Long sectorId);

       @Query("SELECT DISTINCT p FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE (l.locationType = 'SECTOR' AND l.name = :sectorName) OR " +
                     "(l.locationType = 'CELL' AND l.parent.name = :sectorName) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.parent.name = :sectorName)")
       List<Person> findBySectorName(@Param("sectorName") String sectorName);

       @Query("SELECT DISTINCT p FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE (l.locationType = 'CELL' AND l.id = :cellId) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.id = :cellId)")
       List<Person> findByCellId(@Param("cellId") Long cellId);

       @Query("SELECT DISTINCT p FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE (l.locationType = 'CELL' AND l.name = :cellName) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.name = :cellName)")
       List<Person> findByCellName(@Param("cellName") String cellName);

       // Complex location-based queries
       @Query("SELECT DISTINCT p FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE ((l.locationType = 'PROVINCE' AND l.name = :provinceName) OR " +
                     "(l.locationType = 'DISTRICT' AND l.parent.name = :provinceName) OR " +
                     "(l.locationType = 'SECTOR' AND l.parent.parent.name = :provinceName) OR " +
                     "(l.locationType = 'CELL' AND l.parent.parent.parent.name = :provinceName) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.parent.parent.parent.name = :provinceName)) " +
                     "AND p.gender = :gender")
       List<Person> findByProvinceNameAndGender(@Param("provinceName") String provinceName,
                     @Param("gender") Person.Gender gender);

       @Query("SELECT COUNT(DISTINCT p) FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE (l.locationType = 'PROVINCE' AND l.id = :provinceId) OR " +
                     "(l.locationType = 'DISTRICT' AND l.parent.id = :provinceId) OR " +
                     "(l.locationType = 'SECTOR' AND l.parent.parent.id = :provinceId) OR " +
                     "(l.locationType = 'CELL' AND l.parent.parent.parent.id = :provinceId) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.parent.parent.parent.id = :provinceId)")
       long countByProvinceId(@Param("provinceId") Long provinceId);

       @Query("SELECT COUNT(DISTINCT p) FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE (l.locationType = 'PROVINCE' AND l.name = :provinceName) OR " +
                     "(l.locationType = 'DISTRICT' AND l.parent.name = :provinceName) OR " +
                     "(l.locationType = 'SECTOR' AND l.parent.parent.name = :provinceName) OR " +
                     "(l.locationType = 'CELL' AND l.parent.parent.parent.name = :provinceName) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.parent.parent.parent.name = :provinceName)")
       long countByProvinceName(@Param("provinceName") String provinceName);

       // Pagination for location-based queries
       @Query("SELECT DISTINCT p FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE (l.locationType = 'PROVINCE' AND l.id = :provinceId) OR " +
                     "(l.locationType = 'DISTRICT' AND l.parent.id = :provinceId) OR " +
                     "(l.locationType = 'SECTOR' AND l.parent.parent.id = :provinceId) OR " +
                     "(l.locationType = 'CELL' AND l.parent.parent.parent.id = :provinceId) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.parent.parent.parent.id = :provinceId)")
       Page<Person> findByProvinceId(@Param("provinceId") Long provinceId, Pageable pageable);

       @Query("SELECT DISTINCT p FROM Person p JOIN Location l ON p.location.id = l.id " +
                     "WHERE (l.locationType = 'PROVINCE' AND l.name = :provinceName) OR " +
                     "(l.locationType = 'DISTRICT' AND l.parent.name = :provinceName) OR " +
                     "(l.locationType = 'SECTOR' AND l.parent.parent.name = :provinceName) OR " +
                     "(l.locationType = 'CELL' AND l.parent.parent.parent.name = :provinceName) OR " +
                     "(l.locationType = 'VILLAGE' AND l.parent.parent.parent.parent.name = :provinceName)")
       Page<Person> findByProvinceName(@Param("provinceName") String provinceName, Pageable pageable);
}
