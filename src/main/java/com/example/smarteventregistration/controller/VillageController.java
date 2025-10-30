package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.entity.Village;
import com.example.smarteventregistration.repository.VillageRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/villages")
@CrossOrigin(origins = "*")
public class VillageController {

    private final VillageRepository villageRepository;

    public VillageController(VillageRepository villageRepository) {
        this.villageRepository = villageRepository;
    }

    @PostMapping
    public ResponseEntity<Village> create(@RequestBody Village village) {
        return new ResponseEntity<>(villageRepository.save(village), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Village>> all() {
        return new ResponseEntity<>(villageRepository.findAll(), HttpStatus.OK);
    }

    @GetMapping("/paged")
    public ResponseEntity<Page<Village>> all(Pageable pageable) {
        return new ResponseEntity<>(villageRepository.findAll(pageable), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Village> get(@PathVariable Long id) {
        Optional<Village> v = villageRepository.findById(id);
        return v.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Village> update(@PathVariable Long id, @RequestBody Village details) {
        Village v = villageRepository.findById(id).orElseThrow();
        v.setName(details.getName());
        return new ResponseEntity<>(villageRepository.save(v), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!villageRepository.existsById(id)) return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        villageRepository.deleteById(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}


