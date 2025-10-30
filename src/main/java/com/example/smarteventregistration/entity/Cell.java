package com.example.smarteventregistration.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "cells")
@PrimaryKeyJoinColumn(name = "location_id")
public class Cell extends Location {
    
    @NotNull(message = "Sector is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sector_id", nullable = false)
    private Sector sector;
    
    @Column(name = "population")
    private Long population;
    
    @Column(name = "area_km2")
    private Double areaKm2;
    
    // One-to-Many relationship with Villages
    @OneToMany(mappedBy = "cell", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Village> villages = new ArrayList<>();
    
    // Constructors
    public Cell() {}
    
    public Cell(String name, String code, String description, Sector sector, Long population, Double areaKm2) {
        super(name, code, description);
        this.sector = sector;
        this.population = population;
        this.areaKm2 = areaKm2;
    }
    
    // Getters and Setters
    public Sector getSector() {
        return sector;
    }
    
    public void setSector(Sector sector) {
        this.sector = sector;
    }
    
    public Long getPopulation() {
        return population;
    }
    
    public void setPopulation(Long population) {
        this.population = population;
    }
    
    public Double getAreaKm2() {
        return areaKm2;
    }
    
    public void setAreaKm2(Double areaKm2) {
        this.areaKm2 = areaKm2;
    }
    
    public List<Village> getVillages() {
        return villages;
    }
    
    public void setVillages(List<Village> villages) {
        this.villages = villages;
    }
    
    // Helper methods
    public void addVillage(Village village) {
        villages.add(village);
        village.setCell(this);
    }
    
    public void removeVillage(Village village) {
        villages.remove(village);
        village.setCell(null);
    }
    
    @Override
    public String toString() {
        return "Cell{" +
                "id=" + getId() +
                ", name='" + getName() + '\'' +
                ", code='" + getCode() + '\'' +
                ", sector=" + (sector != null ? sector.getName() : "null") +
                ", population=" + population +
                ", areaKm2=" + areaKm2 +
                '}';
    }
}
