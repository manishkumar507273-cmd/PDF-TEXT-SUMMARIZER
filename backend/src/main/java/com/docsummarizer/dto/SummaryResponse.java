package com.docsummarizer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO for returning summary details to the client.
 * <p>
 * Provides a read-only view of a {@link com.docsummarizer.entity.Summary}
 * entity, including the associated document name for display purposes.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SummaryResponse {

    /** Unique identifier of the summary. */
    private Long id;

    /** The original text that was summarized. */
    private String originalText;

    /** The AI-generated summarized text. */
    private String summarizedText;

    /** Type of summary (e.g., "concise", "detailed", "bullet_point", "executive"). */
    private String summaryType;

    /** Language code of the summary output. */
    private String language;

    /** Timestamp of when the summary was created. */
    private LocalDateTime createdAt;

    /** Name of the source document (may be null for ad-hoc text summaries). */
    private String documentName;
}
