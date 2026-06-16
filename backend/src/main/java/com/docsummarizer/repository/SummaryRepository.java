package com.docsummarizer.repository;

import com.docsummarizer.entity.Summary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Spring Data JPA repository for {@link Summary} entities.
 * <p>
 * Provides CRUD operations along with user-scoped retrieval,
 * counting, and keyword-based search across summarized text
 * and document filenames.
 */
@Repository
public interface SummaryRepository extends JpaRepository<Summary, Long> {

    /**
     * Retrieve all summaries belonging to a user (through the document
     * relationship), ordered by creation date descending.
     *
     * @param userId the owning user's ID
     * @return ordered list of summaries
     */
    List<Summary> findByDocumentUserIdOrderByCreatedAtDesc(Long userId);

    /**
     * Find summaries by documentId and summaryType.
     * Used to lookup existing summaries to implement caching layer.
     *
     * @param documentId  the document ID
     * @param summaryType the type of summary (concise, detailed, etc.)
     * @return matching summaries
     */
    List<Summary> findByDocumentIdAndSummaryType(Long documentId, String summaryType);

    /**
     * Count the total number of summaries generated for a user's documents.
     *
     * @param userId the owning user's ID
     * @return summary count
     */
    long countByDocumentUserId(Long userId);

    /**
     * Search summaries by keyword, matching against the summarized text
     * or the associated document's filename. Results are scoped to the
     * given user and ordered by creation date descending.
     *
     * @param userId  the owning user's ID
     * @param keyword the search term (case-insensitive, partial match)
     * @return matching summaries
     */
    @Query("""
            SELECT s FROM Summary s
            WHERE s.document.user.id = :userId
              AND (s.summarizedText LIKE CONCAT('%', :keyword, '%')
                   OR s.document.filename LIKE CONCAT('%', :keyword, '%'))
            ORDER BY s.createdAt DESC
            """)
    List<Summary> searchByKeyword(@Param("userId") Long userId,
                                  @Param("keyword") String keyword);
}
