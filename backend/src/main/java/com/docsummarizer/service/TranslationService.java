package com.docsummarizer.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Map;

/**
 * Service that translates text into a target language using the generative AI model.
 */
@Service
@Slf4j
public class TranslationService {

    private final AiService aiService;

    // Simple mapping from language code to human-readable name for prompt injection
    private static final Map<String, String> LANGUAGE_MAP = Map.of(
            "en", "English",
            "kn", "Kannada",
            "hi", "Hindi",
            "ta", "Tamil",
            "te", "Telugu",
            "fr", "French",
            "de", "German"
    );

    /**
     * Constructs the TranslationService with the AiService dependency.
     *
     * @param aiService the generative AI service
     */
    public TranslationService(AiService aiService) {
        this.aiService = aiService;
    }

    /**
     * Translates the given text into the specified target language.
     *
     * @param text           the text to translate
     * @param targetLanguage the language code of the target language (e.g., "kn", "en")
     * @return the translated text, or the original text if translation fails
     */
    public String translate(String text, String targetLanguage) {
        try {
            // Map code to language name, e.g., "kn" -> "Kannada"
            String normalizedCode = targetLanguage != null ? targetLanguage.toLowerCase().trim() : "en";
            String languageName = LANGUAGE_MAP.getOrDefault(normalizedCode, "English");

            log.info("Translating text to language: {}", languageName);

            // Delegate to the AI Service
            return aiService.translate(text, languageName);

        } catch (Exception e) {
            log.error("Translation failed for target language '{}': {}. "
                    + "Returning original text.", targetLanguage, e.getMessage(), e);
            return text;
        }
    }
}
