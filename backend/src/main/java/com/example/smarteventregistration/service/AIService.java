package com.example.smarteventregistration.service;

import com.example.smarteventregistration.dto.AIChatRequest;
import com.example.smarteventregistration.dto.AIChatResponse;
import com.example.smarteventregistration.entity.Person;
import com.example.smarteventregistration.repository.PersonRepository;
import com.example.smarteventregistration.repository.RegistrationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;

@Service
public class AIService {

    @Autowired
    private PersonRepository personRepository;

    @Autowired
    private RegistrationRepository registrationRepository;

    // EventRepository available for future use if needed
    // @Autowired
    // private EventRepository eventRepository;


    public AIChatResponse processChat(AIChatRequest request, String userEmail) {
        String message = request.getMessage().toLowerCase();
        
        // First, try to match with FAQ patterns
        String faqResponse = matchFAQ(message);
        if (faqResponse != null) {
            return new AIChatResponse(faqResponse, "faq");
        }

        // Use rule-based responses (free, no API costs)
        return new AIChatResponse(generateRuleBasedResponse(message, request, userEmail), "rule-based");
    }

    private String matchFAQ(String message) {
        // FAQ matching patterns
        Map<Pattern, String> faqPatterns = new HashMap<>();
        
        faqPatterns.put(Pattern.compile(".*(how|where|can i).*register.*event.*"), 
            "To register for an event:\n1. Browse events on the Explore page\n2. Click on an event you're interested in\n3. Click 'Get Tickets' or 'Register Now'\n4. Complete the checkout process\n5. You'll receive a confirmation and QR code");
        
        faqPatterns.put(Pattern.compile(".*(where|how|view|see).*ticket.*"), 
            "You can view your tickets by:\n1. Logging into your account\n2. Going to 'My Tickets' in your dashboard\n3. You'll see all your registrations with QR codes\n4. Click 'View QR' to see or download your ticket");
        
        faqPatterns.put(Pattern.compile(".*(how|create|make).*event.*"), 
            "To create an event:\n1. Log in as an organizer\n2. Go to your dashboard\n3. Click 'Create Event'\n4. Fill in event details (title, date, location, description)\n5. Set pricing and capacity\n6. Upload an event image\n7. Publish your event");
        
        faqPatterns.put(Pattern.compile(".*(check.*in|scan|attendee).*"), 
            "To check in attendees:\n1. Go to the Scanner page from your organizer dashboard\n2. Use the camera to scan QR codes\n3. Or manually check in attendees\n4. The system will update registration status automatically");
        
        faqPatterns.put(Pattern.compile(".*(cancel|refund).*registration.*"), 
            "Cancellation policies vary by event organizer. Please check the event details page for specific cancellation information. You can also contact the event organizer directly through the event page.");
        
        faqPatterns.put(Pattern.compile(".*(password|forgot|reset).*"), 
            "To reset your password:\n1. Go to the login page\n2. Click 'Forgot Password'\n3. Enter your email address\n4. Check your email for reset instructions\n5. Follow the link to create a new password");
        
        faqPatterns.put(Pattern.compile(".*(payment|pay|money|price).*"), 
            "We accept various payment methods including mobile money, bank transfers, and credit cards. Available payment options will be shown during checkout. Prices are set by event organizers.");
        
        faqPatterns.put(Pattern.compile(".*(qr|code|ticket).*download.*"), 
            "To download your QR code:\n1. Go to 'My Tickets'\n2. Find your event registration\n3. Click 'View QR'\n4. Click 'Download QR Code' button\n5. Save the image to your device");
        
        for (Map.Entry<Pattern, String> entry : faqPatterns.entrySet()) {
            if (entry.getKey().matcher(message).matches()) {
                return entry.getValue();
            }
        }
        
        return null;
    }


    private String generateRuleBasedResponse(String message, AIChatRequest request, String userEmail) {
        // Get user context - use userEmail parameter (from authentication) as primary source
        String email = userEmail != null ? userEmail : (request.getUserEmail() != null ? request.getUserEmail() : null);
        Person person = null;
        if (email != null) {
            person = personRepository.findByEmail(email).orElse(null);
        }
        long registrationCount = 0;
        if (person != null) {
            try {
                registrationCount = registrationRepository.findByAttendeeId(person.getId()).size();
            } catch (Exception e) {
                // If method doesn't exist, just use 0
                registrationCount = 0;
            }
        }

        // Context-aware responses
        if (message.contains("help") || message.contains("support")) {
            return "I'm here to help! I can assist you with:\n" +
                   "• Finding and registering for events\n" +
                   "• Managing your tickets and QR codes\n" +
                   "• Creating and managing events (for organizers)\n" +
                   "• Checking in attendees (for organizers)\n" +
                   "• Account and profile settings\n\n" +
                   "What would you like help with?";
        }

        if (message.contains("hello") || message.contains("hi") || message.contains("hey")) {
            String greeting = "Hello! ";
            if (registrationCount > 0) {
                greeting += "I see you have " + registrationCount + " registration(s). ";
            }
            greeting += "How can I help you today?";
            return greeting;
        }

        if (message.contains("thank")) {
            return "You're welcome! Is there anything else I can help you with?";
        }

        // Default response
        return "I understand you're asking about: \"" + request.getMessage() + "\". " +
               "Let me help you with that. Could you provide more details? " +
               "You can also check our Help Center at /help for detailed guides, " +
               "or contact support for personalized assistance.";
    }
}

