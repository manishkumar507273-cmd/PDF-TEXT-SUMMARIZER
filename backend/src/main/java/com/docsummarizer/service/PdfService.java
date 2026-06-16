package com.docsummarizer.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

/**
 * Service for extracting text content from uploaded PDF files.
 * Uses Apache PDFBox 3.x for PDF parsing and text extraction.
 */
@Service
public class PdfService {

    /**
     * Extracts all text content from the given PDF file.
     * Uses PDFBox's {@link Loader} (3.x API) to load the PDF from a byte array
     * and {@link PDFTextStripper} to perform the text extraction.
     *
     * @param file the uploaded PDF file as a {@link MultipartFile}
     * @return the extracted text content of the PDF
     * @throws RuntimeException if the file cannot be read, is not a valid PDF,
     *                          or contains no extractable text
     */
    public String extractText(MultipartFile file) {
        // Use try-with-resources to guarantee the PDDocument is closed
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);

            // Ensure that meaningful text was actually extracted
            if (text == null || text.isBlank()) {
                throw new RuntimeException(
                        "The uploaded PDF contains no extractable text. "
                        + "It may be a scanned image or an empty document.");
            }

            return text;
        } catch (IOException e) {
            throw new RuntimeException("Failed to extract text from the PDF file: " + e.getMessage(), e);
        }
    }
}
