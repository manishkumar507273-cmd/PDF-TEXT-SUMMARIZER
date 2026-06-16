package com.docsummarizer.exception;

/**
 * Exception thrown when a requested resource cannot be found.
 * <p>
 * Typically mapped to HTTP 404 (Not Found) by the
 * {@link GlobalExceptionHandler}.
 */
public class ResourceNotFoundException extends RuntimeException {

    /**
     * Constructs a new {@code ResourceNotFoundException} with the
     * specified detail message.
     *
     * @param message a human-readable description of the missing resource
     */
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
