package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.AuthResponse;
import com.example.smarteventregistration.dto.LoginRequest;
import com.example.smarteventregistration.dto.RegisterRequest;
import com.example.smarteventregistration.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.Authentication;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.dto.PersonDTO;

import jakarta.validation.Valid;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/verify-email")
    public ResponseEntity<String> verifyEmail(@RequestParam String token) {
        authService.verifyEmail(token);
        return ResponseEntity.ok("Email verified successfully! You can now login.");
    }

    @PostMapping("/2fa/init")
    public ResponseEntity<Map<String, String>> initiate2FA(@RequestParam String email) {
        String qrUrl = authService.initiate2FA(email);
        return ResponseEntity.ok(Map.of("qrUrl", qrUrl));
    }

    @PostMapping("/2fa/verify")
    public ResponseEntity<Boolean> verify2FA(@RequestParam String email, @RequestParam int code) {
        return ResponseEntity.ok(authService.verify2FA(email, code));
    }

    @PostMapping("/2fa/login")
    public ResponseEntity<AuthResponse> verify2FALogin(@RequestParam String email, @RequestParam int code) {
        return ResponseEntity.ok(authService.verify2FALogin(email, code));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Void> forgotPassword(@RequestParam String email) {
        authService.forgotPassword(email);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Void> resetPassword(@RequestParam String token, @RequestParam String newPassword) {
        authService.resetPassword(token, newPassword);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/me")
    public ResponseEntity<PersonDTO> getCurrentUser(Authentication authentication) {
        Person person = authService.getCurrentUser(authentication.getName());
        return ResponseEntity.ok(PersonDTO.fromEntity(person));
    }
}
