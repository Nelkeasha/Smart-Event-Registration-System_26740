package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.config.LocationSeeder;
import com.example.smarteventregistration.service.RwandaLocationImportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/seed")
@CrossOrigin(origins = "*")
public class SeedController {

    @Autowired
    private LocationSeeder locationSeeder;

    @Autowired
    private RwandaLocationImportService rwandaLocationImportService;

    @PostMapping("/locations")
    public ResponseEntity<String> seedLocations(@RequestParam(defaultValue = "false") boolean force) {
        try {
            String result = locationSeeder.seed(force);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Seeding failed: " + e.getMessage());
        }
    }

    /**
     * Import comprehensive Rwanda location data
     * This endpoint imports all provinces, districts, sectors, cells, and villages
     * Based on Rwanda's official administrative structure:
     * - 5 Provinces (including Kigali City)
     * - 30 Districts
     * - 416 Sectors
     * - 2,148 Cells
     * - 14,837 Villages
     */
    @PostMapping("/rwanda-locations")
    @PreAuthorize("hasAnyRole('SYSTEM_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<String> importRwandaLocations(@RequestParam(defaultValue = "false") boolean force) {
        try {
            String result = rwandaLocationImportService.importAllLocations(force);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Import failed: " + e.getMessage());
        }
    }
}
