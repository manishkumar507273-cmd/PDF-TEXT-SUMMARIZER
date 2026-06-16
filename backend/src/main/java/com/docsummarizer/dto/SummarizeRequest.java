package com.docsummarizer.dto;

import lombok.Data;

/**
 * DTO for summarization requests.
 * <p>
 * Clients can provide either a {@code documentId} referencing a previously
 * uploaded document, or raw {@code text} to summarize directly. At least
 * one of the two must be supplied. The {@code summaryType} determines the
 * style of the generated summary.
 */
@Data
public class SummarizeRequest {

    /** ID of a previously uploaded document (nullable if text is provided). */
    private Long documentId;

    /** Raw text to summarize (nullable if documentId is provided). */
    private String text;

    /**
     * Type of summary to generate.
     * Supported values: "concise", "detailed", "bullet_point", "executive".
     * Defaults to "concise".
     */
    private String summaryType = "concise";
}
