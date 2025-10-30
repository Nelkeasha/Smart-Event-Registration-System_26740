package com.example.smarteventregistration.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "sectors")
@PrimaryKeyJoinColumn(name = "location_id")
public class Sector extends Location {
    
    @NotNull(message = "District is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "district_id", nullable = false)
    private District district;
    
    @Column(name = "population")
    private Long population;
    
    @Column(name = "area_km2")
    private Double areaKm2;
    
    // One-to-Many relationship with Cells
    @OneToMany(mappedBy = "sector", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Cell> cells = new ArrayList<>();
    
    // Constructors
    public Sector() {}
    
    public Sector(String name, String code, String description, District district, Long population, Double areaKm2) {
        super(name, code, description);
        this.district = district;
        this.population = population;
        this.areaKm2 = areaKm2;
    }
    
    // Getters and Setters
    public District getDistrict() {
        return district;
    }
    
    public void setDistrict(District district) {
        this.district = district;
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
    
    public List<Cell> getCells() {
        return cells;
    }
    
    public void setCells(List<Cell> cells) {
        this.cells = cells;
    }
    
    // Helper methods
    public void addCell(Cell cell) {
        cells.add(cell);
        cell.setSector(this);
    }
    
    public void removeCell(Cell cell) {
        cells.remove(cell);
        cell.setSector(null);
    }
    
    @Override
    public String toString() {
        return "Sector{" +
                "id=" + getId() +
                ", name='" + getName() + '\'' +
                ", code='" + getCode() + '\'' +
                ", district=" + (district != null ? district.getName() : "null") +
                ", population=" + population +
                ", areaKm2=" + areaKm2 +
                '}';
    }
}
