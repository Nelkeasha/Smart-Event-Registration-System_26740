package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.entity.Organizer;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.PersonRepository;
import com.example.smarteventregistration.security.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final JwtUtil jwtUtil;
    private final PersonRepository personRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(JwtUtil jwtUtil, PersonRepository personRepository, PasswordEncoder passwordEncoder) {
        this.jwtUtil = jwtUtil;
        this.personRepository = personRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public record LoginRequest(String email, String password) {}
    public record SetPasswordRequest(Long personId, String password) {}

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody LoginRequest req) {
        Optional<Person> opt = personRepository.findByEmail(req.email());
        if (opt.isEmpty() || opt.get().getPasswordHash() == null) {
            return new ResponseEntity<>(Map.of("error", "invalid_credentials"), HttpStatus.UNAUTHORIZED);
        }
        Person p = opt.get();
        if (!passwordEncoder.matches(req.password(), p.getPasswordHash())) {
            return new ResponseEntity<>(Map.of("error", "invalid_credentials"), HttpStatus.UNAUTHORIZED);
        }
        String role = "ATTENDEE";
        if (p.getOrganizer() != null) {
            Organizer.OrganizerRole r = p.getOrganizer().getRole();
            if (r == Organizer.OrganizerRole.ADMIN) role = "ADMIN"; else role = "ORGANIZER";
        }
        String token = jwtUtil.generate(p.getEmail(), Map.of("role", role, "personId", p.getId()));
        return new ResponseEntity<>(Map.of("token", token, "role", role), HttpStatus.OK);
    }

    // Demo endpoint to set a password hash for an existing person (make secure later)
    @PostMapping("/set-password")
    public ResponseEntity<Map<String, String>> setPassword(@RequestBody SetPasswordRequest req) {
        Optional<Person> opt = personRepository.findById(req.personId());
        if (opt.isEmpty()) return new ResponseEntity<>(Map.of("error", "not_found"), HttpStatus.NOT_FOUND);
        Person p = opt.get();
        p.setPasswordHash(passwordEncoder.encode(req.password()));
        personRepository.save(p);
        return new ResponseEntity<>(Map.of("status", "ok"), HttpStatus.OK);
    }

    // Add this method to your existing AuthController
    @GetMapping("/public-test")
    public String publicTest() {
        return "Auth public endpoint is working! No authentication required.";
    }

    @GetMapping("/test")
    public String test() {
        return "Auth test endpoint is working!";
    }
}


