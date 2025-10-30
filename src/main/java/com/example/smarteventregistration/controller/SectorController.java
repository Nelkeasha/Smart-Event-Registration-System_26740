package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.entity.Sector;
import com.example.smarteventregistration.repository.SectorRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/sectors")
@CrossOrigin(origins = "*")
public class SectorController {

    private final SectorRepository sectorRepository;

    public SectorController(SectorRepository sectorRepository) {
        this.sectorRepository = sectorRepository;
    }

    @PostMapping
    public ResponseEntity<Sector> create(@RequestBody Sector sector) {
        return new ResponseEntity<>(sectorRepository.save(sector), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Sector>> all() {
        return new ResponseEntity<>(sectorRepository.findAll(), HttpStatus.OK);
    }

    @GetMapping("/paged")
    public ResponseEntity<Page<Sector>> all(Pageable pageable) {
        return new ResponseEntity<>(sectorRepository.findAll(pageable), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Sector> get(@PathVariable Long id) {
        Optional<Sector> s = sectorRepository.findById(id);
        return s.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Sector> update(@PathVariable Long id, @RequestBody Sector details) {
        Sector s = sectorRepository.findById(id).orElseThrow();
        s.setName(details.getName());
        return new ResponseEntity<>(sectorRepository.save(s), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!sectorRepository.existsById(id)) return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        sectorRepository.deleteById(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}


