package com.example.smarteventregistration.service;

import com.example.smarteventregistration.entity.Village;
import com.example.smarteventregistration.repository.VillageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class VillageService {
    
    @Autowired
    private VillageRepository villageRepository;
    
    // Create
    public Village createVillage(Village village) {
        return villageRepository.save(village);
    }
    
    // Read
    public List<Village> getAllVillages() {
        return villageRepository.findAll();
    }
    
    public Optional<Village> getVillageById(Long id) {
        return villageRepository.findById(id);
    }
    
    public Optional<Village> getVillageByCode(String code) {
        return villageRepository.findByCode(code);
    }
    
    public List<Village> getVillagesByName(String name) {
        return villageRepository.findByNameContainingIgnoreCase(name);
    }
    
    public List<Village> getVillagesByPopulationGreaterThan(Long population) {
        return villageRepository.findByPopulationGreaterThan(population);
    }
    
    public List<Village> getVillagesByAreaGreaterThan(Double area) {
        return villageRepository.findByAreaKm2GreaterThan(area);
    }
    
    public List<Village> getVillagesByVillageChief(String villageChief) {
        return villageRepository.findByVillageChief(villageChief);
    }
    
    public Page<Village> getAllVillages(Pageable pageable) {
        return villageRepository.findAll(pageable);
    }
    
    public Page<Village> getVillagesByPopulationGreaterThan(Long population, Pageable pageable) {
        return villageRepository.findByPopulationGreaterThan(population, pageable);
    }
    
    public Page<Village> getVillagesByName(String name, Pageable pageable) {
        return villageRepository.findByNameContainingIgnoreCase(name, pageable);
    }
    
    public List<Village> getVillagesOrderedByName() {
        return villageRepository.findAllByOrderByNameAsc();
    }
    
    public List<Village> getVillagesOrderedByPopulation() {
        return villageRepository.findAllByOrderByPopulationDesc();
    }
    
    public List<Village> getVillagesOrderedByArea() {
        return villageRepository.findAllByOrderByAreaKm2Desc();
    }
    
    public List<Village> getVillagesByVillageChiefOrderedByName(String villageChief) {
        return villageRepository.findByVillageChiefOrderByNameAsc(villageChief);
    }
    
    public List<Village> getVillagesByNameOrderedByPopulation(String name) {
        return villageRepository.findByNameContainingIgnoreCaseOrderByPopulationDesc(name);
    }
    
    // Update
    public Village updateVillage(Long id, Village villageDetails) {
        Village village = villageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Village not found with id: " + id));
        
        village.setName(villageDetails.getName());
        village.setCode(villageDetails.getCode());
        village.setDescription(villageDetails.getDescription());
        village.setPopulation(villageDetails.getPopulation());
        village.setAreaKm2(villageDetails.getAreaKm2());
        village.setVillageChief(villageDetails.getVillageChief());
        
        return villageRepository.save(village);
    }
    
    // Delete
    public void deleteVillage(Long id) {
        if (!villageRepository.existsById(id)) {
            throw new RuntimeException("Village not found with id: " + id);
        }
        villageRepository.deleteById(id);
    }
    
    // Exists checks
    public boolean existsByName(String name) {
        return villageRepository.existsByName(name);
    }
    
    public boolean existsByCode(String code) {
        return villageRepository.existsByCode(code);
    }
    
    public boolean existsByPopulationGreaterThan(Long population) {
        return villageRepository.existsByPopulationGreaterThan(population);
    }
    
    public boolean existsByVillageChief(String villageChief) {
        return villageRepository.existsByVillageChief(villageChief);
    }
    
    // Custom queries
    public List<Village> getVillagesByAreaRange(Double minArea, Double maxArea) {
        return villageRepository.findVillagesByAreaRange(minArea, maxArea);
    }
    
    public List<Village> getVillagesByChiefName(String chiefName) {
        return villageRepository.findVillagesByChiefName(chiefName);
    }
    
    public List<Village> getVillagesWithPopulationGreaterThanOrdered(Long population) {
        return villageRepository.findVillagesWithPopulationGreaterThanOrdered(population);
    }
    
    public long countVillagesByCellId(Long cellId) {
        return villageRepository.countVillagesByCellId(cellId);
    }
}
