package com.example.smarteventregistration.service;

import com.example.smarteventregistration.dto.AuthResponse;
import com.example.smarteventregistration.dto.LoginRequest;
import com.example.smarteventregistration.dto.RegisterRequest;
import com.example.smarteventregistration.entity.Location;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.LocationRepository;
import com.example.smarteventregistration.repository.PersonRepository;
import com.example.smarteventregistration.security.JwtUtil;
import com.warrenstrange.googleauth.GoogleAuthenticator;
import com.warrenstrange.googleauth.GoogleAuthenticatorKey;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Service
@Transactional
public class AuthService {

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private LocationRepository locationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PersonService personService;

    @Autowired
    private EmailService emailService;

    @Value("${frontend.url:http://localhost:5173}")
    private String frontendUrl;

    private final GoogleAuthenticator gAuth = new GoogleAuthenticator();

    public AuthResponse register(RegisterRequest request) {
        if (personRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already in use");
        }

        Person person = new Person();
        person.setFirstName(request.getFirstName());
        person.setLastName(request.getLastName());
        person.setEmail(request.getEmail());
        person.setPhoneNumber(request.getPhoneNumber());
        person.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        person.setGender(request.getGender());
        person.setNationalId(request.getNationalId());
        person.setRole(Person.Role.ATTENDEE); // Default role

        if (request.getLocationId() != null) {
            Location location = locationRepository.findById(request.getLocationId())
                    .orElseThrow(() -> new RuntimeException("Location not found"));
            person.setLocation(location);
        }

        person.setEnabled(true); // Auto-enable for Dev testing
        personRepository.save(person);

        // Generate token and send email
        String token = UUID.randomUUID().toString();
        personService.createVerificationToken(person, token);
        emailService.sendVerificationEmail(person.getEmail(), token);

        return new AuthResponse(null, "Please check your email to verify your account.", false);
    }

    public void verifyEmail(String token) {
        com.example.smarteventregistration.entity.VerificationToken verificationToken = personService
                .getVerificationToken(token);
        if (verificationToken == null) {
            throw new RuntimeException("Invalid token");
        }

        Person user = verificationToken.getUser();
        if (verificationToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Token expired");
        }

        personService.enableUser(user);
    }

    public AuthResponse login(LoginRequest request) {
        Person person = personRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), person.getPasswordHash())) {
            throw new RuntimeException("Invalid credentials");
        }

        if (!person.isEnabled()) {
            throw new RuntimeException("Account not verified. Please check your email.");
        }

        // When 2FA is active, we intentionally withhold the JWT here.
        // The client must complete the TOTP challenge via verify2FALogin() to receive a token.
        if (person.isTwoFactorEnabled()) {
            return new AuthResponse(null, person.getRole().name(), true);
        }

        String token = jwtUtil.generate(person.getEmail(), Map.of("role", person.getRole().name()));
        return new AuthResponse(token, person.getRole().name(), false);
    }

    // 2FA Methods
    public String initiate2FA(String email) {
        Person person = personRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        GoogleAuthenticatorKey key = gAuth.createCredentials();
        person.setTwoFactorSecret(key.getKey());
        personRepository.save(person);

        // otpauth://totp/ is the standard URI scheme parsed by Google Authenticator and similar apps.
        // The secret is Base32-encoded; the app uses it to compute time-based 6-digit codes.
        return "otpauth://totp/SmartEvent:" + email + "?secret=" + key.getKey() + "&issuer=SmartEvent";
    }

    public boolean verify2FA(String email, int code) {
        Person person = personRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (person.getTwoFactorSecret() == null) {
            return false;
        }

        boolean isCodeValid = gAuth.authorize(person.getTwoFactorSecret(), code);
        if (isCodeValid) {
            person.setTwoFactorEnabled(true); // Enable it if verified
            personRepository.save(person);
        }
        return isCodeValid;
    }

    public AuthResponse verify2FALogin(String email, int code) {
        Person person = personRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!person.isTwoFactorEnabled()) {
            throw new RuntimeException("2FA not enabled for this user");
        }

        boolean isCodeValid = gAuth.authorize(person.getTwoFactorSecret(), code);
        if (!isCodeValid) {
            throw new RuntimeException("Invalid 2FA code");
        }

        String token = jwtUtil.generate(person.getEmail(), Map.of("role", person.getRole().name()));
        return new AuthResponse(token, person.getRole().name(), true);
    }

    // Password Reset
    public void forgotPassword(String email) {
        Person person = personRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = UUID.randomUUID().toString();
        person.setResetToken(token);
        // 15-minute window balances usability against the risk of an intercepted reset link remaining valid too long.
        person.setResetTokenExpiry(LocalDateTime.now().plusMinutes(15));
        personRepository.save(person);

        // Send email (Log-only)
        String resetUrl = frontendUrl + "/reset-password?token=" + token;
        String subject = "Reset Your Password";
        String text = "You requested to reset your password.\n" +
                "Click the link below to verify your identity:\n\n" +
                resetUrl + "\n\n" +
                "This link will expire in 15 minutes.\n" +
                "If you did not request this, please ignore this email.";

        emailService.sendEmail(email, subject, text);
    }

    public void resetPassword(String token, String newPassword) {
        Person person = personRepository.findByResetToken(token)
                .orElseThrow(() -> new RuntimeException("Invalid or expired reset token"));

        if (person.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Token expired");
        }

        person.setPasswordHash(passwordEncoder.encode(newPassword));
        person.setResetToken(null);
        person.setResetTokenExpiry(null);
        personRepository.save(person);
    }

    public Person getCurrentUser(String email) {
        // Use JOIN FETCH to eagerly load organizer to avoid LazyInitializationException
        return personRepository.findByEmailWithOrganizer(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
