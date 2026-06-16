package com.docsummarizer.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * DTO for translation requests.
 * <p>
 * Captures the source text and the target language code
 * (e.g., "es" for Spanish, "fr" for French).
 */
@Data
public class TranslateRequest {

    /** The text content to translate. */
    @NotBlank(message = "Text is required")
    private String text;

    /** ISO 639-1 language code for the desired translation target. */
    @NotBlank(message = "Target language is required")
    private String targetLanguage;

    /** Optional summary ID to persist the translation back to the database. */
    private Long summaryId;
}
