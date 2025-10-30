package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.entity.District;
import com.example.smarteventregistration.repository.DistrictRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/districts")
@CrossOrigin(origins = "*")
public class DistrictController {

    private final DistrictRepository districtRepository;

    public DistrictController(DistrictRepository districtRepository) {
        this.districtRepository = districtRepository;
    }

    @PostMapping
    public ResponseEntity<District> create(@RequestBody District district) {
        return new ResponseEntity<>(districtRepository.save(district), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<District>> all() {
        return new ResponseEntity<>(districtRepository.findAll(), HttpStatus.OK);
    }

    @GetMapping("/paged")
    public ResponseEntity<Page<District>> all(Pageable pageable) {
        return new ResponseEntity<>(districtRepository.findAll(pageable), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<District> get(@PathVariable Long id) {
        Optional<District> d = districtRepository.findById(id);
        return d.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @PutMapping("/{id}")
    public ResponseEntity<District> update(@PathVariable Long id, @RequestBody District details) {
        District d = districtRepository.findById(id).orElseThrow();
        d.setName(details.getName());
        return new ResponseEntity<>(districtRepository.save(d), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!districtRepository.existsById(id)) return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        districtRepository.deleteById(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}


