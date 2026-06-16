package com.docsummarizer.controller;

import com.docsummarizer.dto.SummarizeRequest;
import com.docsummarizer.dto.SummaryResponse;
import com.docsummarizer.entity.Document;
import com.docsummarizer.entity.Summary;
import com.docsummarizer.entity.User;
import com.docsummarizer.exception.ResourceNotFoundException;
import com.docsummarizer.repository.DocumentRepository;
import com.docsummarizer.repository.SummaryRepository;
import com.docsummarizer.repository.UserRepository;
import com.docsummarizer.service.ExportService;
import com.docsummarizer.service.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * REST controller for summarization, history browsing, and export.
 * Orchestrates the AI service for text summarization and
 * provides PDF/TXT export capabilities for generated summaries.
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class SummaryController {

    private final SummaryRepository summaryRepository;
    private final DocumentRepository documentRepository;
    private final UserRepository userRepository;
    private final AiService aiService;
    private final ExportService exportService;

    /**
     * Summarizes text from an existing document or directly provided input.
     * When text is provided directly (without a documentId), a new Document
     * is automatically created to maintain the document–summary relationship.
     *
     * @param request the summarization request containing documentId or raw text
     * @return 201 Created with the generated {@link SummaryResponse}
     */
    @PostMapping("/summarize")
    public ResponseEntity<SummaryResponse> summarize(@RequestBody SummarizeRequest request) {
        User user = getAuthenticatedUser();

        Document document;
        String originalText;

        if (request.getDocumentId() != null) {
            // Summarize from an existing document
            document = documentRepository.findById(request.getDocumentId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Document not found with id: " + request.getDocumentId()));

            // Verify the authenticated user owns this document
            if (!document.getUser().getId().equals(user.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }

            originalText = document.getOriginalText();
        } else if (request.getText() != null && !request.getText().isBlank()) {
            // Create a transient document for direct text input
            originalText = request.getText();

            document = new Document();
            document.setFilename("direct-input");
            document.setOriginalText(originalText);
            document.setUser(user);
            document.setUploadedAt(LocalDateTime.now());
            document = documentRepository.save(document);
        } else {
            return ResponseEntity.badRequest()
                    .body(null);
        }

        // Determine the summary type, defaulting to "concise"
        String summaryType = (request.getSummaryType() != null && !request.getSummaryType().isBlank())
                ? request.getSummaryType()
                : "concise";

        // Caching Check: if documentId is provided, check if a summary of this type already exists in the database
        if (request.getDocumentId() != null) {
            List<Summary> existingSummaries = summaryRepository.findByDocumentIdAndSummaryType(request.getDocumentId(), summaryType);
            if (!existingSummaries.isEmpty()) {
                // Return the existing cached summary
                return ResponseEntity.ok(toSummaryResponse(existingSummaries.get(0)));
            }
        }

        // Invoke the AI service for summarization
        String summarizedText = aiService.summarize(originalText, summaryType);

        // Persist the generated summary
        Summary summary = new Summary();
        summary.setDocument(document);
        summary.setOriginalText(originalText);
        summary.setSummarizedText(summarizedText);
        summary.setSummaryType(summaryType);
        summary.setLanguage("en");
        summary.setCreatedAt(LocalDateTime.now());
        Summary saved = summaryRepository.save(summary);

        return ResponseEntity.status(HttpStatus.CREATED).body(toSummaryResponse(saved));
    }

    /**
     * Retrieves a single summary by its ID, with ownership verification.
     *
     * @param id the summary ID
     * @return 200 OK with the {@link SummaryResponse}
     */
    @GetMapping("/summary/{id}")
    public ResponseEntity<SummaryResponse> getSummary(@PathVariable Long id) {
        User user = getAuthenticatedUser();

        Summary summary = summaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Summary not found with id: " + id));

        // Ensure the summary belongs to the authenticated user
        if (!summary.getDocument().getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(toSummaryResponse(summary));
    }

    /**
     * Returns the summarization history for the authenticated user.
     * Optionally filters results by a keyword search across original
     * and summarized text.
     *
     * @param keyword optional search keyword
     * @return 200 OK with a list of {@link SummaryResponse}
     */
    @GetMapping("/history")
    public ResponseEntity<List<SummaryResponse>> getHistory(
            @RequestParam(required = false) String keyword) {

        User user = getAuthenticatedUser();

        List<Summary> summaries;
        if (keyword != null && !keyword.isBlank()) {
            // Perform keyword-based search across summaries
            summaries = summaryRepository.searchByKeyword(user.getId(), keyword);
        } else {
            summaries = summaryRepository.findByDocumentUserIdOrderByCreatedAtDesc(user.getId());
        }

        List<SummaryResponse> response = summaries.stream()
                .map(this::toSummaryResponse)
                .toList();

        return ResponseEntity.ok(response);
    }

    /**
     * Deletes a summary by its ID after verifying ownership.
     *
     * @param id the summary ID to delete
     * @return 204 No Content on success
     */
    @DeleteMapping("/summary/{id}")
    public ResponseEntity<Void> deleteSummary(@PathVariable Long id) {
        User user = getAuthenticatedUser();

        Summary summary = summaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Summary not found with id: " + id));

        if (!summary.getDocument().getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        summaryRepository.delete(summary);
        return ResponseEntity.noContent().build();
    }

    /**
     * Exports a summary in the requested format (pdf or txt).
     * The response includes appropriate content-type and content-disposition
     * headers for file download.
     *
     * @param id     the summary ID to export
     * @param format the export format — "pdf" or "txt"
     * @return the exported file as a byte array with download headers
     */
    @GetMapping("/export/{id}/{format}")
    public ResponseEntity<byte[]> exportSummary(
            @PathVariable Long id,
            @PathVariable String format) {

        User user = getAuthenticatedUser();

        Summary summary = summaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Summary not found with id: " + id));

        // Verify ownership before allowing export
        if (!summary.getDocument().getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return switch (format.toLowerCase()) {
            case "pdf" -> {
                byte[] pdfBytes = exportService.exportAsPdf(summary.getSummarizedText(), "Summary");
                yield ResponseEntity.ok()
                        .contentType(MediaType.APPLICATION_PDF)
                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"summary.pdf\"")
                        .body(pdfBytes);
            }
            case "txt" -> {
                byte[] txtBytes = exportService.exportAsTxt(summary.getSummarizedText());
                yield ResponseEntity.ok()
                        .contentType(MediaType.TEXT_PLAIN)
                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"summary.txt\"")
                        .body(txtBytes);
            }
            default -> ResponseEntity.badRequest().build();
        };
    }

    /**
     * Endpoint to chat with the PDF context of a specific summary.
     *
     * @param id          the summary ID
     * @param requestBody JSON body containing user's "message"
     * @return the AI response
     */
    @PostMapping("/summary/{id}/chat")
    public ResponseEntity<Map<String, String>> chatWithPdf(
            @PathVariable Long id,
            @RequestBody Map<String, String> requestBody) {

        User user = getAuthenticatedUser();

        Summary summary = summaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Summary not found with id: " + id));

        // Ensure ownership
        if (!summary.getDocument().getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        String userMessage = requestBody.get("message");
        if (userMessage == null || userMessage.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Message cannot be empty"));
        }

        // Use document original text as context for the chat session
        String documentText = summary.getDocument().getOriginalText();

        // Invoke stateful chat in AI Service
        String reply = aiService.chat(id, documentText, userMessage);

        return ResponseEntity.ok(Map.of("response", reply));
    }

    /**
     * Endpoint to clear/reset the stateful chat session of a specific summary.
     *
     * @param id the summary ID
     * @return 200 OK
     */
    @DeleteMapping("/summary/{id}/chat")
    public ResponseEntity<Void> clearChatSession(@PathVariable Long id) {
        User user = getAuthenticatedUser();

        Summary summary = summaryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Summary not found with id: " + id));

        // Ensure ownership
        if (!summary.getDocument().getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        aiService.clearChatSession(id);
        return ResponseEntity.ok().build();
    }

    // ── Helpers ─────────────────────────────────────────────────────────

    /**
     * Resolves the currently authenticated user from the security context.
     *
     * @return the authenticated {@link User} entity
     * @throws ResourceNotFoundException if the user cannot be found
     */
    private User getAuthenticatedUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
    }

    /**
     * Maps a {@link Summary} entity to a {@link SummaryResponse} DTO.
     *
     * @param summary the summary entity
     * @return the populated response DTO
     */
    private SummaryResponse toSummaryResponse(Summary summary) {
        SummaryResponse response = new SummaryResponse();
        response.setId(summary.getId());
        response.setOriginalText(summary.getOriginalText());
        response.setSummarizedText(summary.getSummarizedText());
        response.setSummaryType(summary.getSummaryType());
        response.setLanguage(summary.getLanguage());
        response.setCreatedAt(summary.getCreatedAt());

        // Include the associated document name for context
        if (summary.getDocument() != null) {
            response.setDocumentName(summary.getDocument().getFilename());
        }

        return response;
    }
}
