package com.docsummarizer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main entry point for the Doc Summarizer Spring Boot application.
 * <p>
 * Bootstraps the application context, enabling auto-configuration,
 * component scanning, and property resolution.
 */
@SpringBootApplication
public class DocSummarizerApplication {

    public static void main(String[] args) {
        SpringApplication.run(DocSummarizerApplication.class, args);
    }
}
