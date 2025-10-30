package com.example.smarteventregistration.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "districts")
@PrimaryKeyJoinColumn(name = "location_id")
public class District extends Location {
    
    @NotNull(message = "Province is required")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "province_id", nullable = false)
    private Province province;
    
    @Column(name = "population")
    private Long population;
    
    @Column(name = "area_km2")
    private Double areaKm2;
    
    // One-to-Many relationship with Sectors
    @OneToMany(mappedBy = "district", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Sector> sectors = new ArrayList<>();
    
    // Constructors
    public District() {}
    
    public District(String name, String code, String description, Province province, Long population, Double areaKm2) {
        super(name, code, description);
        this.province = province;
        this.population = population;
        this.areaKm2 = areaKm2;
    }
    
    // Getters and Setters
    public Province getProvince() {
        return province;
    }
    
    public void setProvince(Province province) {
        this.province = province;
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
    
    public List<Sector> getSectors() {
        return sectors;
    }
    
    public void setSectors(List<Sector> sectors) {
        this.sectors = sectors;
    }
    
    // Helper methods
    public void addSector(Sector sector) {
        sectors.add(sector);
        sector.setDistrict(this);
    }
    
    public void removeSector(Sector sector) {
        sectors.remove(sector);
        sector.setDistrict(null);
    }
    
    @Override
    public String toString() {
        return "District{" +
                "id=" + getId() +
                ", name='" + getName() + '\'' +
                ", code='" + getCode() + '\'' +
                ", province=" + (province != null ? province.getName() : "null") +
                ", population=" + population +
                ", areaKm2=" + areaKm2 +
                '}';
    }
}
