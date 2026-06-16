package com.docsummarizer.repository;

import com.docsummarizer.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Spring Data JPA repository for {@link Document} entities.
 * <p>
 * Provides CRUD operations and custom query methods for
 * retrieving documents owned by a specific user.
 */
@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {

    /**
     * Retrieve all documents belonging to a user, ordered by upload
     * date descending (most recent first).
     *
     * @param userId the owning user's ID
     * @return ordered list of documents
     */
    List<Document> findByUserIdOrderByUploadedAtDesc(Long userId);

    /**
     * Find documents by userId and filename.
     * Used for duplicate check to implement caching layer.
     *
     * @param userId   the user ID
     * @param filename the file name
     * @return matching documents
     */
    List<Document> findByUserIdAndFilename(Long userId, String filename);

    /**
     * Count the total number of documents uploaded by a user.
     *
     * @param userId the owning user's ID
     * @return document count
     */
    long countByUserId(Long userId);
}
