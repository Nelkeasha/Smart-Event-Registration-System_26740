package com.example.smarteventregistration.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:dummy@example.com}")
    private String fromEmail;

    @Value("${frontend.url:http://localhost:5173}")
    private String frontendUrl;

    public void sendEmail(String to, String subject, String text) {
        // Log-only mode (Simulated Email)
        logger.info("================ EMAIL SIMULATION ================");
        logger.info("To: {}", to);
        logger.info("From: {}", fromEmail);
        logger.info("Subject: {}", subject);
        logger.info("Body: \n{}", text);
        logger.info("==================================================");

        // Uncomment below to enable real sending if credentials are provided
        if (mailSender != null) {
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                // Set display name format: "EventEase <email@gmail.com>"
                message.setFrom("EventEase <" + fromEmail + ">");
                message.setTo(to);
                message.setSubject(subject);
                message.setText(text);
                mailSender.send(message);
            } catch (Exception e) {
                logger.error("Failed to send real email", e);
            }
        }
    }

    public void sendVerificationEmail(String to, String token) {
        String subject = "Verify your EventEase Account";
        String verificationUrl = frontendUrl + "/verify-email?token=" + token;
        String text = "Thank you for registering on EventEase.\n" +
                "Please click the link below to verify your email address:\n\n" +
                verificationUrl + "\n\n" +
                "If you did not register, simply ignore this email.";

        sendEmail(to, subject, text);
    }
}
