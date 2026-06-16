package com.docsummarizer.service;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/**
 * Service responsible for exporting text content to various file formats.
 * Supports PDF (with word-wrapping and multi-page handling) and plain text exports.
 */
@Service
public class ExportService {

    /** Font size used in the generated PDF. */
    private static final float FONT_SIZE = 12f;

    /** Horizontal margin (left and right) for PDF page content. */
    private static final float MARGIN = 50f;

    /** Maximum content width within a single PDF page. */
    private static final float MAX_LINE_WIDTH = 500f;

    /** Line spacing multiplier applied to the font size. */
    private static final float LEADING = 1.5f;

    /** Top margin offset from the top of the page. */
    private static final float TOP_MARGIN = 50f;

    /** Bottom margin – content stops before reaching this y-coordinate. */
    private static final float BOTTOM_MARGIN = 50f;

    /**
     * Exports the given text as a PDF document with a title header.
     * Text is word-wrapped to fit within the page width, and new pages
     * are automatically added when content overflows.
     *
     * @param text  the text content to render in the PDF
     * @param title the title to display at the top of the first page
     * @return a byte array containing the generated PDF
     * @throws RuntimeException if PDF generation fails
     */
    public byte[] exportAsPdf(String text, String title) {
        String sanitizedText = sanitizeForHelvetica(text);
        String sanitizedTitle = sanitizeForHelvetica(title);
        try (PDDocument document = new PDDocument()) {
            PDType1Font font = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            PDType1Font boldFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);

            float lineHeight = FONT_SIZE * LEADING;

            // Split the text into wrapped lines that fit the page width
            List<String> wrappedLines = wrapText(sanitizedText, font, FONT_SIZE, MAX_LINE_WIDTH);

            // Track the current vertical position and page content stream
            PDPage currentPage = new PDPage(PDRectangle.A4);
            document.addPage(currentPage);

            PDPageContentStream contentStream =
                    new PDPageContentStream(document, currentPage);

            float pageHeight = currentPage.getMediaBox().getHeight();
            float yPosition = pageHeight - TOP_MARGIN;

            // --- Write the title on the first page ---
            contentStream.beginText();
            contentStream.setFont(boldFont, FONT_SIZE + 2);
            contentStream.newLineAtOffset(MARGIN, yPosition);
            contentStream.showText(sanitizedTitle != null && !sanitizedTitle.isBlank() ? sanitizedTitle : "Document Export");
            contentStream.endText();
            yPosition -= lineHeight * 2; // extra spacing after the title

            // --- Write body lines, adding new pages as needed ---
            for (String line : wrappedLines) {
                // Check if we need a new page
                if (yPosition < BOTTOM_MARGIN) {
                    contentStream.close();

                    currentPage = new PDPage(PDRectangle.A4);
                    document.addPage(currentPage);
                    contentStream = new PDPageContentStream(document, currentPage);

                    yPosition = pageHeight - TOP_MARGIN;
                }

                contentStream.beginText();
                contentStream.setFont(font, FONT_SIZE);
                contentStream.newLineAtOffset(MARGIN, yPosition);
                contentStream.showText(line);
                contentStream.endText();

                yPosition -= lineHeight;
            }

            contentStream.close();

            // Serialise the document to a byte array
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            document.save(outputStream);

            return outputStream.toByteArray();

        } catch (IOException e) {
            throw new RuntimeException("Failed to generate PDF export: " + e.getMessage(), e);
        }
    }

    /**
     * Exports the given text as a plain UTF-8 encoded text file.
     *
     * @param text the text content to export
     * @return a byte array of the text encoded in UTF-8
     */
    public byte[] exportAsTxt(String text) {
        return text.getBytes(StandardCharsets.UTF_8);
    }

    /**
     * Wraps the provided text into lines that fit within the specified maximum width
     * when rendered with the given font and size. Handles explicit line breaks as well
     * as word-level wrapping.
     *
     * @param text     the text to wrap
     * @param font     the PDF font used for width calculation
     * @param fontSize the font size in points
     * @param maxWidth the maximum line width in points
     * @return a list of strings, each representing one wrapped line
     * @throws IOException if font metric calculations fail
     */
    private List<String> wrapText(String text, PDType1Font font,
                                  float fontSize, float maxWidth) throws IOException {
        List<String> lines = new ArrayList<>();

        // First split on explicit newlines to preserve paragraph structure
        String[] paragraphs = text.split("\\r?\\n");

        for (String paragraph : paragraphs) {
            // Treat blank paragraphs as empty lines (visual line break)
            if (paragraph.isBlank()) {
                lines.add("");
                continue;
            }

            String[] words = paragraph.split("\\s+");
            StringBuilder currentLine = new StringBuilder();

            for (String word : words) {
                String candidateLine = currentLine.isEmpty()
                        ? word
                        : currentLine + " " + word;

                float width = font.getStringWidth(candidateLine) / 1000f * fontSize;

                if (width <= maxWidth) {
                    currentLine = new StringBuilder(candidateLine);
                } else {
                    // Flush the current line and start a new one with this word
                    if (!currentLine.isEmpty()) {
                        lines.add(currentLine.toString());
                    }
                    currentLine = new StringBuilder(word);
                }
            }

            // Add the last line of the paragraph
            if (!currentLine.isEmpty()) {
                lines.add(currentLine.toString());
            }
        }

        return lines;
    }

    /**
     * Sanitizes the input text by replacing characters that are not supported
     * by standard Helvetica WinAnsiEncoding with question marks, preventing
     * PDFBox from throwing runtime encoding exceptions.
     *
     * @param text the text to sanitize
     * @return the sanitized text safe for Helvetica rendering
     */
    private String sanitizeForHelvetica(String text) {
        if (text == null) {
            return "";
        }
        StringBuilder sb = new StringBuilder();
        for (char c : text.toCharArray()) {
            // Standard WinAnsiEncoding supports ASCII and ISO-8859-1 Western Latin characters (up to U+00FF)
            // Plus some standard whitespace characters like tab, newline, carriage return
            if (c < 256 || c == '\t' || c == '\n' || c == '\r') {
                sb.append(c);
            } else {
                // Map common unicode quotes and dashes if possible, or fall back to question mark
                switch (c) {
                    case '\u2018', '\u2019' -> sb.append('\'');
                    case '\u201C', '\u201D' -> sb.append('"');
                    case '\u2013', '\u2014' -> sb.append('-');
                    default -> sb.append('?');
                }
            }
        }
        return sb.toString();
    }
}
