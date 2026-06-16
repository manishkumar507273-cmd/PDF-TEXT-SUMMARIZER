package com.docsummarizer.controller;

import com.docsummarizer.dto.TranslateRequest;
import com.docsummarizer.entity.Summary;
import com.docsummarizer.repository.SummaryRepository;
import com.docsummarizer.service.TranslationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * REST controller for text translation.
 * Translates text to a target language and optionally updates
 * an existing summary with the translated content and language.
 */
@RestController
@RequiredArgsConstructor
public class TranslationController {

    private final TranslationService translationService;
    private final SummaryRepository summaryRepository;

    /**
     * Translates the provided text into the specified target language.
     * If a {@code summaryId} is included in the request, the corresponding
     * summary record is updated with the translated text and new language.
     *
     * @param request the translation request with text, target language, and optional summary ID
     * @return 200 OK with a map containing the "translatedText" key
     */
    @PostMapping("/api/translate")
    public ResponseEntity<Map<String, String>> translate(@Valid @RequestBody TranslateRequest request) {
        // Perform the translation via the translation service
        String translatedText = translationService.translate(request.getText(), request.getTargetLanguage());

        // If a summary ID is provided, persist the translation back to the summary
        if (request.getSummaryId() != null) {
            Summary summary = summaryRepository.findById(request.getSummaryId())
                    .orElse(null);

            if (summary != null) {
                summary.setSummarizedText(translatedText);
                summary.setLanguage(request.getTargetLanguage());
                summaryRepository.save(summary);
            }
        }

        return ResponseEntity.ok(Map.of("translatedText", translatedText));
    }
}
