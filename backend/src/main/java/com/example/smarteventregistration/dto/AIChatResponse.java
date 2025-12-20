package com.example.smarteventregistration.dto;

public class AIChatResponse {
    private String message;
    private String source; // "ai" or "faq"

    public AIChatResponse(String message, String source) {
        this.message = message;
        this.source = source;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }
}

