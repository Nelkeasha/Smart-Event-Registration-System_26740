package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.Cell;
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
public interface CellRepository extends JpaRepository<Cell, Long> {
    
    // findBy methods
    List<Cell> findByName(String name);
    List<Cell> findByNameContainingIgnoreCase(String name);
    Optional<Cell> findByCode(String code);
    List<Cell> findBySector(Sector sector);
    List<Cell> findBySectorId(Long sectorId);
    List<Cell> findByPopulationGreaterThan(Long population);
    List<Cell> findByPopulationBetween(Long minPopulation, Long maxPopulation);
    List<Cell> findByAreaKm2GreaterThan(Double area);
    
    // existsBy methods
    boolean existsByName(String name);
    boolean existsByCode(String code);
    boolean existsBySector(Sector sector);
    boolean existsByPopulationGreaterThan(Long population);
    
    // Sorting methods
    List<Cell> findAllByOrderByNameAsc();
    List<Cell> findAllByOrderByPopulationDesc();
    List<Cell> findAllByOrderByAreaKm2Desc();
    List<Cell> findBySectorOrderByNameAsc(Sector sector);
    List<Cell> findByNameContainingIgnoreCaseOrderByPopulationDesc(String name);
    
    // Pagination methods
    Page<Cell> findAll(Pageable pageable);
    Page<Cell> findBySector(Sector sector, Pageable pageable);
    Page<Cell> findByPopulationGreaterThan(Long population, Pageable pageable);
    Page<Cell> findByNameContainingIgnoreCase(String name, Pageable pageable);
    
    // Custom query methods
    @Query("SELECT c FROM Cell c WHERE c.sector = :sector AND c.population > :population")
    List<Cell> findCellsBySectorWithPopulationGreaterThan(@Param("sector") Sector sector, @Param("population") Long population);
    
    @Query("SELECT c FROM Cell c WHERE c.areaKm2 BETWEEN :minArea AND :maxArea")
    List<Cell> findCellsByAreaRange(@Param("minArea") Double minArea, @Param("maxArea") Double maxArea);
    
    @Query("SELECT COUNT(c) FROM Cell c WHERE c.sector = :sector")
    long countCellsBySector(@Param("sector") Sector sector);
    
    // Complex queries with joins
    @Query("SELECT c FROM Cell c JOIN c.villages v WHERE v.name = :villageName")
    List<Cell> findCellsByVillageName(@Param("villageName") String villageName);
    
    @Query("SELECT c FROM Cell c WHERE SIZE(c.villages) > :villageCount")
    List<Cell> findCellsWithMoreThanVillages(@Param("villageCount") int villageCount);
}
