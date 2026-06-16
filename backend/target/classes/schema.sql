-- =============================================
-- Doc Summarizer — Database Schema
-- Engine: MySQL (InnoDB)
-- =============================================

-- Users table — stores authentication and profile data
CREATE TABLE IF NOT EXISTS users (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    username   VARCHAR(255) NOT NULL,
    email      VARCHAR(255) NOT NULL,
    password   VARCHAR(255) NOT NULL,
    created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    CONSTRAINT uk_users_username UNIQUE (username),
    CONSTRAINT uk_users_email    UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Documents table — stores uploaded document metadata and extracted text
CREATE TABLE IF NOT EXISTS documents (
    id            BIGINT       NOT NULL AUTO_INCREMENT,
    filename      VARCHAR(255) DEFAULT NULL,
    original_text LONGTEXT     DEFAULT NULL,
    uploaded_at   DATETIME     DEFAULT CURRENT_TIMESTAMP,
    user_id       BIGINT       DEFAULT NULL,

    PRIMARY KEY (id),
    CONSTRAINT fk_documents_user FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_documents_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- Summaries table — stores AI-generated summaries linked to documents
CREATE TABLE IF NOT EXISTS summaries (
    id              BIGINT       NOT NULL AUTO_INCREMENT,
    document_id     BIGINT       DEFAULT NULL,
    original_text   LONGTEXT     DEFAULT NULL,
    summarized_text LONGTEXT     DEFAULT NULL,
    summary_type    VARCHAR(50)  DEFAULT NULL,
    language        VARCHAR(10)  DEFAULT 'en',
    created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    CONSTRAINT fk_summaries_document FOREIGN KEY (document_id) REFERENCES documents (id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_summaries_document_id (document_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
