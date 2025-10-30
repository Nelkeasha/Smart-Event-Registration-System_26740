package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.entity.Province;
import com.example.smarteventregistration.repository.ProvinceRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/provinces")
@CrossOrigin(origins = "*")
public class ProvinceController {

    private final ProvinceRepository provinceRepository;

    public ProvinceController(ProvinceRepository provinceRepository) {
        this.provinceRepository = provinceRepository;
    }

    @PostMapping
    public ResponseEntity<Province> create(@RequestBody Province province) {
        return new ResponseEntity<>(provinceRepository.save(province), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Province>> all() {
        return new ResponseEntity<>(provinceRepository.findAll(), HttpStatus.OK);
    }

    @GetMapping("/paged")
    public ResponseEntity<Page<Province>> all(Pageable pageable) {
        return new ResponseEntity<>(provinceRepository.findAll(pageable), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Province> get(@PathVariable Long id) {
        Optional<Province> p = provinceRepository.findById(id);
        return p.map(province -> new ResponseEntity<>(province, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Province> update(@PathVariable Long id, @RequestBody Province details) {
        Province p = provinceRepository.findById(id).orElseThrow();
        p.setName(details.getName());
        return new ResponseEntity<>(provinceRepository.save(p), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!provinceRepository.existsById(id)) return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        provinceRepository.deleteById(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}


