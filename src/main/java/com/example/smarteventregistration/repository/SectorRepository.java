package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.District;
import com.example.smarteventregistration.entity.Sector;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SectorRepository extends JpaRepository<Sector, Long> {
    
    // findBy methods
    List<Sector> findByName(String name);
    List<Sector> findByNameContainingIgnoreCase(String name);
    Optional<Sector> findByCode(String code);
    List<Sector> findByDistrict(District district);
    List<Sector> findByDistrictId(Long districtId);
    List<Sector> findByPopulationGreaterThan(Long population);
    List<Sector> findByPopulationBetween(Long minPopulation, Long maxPopulation);
    List<Sector> findByAreaKm2GreaterThan(Double area);
    
    // existsBy methods
    boolean existsByName(String name);
    boolean existsByCode(String code);
    boolean existsByDistrict(District district);
    boolean existsByPopulationGreaterThan(Long population);
    
    // Sorting methods
    List<Sector> findAllByOrderByNameAsc();
    List<Sector> findAllByOrderByPopulationDesc();
    List<Sector> findAllByOrderByAreaKm2Desc();
    List<Sector> findByDistrictOrderByNameAsc(District district);
    List<Sector> findByNameContainingIgnoreCaseOrderByPopulationDesc(String name);
    
    // Pagination methods
    Page<Sector> findAll(Pageable pageable);
    Page<Sector> findByDistrict(District district, Pageable pageable);
    Page<Sector> findByPopulationGreaterThan(Long population, Pageable pageable);
    Page<Sector> findByNameContainingIgnoreCase(String name, Pageable pageable);
    
    // Custom query methods
    @Query("SELECT s FROM Sector s WHERE s.district = :district AND s.population > :population")
    List<Sector> findSectorsByDistrictWithPopulationGreaterThan(@Param("district") District district, @Param("population") Long population);
    
    @Query("SELECT s FROM Sector s WHERE s.areaKm2 BETWEEN :minArea AND :maxArea")
    List<Sector> findSectorsByAreaRange(@Param("minArea") Double minArea, @Param("maxArea") Double maxArea);
    
    @Query("SELECT COUNT(s) FROM Sector s WHERE s.district = :district")
    long countSectorsByDistrict(@Param("district") District district);
    
    // Complex queries with joins
    @Query("SELECT s FROM Sector s JOIN s.cells c WHERE c.name = :cellName")
    List<Sector> findSectorsByCellName(@Param("cellName") String cellName);
    
    @Query("SELECT s FROM Sector s WHERE SIZE(s.cells) > :cellCount")
    List<Sector> findSectorsWithMoreThanCells(@Param("cellCount") int cellCount);
}
