package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.Cell;
import com.example.smarteventregistration.entity.Village;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VillageRepository extends JpaRepository<Village, Long> {
    
    // findBy methods
    List<Village> findByName(String name);
    List<Village> findByNameContainingIgnoreCase(String name);
    Optional<Village> findByCode(String code);
    List<Village> findByCell(Cell cell);
    List<Village> findByCellId(Long cellId);
    List<Village> findByPopulationGreaterThan(Long population);
    List<Village> findByPopulationBetween(Long minPopulation, Long maxPopulation);
    List<Village> findByAreaKm2GreaterThan(Double area);
    List<Village> findByVillageChief(String villageChief);
    
    // existsBy methods
    boolean existsByName(String name);
    boolean existsByCode(String code);
    boolean existsByCell(Cell cell);
    boolean existsByPopulationGreaterThan(Long population);
    boolean existsByVillageChief(String villageChief);
    
    // Sorting methods
    List<Village> findAllByOrderByNameAsc();
    List<Village> findAllByOrderByPopulationDesc();
    List<Village> findAllByOrderByAreaKm2Desc();
    List<Village> findByCellOrderByNameAsc(Cell cell);
    List<Village> findByNameContainingIgnoreCaseOrderByPopulationDesc(String name);
    List<Village> findByVillageChiefOrderByNameAsc(String villageChief);
    
    // Pagination methods
    Page<Village> findAll(Pageable pageable);
    Page<Village> findByCell(Cell cell, Pageable pageable);
    Page<Village> findByPopulationGreaterThan(Long population, Pageable pageable);
    Page<Village> findByNameContainingIgnoreCase(String name, Pageable pageable);
    
    // Custom query methods
    @Query("SELECT v FROM Village v WHERE v.cell = :cell AND v.population > :population")
    List<Village> findVillagesByCellWithPopulationGreaterThan(@Param("cell") Cell cell, @Param("population") Long population);
    
    @Query("SELECT v FROM Village v WHERE v.areaKm2 BETWEEN :minArea AND :maxArea")
    List<Village> findVillagesByAreaRange(@Param("minArea") Double minArea, @Param("maxArea") Double maxArea);
    
    @Query("SELECT COUNT(v) FROM Village v WHERE v.cell = :cell")
    long countVillagesByCell(@Param("cell") Cell cell);
    
    // Complex queries with joins
    @Query("SELECT v FROM Village v WHERE v.villageChief = :chiefName")
    List<Village> findVillagesByChiefName(@Param("chiefName") String chiefName);
    
    @Query("SELECT v FROM Village v WHERE v.population > :population ORDER BY v.population DESC")
    List<Village> findVillagesWithPopulationGreaterThanOrdered(@Param("population") Long population);
    
    // Count methods
    @Query("SELECT COUNT(v) FROM Village v WHERE v.cell.id = :cellId")
    long countVillagesByCellId(@Param("cellId") Long cellId);
}
