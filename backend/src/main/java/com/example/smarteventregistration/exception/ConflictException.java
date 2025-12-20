package com.example.smarteventregistration.exception;

/**
 * Exception thrown when a resource conflict occurs (e.g., duplicate email, already registered).
 */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }

    public ConflictException(String resourceName, String identifier) {
        super(String.format("%s with identifier '%s' already exists", resourceName, identifier));
    }
}
