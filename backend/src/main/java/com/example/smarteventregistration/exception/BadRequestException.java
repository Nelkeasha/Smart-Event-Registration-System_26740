package com.example.smarteventregistration.exception;

/**
 * Exception thrown when a bad request is made (e.g., invalid input, business rule violation).
 */
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) {
        super(message);
    }

    public BadRequestException(String message, Throwable cause) {
        super(message, cause);
    }
}
