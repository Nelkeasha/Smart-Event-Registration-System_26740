package com.example.smarteventregistration.dto;

public class AuthResponse {
    private String token;
    private String role;
    private boolean twoFactorEnabled;
    private String twoFactorSecret; // Only sent during 2FA setup

    private String message;

    public AuthResponse(String token, String role, boolean twoFactorEnabled) {
        this.token = token;
        this.role = role;
        this.twoFactorEnabled = twoFactorEnabled;
    }

    public AuthResponse(String token, String message, boolean twoFactorEnabled, String role) {
        this.token = token;
        this.message = message;
        this.twoFactorEnabled = twoFactorEnabled;
        this.role = role;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public boolean isTwoFactorEnabled() {
        return twoFactorEnabled;
    }

    public void setTwoFactorEnabled(boolean twoFactorEnabled) {
        this.twoFactorEnabled = twoFactorEnabled;
    }

    public String getTwoFactorSecret() {
        return twoFactorSecret;
    }

    public void setTwoFactorSecret(String twoFactorSecret) {
        this.twoFactorSecret = twoFactorSecret;
    }
}
