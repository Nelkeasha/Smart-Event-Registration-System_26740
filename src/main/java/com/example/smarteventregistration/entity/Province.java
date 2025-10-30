package com.example.smarteventregistration.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "provinces")
@PrimaryKeyJoinColumn(name = "location_id")
public class Province extends Location {
    
    @NotBlank(message = "Province name is required")
    @Size(min = 2, max = 50, message = "Province name must be between 2 and 50 characters")
    @Column(name = "province_name", nullable = false)
    private String provinceName;
    
    @Column(name = "population")
    private Long population;
    
    @Column(name = "area_km2")
    private Double areaKm2;
    
    // One-to-Many relationship with Districts
    @OneToMany(mappedBy = "province", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<District> districts = new ArrayList<>();
    
    // Constructors
    public Province() {}
    
    public Province(String name, String code, String description, String provinceName, Long population, Double areaKm2) {
        super(name, code, description);
        this.provinceName = provinceName;
        this.population = population;
        this.areaKm2 = areaKm2;
    }
    
    // Getters and Setters
    public String getProvinceName() {
        return provinceName;
    }
    
    public void setProvinceName(String provinceName) {
        this.provinceName = provinceName;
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
    
    public List<District> getDistricts() {
        return districts;
    }
    
    public void setDistricts(List<District> districts) {
        this.districts = districts;
    }
    
    // Helper methods
    public void addDistrict(District district) {
        districts.add(district);
        district.setProvince(this);
    }
    
    public void removeDistrict(District district) {
        districts.remove(district);
        district.setProvince(null);
    }
    
    @Override
    public String toString() {
        return "Province{" +
                "id=" + getId() +
                ", name='" + getName() + '\'' +
                ", code='" + getCode() + '\'' +
                ", provinceName='" + provinceName + '\'' +
                ", population=" + population +
                ", areaKm2=" + areaKm2 +
                '}';
    }
}
