package com.example.smarteventregistration.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "villages")
@PrimaryKeyJoinColumn(name = "location_id")
public class Village extends Location {
    
    @NotNull(message = "Cell is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cell_id", nullable = false)
    private Cell cell;
    
    @Column(name = "population")
    private Long population;
    
    @Column(name = "area_km2")
    private Double areaKm2;
    
    @Column(name = "village_chief")
    private String villageChief;
    
    // Constructors
    public Village() {}
    
    public Village(String name, String code, String description, Cell cell, Long population, Double areaKm2, String villageChief) {
        super(name, code, description);
        this.cell = cell;
        this.population = population;
        this.areaKm2 = areaKm2;
        this.villageChief = villageChief;
    }
    
    // Getters and Setters
    public Cell getCell() {
        return cell;
    }
    
    public void setCell(Cell cell) {
        this.cell = cell;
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
    
    public String getVillageChief() {
        return villageChief;
    }
    
    public void setVillageChief(String villageChief) {
        this.villageChief = villageChief;
    }
    
    @Override
    public String toString() {
        return "Village{" +
                "id=" + getId() +
                ", name='" + getName() + '\'' +
                ", code='" + getCode() + '\'' +
                ", cell=" + (cell != null ? cell.getName() : "null") +
                ", population=" + population +
                ", areaKm2=" + areaKm2 +
                ", villageChief='" + villageChief + '\'' +
                '}';
    }
}
