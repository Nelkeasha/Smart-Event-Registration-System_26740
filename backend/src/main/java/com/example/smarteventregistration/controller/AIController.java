package com.example.smarteventregistration.controller;

import com.example.smarteventregistration.dto.AIChatRequest;
import com.example.smarteventregistration.dto.AIChatResponse;
import com.example.smarteventregistration.service.AIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    @Autowired
    private AIService aiService;

    @PostMapping("/chat")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<AIChatResponse> chat(
            @RequestBody AIChatRequest request,
            Authentication authentication
    ) {
        String userEmail = authentication.getName();
        AIChatResponse response = aiService.processChat(request, userEmail);
        return ResponseEntity.ok(response);
    }
}

