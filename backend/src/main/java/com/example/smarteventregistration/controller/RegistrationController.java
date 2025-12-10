package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.AttendanceRecordDTO;
import com.example.smarteventregistration.dto.RegistrationDTO;
import com.example.smarteventregistration.mapper.AttendanceRecordMapper;
import com.example.smarteventregistration.mapper.RegistrationMapper;
import com.example.smarteventregistration.entity.AttendanceRecord;
import com.example.smarteventregistration.entity.Registration;
import com.example.smarteventregistration.service.RegistrationService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/registrations")
@CrossOrigin(origins = "*")
public class RegistrationController {

    private final RegistrationService registrationService;
    private final RegistrationMapper registrationMapper;
    private final AttendanceRecordMapper attendanceRecordMapper;

    public RegistrationController(RegistrationService registrationService, RegistrationMapper registrationMapper,
            AttendanceRecordMapper attendanceRecordMapper) {
        this.registrationService = registrationService;
        this.registrationMapper = registrationMapper;
        this.attendanceRecordMapper = attendanceRecordMapper;
    }

    @PostMapping
    public ResponseEntity<RegistrationDTO> create(@RequestBody Registration registration) {
        try {
            Registration created = registrationService.createRegistration(registration);
            return new ResponseEntity<>(registrationMapper.toDto(created), HttpStatus.CREATED);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping
    public ResponseEntity<?> list() {
        return new ResponseEntity<>(registrationService.getAllRegistrations()
                .stream()
                .map(registrationMapper::toDto)
                .toList(), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<RegistrationDTO> get(@PathVariable Long id) {
        return registrationService.getRegistrationById(id)
                .map(registrationMapper::toDto)
                .map(dto -> new ResponseEntity<>(dto, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @PostMapping("/{id}/qr/issue")
    public ResponseEntity<RegistrationDTO> issueQr(@PathVariable Long id) {
        try {
            return new ResponseEntity<>(registrationMapper.toDto(registrationService.issueQr(id)), HttpStatus.OK);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @PostMapping("/{id}/qr/revoke")
    public ResponseEntity<RegistrationDTO> revokeQr(@PathVariable Long id) {
        try {
            return new ResponseEntity<>(registrationMapper.toDto(registrationService.revokeQr(id)), HttpStatus.OK);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    public static class CheckInRequest {
        public AttendanceRecord.Method method;
        public String scannerId;
        public String scannerLocation;
        public Long checkedInByPersonId;
    }

    @PostMapping("/{id}/check-in")
    public ResponseEntity<AttendanceRecordDTO> checkIn(@PathVariable Long id, @RequestBody CheckInRequest req) {
        try {
            AttendanceRecord record = registrationService.checkIn(id,
                    req.method != null ? req.method : AttendanceRecord.Method.QR_CODE,
                    req.scannerId,
                    req.scannerLocation,
                    req.checkedInByPersonId);
            return new ResponseEntity<>(attendanceRecordMapper.toDto(record), HttpStatus.OK);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/validate/hash/{hash}")
    public ResponseEntity<RegistrationDTO> validateByHash(@PathVariable String hash) {
        try {
            return new ResponseEntity<>(registrationMapper.toDto(registrationService.validateByQrHash(hash)),
                    HttpStatus.OK);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping(value = "/{id}/qr.png")
    public ResponseEntity<byte[]> qrPng(@PathVariable Long id, @RequestParam(defaultValue = "256") int size) {
        try {
            byte[] png = registrationService.getQrPng(id, size);
            HttpHeaders headers = new HttpHeaders();
            headers.add("Content-Type", "image/png");
            headers.add("Cache-Control", "no-store");
            return new ResponseEntity<>(png, headers, HttpStatus.OK);
        } catch (RuntimeException ex) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping("/count")
    public ResponseEntity<Long> countAllRegistrations() {
        try {
            long count = registrationService.countAllRegistrations();
            return new ResponseEntity<>(count, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
