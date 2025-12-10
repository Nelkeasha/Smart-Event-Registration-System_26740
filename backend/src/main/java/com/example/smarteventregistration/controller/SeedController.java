package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.config.LocationSeeder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth/seed")
@CrossOrigin(origins = "*")
public class SeedController {

    @Autowired
    private LocationSeeder locationSeeder;

    @PostMapping
    public ResponseEntity<String> seedLocations(@RequestParam(defaultValue = "false") boolean force) {
        try {
            String result = locationSeeder.seed(force);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Seeding failed: " + e.getMessage());
        }
    }
}
