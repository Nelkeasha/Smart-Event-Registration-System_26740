package com.example.smarteventregistration.service;

import com.example.smarteventregistration.entity.Province;
import com.example.smarteventregistration.repository.ProvinceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ProvinceService {
    
    @Autowired
    private ProvinceRepository provinceRepository;
    
    // Create
    public Province createProvince(Province province) {
        return provinceRepository.save(province);
    }
    
    // Read
    public List<Province> getAllProvinces() {
        return provinceRepository.findAll();
    }
    
    public Optional<Province> getProvinceById(Long id) {
        return provinceRepository.findById(id);
    }
    
    public Optional<Province> getProvinceByCode(String code) {
        return provinceRepository.findByCode(code);
    }
    
    public List<Province> getProvincesByName(String name) {
        return provinceRepository.findByNameContainingIgnoreCase(name);
    }
    
    public List<Province> getProvincesByPopulationGreaterThan(Long population) {
        return provinceRepository.findByPopulationGreaterThan(population);
    }
    
    public List<Province> getProvincesByAreaGreaterThan(Double area) {
        return provinceRepository.findByAreaKm2GreaterThan(area);
    }
    
    public Page<Province> getAllProvinces(Pageable pageable) {
        return provinceRepository.findAll(pageable);
    }
    
    public Page<Province> getProvincesByPopulationGreaterThan(Long population, Pageable pageable) {
        return provinceRepository.findByPopulationGreaterThan(population, pageable);
    }
    
    public Page<Province> getProvincesByName(String name, Pageable pageable) {
        return provinceRepository.findByNameContainingIgnoreCase(name, pageable);
    }
    
    public List<Province> getProvincesOrderedByName() {
        return provinceRepository.findAllByOrderByNameAsc();
    }
    
    public List<Province> getProvincesOrderedByPopulation() {
        return provinceRepository.findAllByOrderByPopulationDesc();
    }
    
    public List<Province> getProvincesOrderedByArea() {
        return provinceRepository.findAllByOrderByAreaKm2Desc();
    }
    
    // Update
    public Province updateProvince(Long id, Province provinceDetails) {
        Province province = provinceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Province not found with id: " + id));
        
        province.setName(provinceDetails.getName());
        province.setCode(provinceDetails.getCode());
        province.setDescription(provinceDetails.getDescription());
        province.setProvinceName(provinceDetails.getProvinceName());
        province.setPopulation(provinceDetails.getPopulation());
        province.setAreaKm2(provinceDetails.getAreaKm2());
        
        return provinceRepository.save(province);
    }
    
    // Delete
    public void deleteProvince(Long id) {
        if (!provinceRepository.existsById(id)) {
            throw new RuntimeException("Province not found with id: " + id);
        }
        provinceRepository.deleteById(id);
    }
    
    // Exists checks
    public boolean existsByName(String name) {
        return provinceRepository.existsByName(name);
    }
    
    public boolean existsByCode(String code) {
        return provinceRepository.existsByCode(code);
    }
    
    public boolean existsByPopulationGreaterThan(Long population) {
        return provinceRepository.existsByPopulationGreaterThan(population);
    }
    
    // Custom queries
    public List<Province> getProvincesWithPopulationGreaterThan(Long population) {
        return provinceRepository.findProvincesWithPopulationGreaterThan(population);
    }
    
    public List<Province> getProvincesByAreaRange(Double minArea, Double maxArea) {
        return provinceRepository.findProvincesByAreaRange(minArea, maxArea);
    }
    
    public long countProvincesWithPopulationGreaterThan(Long population) {
        return provinceRepository.countProvincesWithPopulationGreaterThan(population);
    }
    
    public List<Province> getProvincesByDistrictName(String districtName) {
        return provinceRepository.findProvincesByDistrictName(districtName);
    }
    
    public List<Province> getProvincesWithMoreThanDistricts(int districtCount) {
        return provinceRepository.findProvincesWithMoreThanDistricts(districtCount);
    }
}
