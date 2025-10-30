package com.example.smarteventregistration.repository;

import com.example.smarteventregistration.entity.District;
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
public interface DistrictRepository extends JpaRepository<District, Long> {
    
    // findBy methods
    List<District> findByName(String name);
    List<District> findByNameContainingIgnoreCase(String name);
    Optional<District> findByCode(String code);
    List<District> findByProvince(Province province);
    List<District> findByProvinceId(Long provinceId);
    List<District> findByPopulationGreaterThan(Long population);
    List<District> findByPopulationBetween(Long minPopulation, Long maxPopulation);
    List<District> findByAreaKm2GreaterThan(Double area);
    
    // existsBy methods
    boolean existsByName(String name);
    boolean existsByCode(String code);
    boolean existsByProvince(Province province);
    boolean existsByPopulationGreaterThan(Long population);
    
    // Sorting methods
    List<District> findAllByOrderByNameAsc();
    List<District> findAllByOrderByPopulationDesc();
    List<District> findAllByOrderByAreaKm2Desc();
    List<District> findByProvinceOrderByNameAsc(Province province);
    List<District> findByNameContainingIgnoreCaseOrderByPopulationDesc(String name);
    
    // Pagination methods
    Page<District> findAll(Pageable pageable);
    Page<District> findByProvince(Province province, Pageable pageable);
    Page<District> findByPopulationGreaterThan(Long population, Pageable pageable);
    Page<District> findByNameContainingIgnoreCase(String name, Pageable pageable);
    
    // Custom query methods
    @Query("SELECT d FROM District d WHERE d.province = :province AND d.population > :population")
    List<District> findDistrictsByProvinceWithPopulationGreaterThan(@Param("province") Province province, @Param("population") Long population);
    
    @Query("SELECT d FROM District d WHERE d.areaKm2 BETWEEN :minArea AND :maxArea")
    List<District> findDistrictsByAreaRange(@Param("minArea") Double minArea, @Param("maxArea") Double maxArea);
    
    @Query("SELECT COUNT(d) FROM District d WHERE d.province = :province")
    long countDistrictsByProvince(@Param("province") Province province);
    
    // Complex queries with joins
    @Query("SELECT d FROM District d JOIN d.sectors s WHERE s.name = :sectorName")
    List<District> findDistrictsBySectorName(@Param("sectorName") String sectorName);
    
    @Query("SELECT d FROM District d WHERE SIZE(d.sectors) > :sectorCount")
    List<District> findDistrictsWithMoreThanSectors(@Param("sectorCount") int sectorCount);
}
