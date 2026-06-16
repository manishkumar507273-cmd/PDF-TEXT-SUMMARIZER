package com.docsummarizer.controller;

import com.docsummarizer.entity.Document;
import com.docsummarizer.entity.User;
import com.docsummarizer.exception.ResourceNotFoundException;
import com.docsummarizer.repository.DocumentRepository;
import com.docsummarizer.repository.UserRepository;
import com.docsummarizer.service.PdfService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * REST controller for managing user documents.
 * Supports uploading PDF files or raw text, listing documents,
 * and deleting owned documents with proper ownership verification.
 */
@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentRepository documentRepository;
    private final UserRepository userRepository;
    private final PdfService pdfService;

    /**
     * Uploads a PDF document via multipart form data.
     * Extracts text content from the PDF using the PdfService.
     *
     * @param file the PDF file to upload
     * @return 201 Created with document metadata (id, filename, uploadedAt)
     */
    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file) {
        User user = getAuthenticatedUser();

        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "A non-empty PDF file must be provided"));
        }

        // Extract text content from the uploaded PDF
        String extractedText = pdfService.extractText(file);

        // Check if exact same file and text already exists for this user (caching layer)
        List<Document> existingDocs = documentRepository.findByUserIdAndFilename(user.getId(), file.getOriginalFilename());
        for (Document doc : existingDocs) {
            if (extractedText != null && extractedText.equals(doc.getOriginalText())) {
                // Return 200 OK with the existing document data instead of creating a new one
                return ResponseEntity.ok(buildDocResponse(doc));
            }
        }

        Document document = new Document();
        document.setUser(user);
        document.setUploadedAt(LocalDateTime.now());
        document.setFilename(file.getOriginalFilename());
        document.setOriginalText(extractedText);
        Document saved = documentRepository.save(document);

        return ResponseEntity.status(HttpStatus.CREATED).body(buildDocResponse(saved));
    }

    /**
     * Uploads a text document via JSON body.
     * Used when users paste plain text instead of uploading a PDF file.
     *
     * @param body JSON body containing a "text" field
     * @return 201 Created with document metadata (id, filename, uploadedAt)
     */
    @PostMapping(value = "/upload", consumes = "application/json")
    public ResponseEntity<?> uploadText(@RequestBody Map<String, String> body) {
        User user = getAuthenticatedUser();

        String text = body.get("text");
        if (text == null || text.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Text content must be provided"));
        }

        // Check if exact same text already exists for this user (caching layer)
        List<Document> existingDocs = documentRepository.findByUserIdAndFilename(user.getId(), "pasted-text");
        for (Document doc : existingDocs) {
            if (text.equals(doc.getOriginalText())) {
                // Return 200 OK with existing document
                return ResponseEntity.ok(buildDocResponse(doc));
            }
        }

        Document document = new Document();
        document.setUser(user);
        document.setUploadedAt(LocalDateTime.now());
        document.setFilename("pasted-text");
        document.setOriginalText(text);
        Document saved = documentRepository.save(document);

        return ResponseEntity.status(HttpStatus.CREATED).body(buildDocResponse(saved));
    }

    /**
     * Builds a standardised response map for a saved document.
     */
    private Map<String, Object> buildDocResponse(Document doc) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", doc.getId());
        response.put("filename", doc.getFilename());
        response.put("uploadedAt", doc.getUploadedAt());
        return response;
    }

    /**
     * Lists all documents belonging to the authenticated user,
     * ordered by upload date descending. Each entry includes a
     * short text preview (first 200 characters).
     *
     * @return 200 OK with a list of document summaries
     */
    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listDocuments() {
        User user = getAuthenticatedUser();

        List<Document> documents = documentRepository.findByUserIdOrderByUploadedAtDesc(user.getId());

        List<Map<String, Object>> result = documents.stream()
                .map(doc -> {
                    Map<String, Object> entry = new LinkedHashMap<>();
                    entry.put("id", doc.getId());
                    entry.put("filename", doc.getFilename());
                    entry.put("uploadedAt", doc.getUploadedAt());

                    // Provide a truncated preview of the document text
                    String original = doc.getOriginalText();
                    String preview = (original != null && original.length() > 200)
                            ? original.substring(0, 200)
                            : original;
                    entry.put("textPreview", preview);

                    return entry;
                })
                .toList();

        return ResponseEntity.ok(result);
    }

    /**
     * Deletes a document by its ID after verifying the authenticated
     * user owns the document.
     *
     * @param id the document ID to delete
     * @return 204 No Content on success
     * @throws ResourceNotFoundException if the document does not exist
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDocument(@PathVariable Long id) {
        User user = getAuthenticatedUser();

        Document document = documentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found with id: " + id));

        // Verify ownership before deletion
        if (!document.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        documentRepository.delete(document);
        return ResponseEntity.noContent().build();
    }

    // ── Helper ──────────────────────────────────────────────────────────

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
}
