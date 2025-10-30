package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.Province;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProvinceRepository extends JpaRepository<Province, Long> {
    
    // findBy methods
    List<Province> findByName(String name);
    List<Province> findByNameContainingIgnoreCase(String name);
    Optional<Province> findByCode(String code);
    List<Province> findByPopulationGreaterThan(Long population);
    List<Province> findByPopulationBetween(Long minPopulation, Long maxPopulation);
    List<Province> findByAreaKm2GreaterThan(Double area);
    
    // existsBy methods
    boolean existsByName(String name);
    boolean existsByCode(String code);
    boolean existsByPopulationGreaterThan(Long population);
    
    // Sorting methods
    List<Province> findAllByOrderByNameAsc();
    List<Province> findAllByOrderByPopulationDesc();
    List<Province> findAllByOrderByAreaKm2Desc();
    List<Province> findByNameContainingIgnoreCaseOrderByPopulationDesc(String name);
    
    // Pagination methods
    Page<Province> findAll(Pageable pageable);
    Page<Province> findByPopulationGreaterThan(Long population, Pageable pageable);
    Page<Province> findByNameContainingIgnoreCase(String name, Pageable pageable);
    
    // Custom query methods
    @Query("SELECT p FROM Province p WHERE p.population > :population ORDER BY p.population DESC")
    List<Province> findProvincesWithPopulationGreaterThan(@Param("population") Long population);
    
    @Query("SELECT p FROM Province p WHERE p.areaKm2 BETWEEN :minArea AND :maxArea")
    List<Province> findProvincesByAreaRange(@Param("minArea") Double minArea, @Param("maxArea") Double maxArea);
    
    @Query("SELECT COUNT(p) FROM Province p WHERE p.population > :population")
    long countProvincesWithPopulationGreaterThan(@Param("population") Long population);
    
    // Complex queries with joins
    @Query("SELECT p FROM Province p JOIN p.districts d WHERE d.name = :districtName")
    List<Province> findProvincesByDistrictName(@Param("districtName") String districtName);
    
    @Query("SELECT p FROM Province p WHERE SIZE(p.districts) > :districtCount")
    List<Province> findProvincesWithMoreThanDistricts(@Param("districtCount") int districtCount);
}
