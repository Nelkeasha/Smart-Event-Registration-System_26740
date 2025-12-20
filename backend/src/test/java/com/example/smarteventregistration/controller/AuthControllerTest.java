package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.LoginRequest;
import com.example.smarteventregistration.dto.RegisterRequest;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.PersonRepository;
import com.example.smarteventregistration.repository.VerificationTokenRepository;
import com.example.smarteventregistration.service.PersonService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private VerificationTokenRepository verificationTokenRepository;

    @Autowired
    private PersonService personService;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    public void setup() {
        personRepository.deleteAll();
        verificationTokenRepository.deleteAll();
    }

    // Registration Tests
    @Test
    public void testRegister_Success_InternationalPhoneNumber() throws Exception {
        RegisterRequest request = new RegisterRequest();
        request.setFirstName("John");
        request.setLastName("Doe");
        request.setEmail("john.doe@example.com");
        request.setPassword("password123");
        request.setPhoneNumber("+15551234567"); // International format

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    public void testRegister_Failure_InvalidPhoneNumber() throws Exception {
        RegisterRequest request = new RegisterRequest();
        request.setFirstName("Jane");
        request.setLastName("Doe");
        request.setEmail("jane.doe@example.com");
        request.setPassword("password123");
        request.setPhoneNumber("invalid-phone");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.phoneNumber").exists());
    }

    @Test
    public void testRegister_Failure_DuplicateEmail() throws Exception {
        // Create existing user
        Person person = new Person();
        person.setFirstName("Existing");
        person.setLastName("User");
        person.setEmail("duplicate@example.com");
        person.setPasswordHash("hash");
        personRepository.save(person);

        // Try to register with same email
        RegisterRequest request = new RegisterRequest();
        request.setFirstName("New");
        request.setLastName("User");
        request.setEmail("duplicate@example.com");
        request.setPassword("password123");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Email already in use"));
    }

    // Login Tests
    @Test
    public void testLogin_Success() throws Exception {
        // Create and enable a user
        Person person = new Person();
        person.setFirstName("Test");
        person.setLastName("User");
        person.setEmail("test@example.com");
        person.setPasswordHash(passwordEncoder.encode("password123"));
        person.setEnabled(true);
        personRepository.save(person);

        LoginRequest request = new LoginRequest();
        request.setEmail("test@example.com");
        request.setPassword("password123");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.role").exists());
    }

    @Test
    public void testLogin_Failure_InvalidCredentials() throws Exception {
        LoginRequest request = new LoginRequest();
        request.setEmail("nonexistent@example.com");
        request.setPassword("wrongpassword");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testLogin_Failure_AccountNotVerified() throws Exception {
        // Create user but don't enable
        Person person = new Person();
        person.setFirstName("Test");
        person.setLastName("User");
        person.setEmail("unverified@example.com");
        person.setPasswordHash(passwordEncoder.encode("password123"));
        person.setEnabled(false);
        personRepository.save(person);

        LoginRequest request = new LoginRequest();
        request.setEmail("unverified@example.com");
        request.setPassword("password123");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    // Email Verification Tests
    @Test
    public void testVerifyEmail_Success() throws Exception {
        // Create user with verification token
        Person person = new Person();
        person.setFirstName("Test");
        person.setLastName("User");
        person.setEmail("verify@example.com");
        person.setPasswordHash(passwordEncoder.encode("password123"));
        person.setEnabled(false);
        personRepository.save(person);

        String token = UUID.randomUUID().toString();
        personService.createVerificationToken(person, token);

        mockMvc.perform(get("/api/auth/verify-email")
                .param("token", token))
                .andExpect(status().isOk());
    }

    @Test
    public void testVerifyEmail_Failure_InvalidToken() throws Exception {
        mockMvc.perform(get("/api/auth/verify-email")
                .param("token", "invalid-token"))
                .andExpect(status().isBadRequest());
    }

    // 2FA Tests
    @Test
    public void testInitiate2FA_Success() throws Exception {
        Person person = new Person();
        person.setFirstName("Test");
        person.setLastName("User");
        person.setEmail("2fa@example.com");
        person.setPasswordHash(passwordEncoder.encode("password123"));
        person.setEnabled(true);
        personRepository.save(person);

        mockMvc.perform(post("/api/auth/2fa/init")
                .param("email", "2fa@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.qrUrl").exists());
    }

    @Test
    public void testInitiate2FA_Failure_UserNotFound() throws Exception {
        mockMvc.perform(post("/api/auth/2fa/init")
                .param("email", "nonexistent@example.com"))
                .andExpect(status().isBadRequest());
    }

    // Password Reset Tests
    @Test
    public void testForgotPassword_Success() throws Exception {
        Person person = new Person();
        person.setFirstName("Test");
        person.setLastName("User");
        person.setEmail("reset@example.com");
        person.setPasswordHash(passwordEncoder.encode("password123"));
        person.setEnabled(true);
        personRepository.save(person);

        mockMvc.perform(post("/api/auth/forgot-password")
                .param("email", "reset@example.com"))
                .andExpect(status().isOk());
    }

    @Test
    public void testResetPassword_Success() throws Exception {
        Person person = new Person();
        person.setFirstName("Test");
        person.setLastName("User");
        person.setEmail("reset@example.com");
        person.setPasswordHash(passwordEncoder.encode("oldpassword"));
        person.setEnabled(true);
        String resetToken = UUID.randomUUID().toString();
        person.setResetToken(resetToken);
        person.setResetTokenExpiry(LocalDateTime.now().plusMinutes(15));
        personRepository.save(person);

        mockMvc.perform(post("/api/auth/reset-password")
                .param("token", resetToken)
                .param("newPassword", "newpassword123"))
                .andExpect(status().isOk());
    }

    @Test
    public void testResetPassword_Failure_InvalidToken() throws Exception {
        mockMvc.perform(post("/api/auth/reset-password")
                .param("token", "invalid-token")
                .param("newPassword", "newpassword123"))
                .andExpect(status().isBadRequest());
    }

    // Get Current User Test
    @Test
    public void testGetCurrentUser_Success() throws Exception {
        Person person = new Person();
        person.setFirstName("Current");
        person.setLastName("User");
        person.setEmail("current@example.com");
        person.setPasswordHash(passwordEncoder.encode("password123"));
        person.setEnabled(true);
        personRepository.save(person);

        // Use SecurityMockMvcRequestPostProcessors to mock authentication
        mockMvc.perform(get("/api/auth/me")
                .with(SecurityMockMvcRequestPostProcessors.user("current@example.com")
                        .roles("ATTENDEE")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("current@example.com"))
                .andExpect(jsonPath("$.firstName").value("Current"));
    }
}
