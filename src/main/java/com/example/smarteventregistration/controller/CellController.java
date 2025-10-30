package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.entity.Cell;
import com.example.smarteventregistration.repository.CellRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/cells")
@CrossOrigin(origins = "*")
public class CellController {

    private final CellRepository cellRepository;

    public CellController(CellRepository cellRepository) {
        this.cellRepository = cellRepository;
    }

    @PostMapping
    public ResponseEntity<Cell> create(@RequestBody Cell cell) {
        return new ResponseEntity<>(cellRepository.save(cell), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Cell>> all() {
        return new ResponseEntity<>(cellRepository.findAll(), HttpStatus.OK);
    }

    @GetMapping("/paged")
    public ResponseEntity<Page<Cell>> all(Pageable pageable) {
        return new ResponseEntity<>(cellRepository.findAll(pageable), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Cell> get(@PathVariable Long id) {
        Optional<Cell> c = cellRepository.findById(id);
        return c.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Cell> update(@PathVariable Long id, @RequestBody Cell details) {
        Cell c = cellRepository.findById(id).orElseThrow();
        c.setName(details.getName());
        return new ResponseEntity<>(cellRepository.save(c), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!cellRepository.existsById(id)) return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        cellRepository.deleteById(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}


