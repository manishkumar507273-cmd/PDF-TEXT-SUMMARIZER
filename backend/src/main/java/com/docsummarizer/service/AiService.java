package com.docsummarizer.service;

import com.google.genai.Client;
import com.google.genai.Chat;
import com.google.genai.types.Content;
import com.google.genai.types.Part;
import com.google.genai.types.GenerateContentConfig;
import com.google.genai.types.GenerateContentResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service that integrates with the generative AI API
 * to produce text summaries in various styles.
 */
@Service
public class AiService {

    /** API key for authenticating with the AI service. */
    private final String apiKey;

    /** Name of the AI model to use. */
    private final String modelName;

    /** Active stateful chat sessions keyed by summaryId. */
    private final Map<Long, Chat> chatSessions = new ConcurrentHashMap<>();

    /**
     * Constructs the AI service with the required configuration values.
     *
     * @param apiKey    the AI API key, injected from application properties
     * @param modelName the AI model identifier, injected from application properties
     */
    public AiService(
            @Value("${app.ai.api-key}") String apiKey,
            @Value("${app.ai.model}") String modelName) {
        this.apiKey = apiKey;
        this.modelName = modelName;
    }

    /**
     * Generates a summary of the provided text using the AI model.
     * The style of the summary is determined by the {@code summaryType} parameter.
     *
     * @param text        the source text to summarize
     * @param summaryType the desired summary style — one of
     *                    {@code "concise"}, {@code "detailed"}, {@code "bullet_point"},
     *                    or {@code "executive"}; defaults to concise if unrecognised
     * @return the AI-generated summary text
     * @throws RuntimeException if the AI API call fails
     */
    public String summarize(String text, String summaryType) {
        String prompt = buildPrompt(text, summaryType);

        try {
            // Create a new AI client for each request
            Client client = Client.builder().apiKey(apiKey).build();

            // Invoke the model with the constructed prompt
            GenerateContentResponse response =
                    client.models.generateContent(modelName, prompt, null);

            String result = response.text();

            if (result == null || result.isBlank()) {
                throw new RuntimeException(
                        "AI returned an empty response for summary type: " + summaryType);
            }

            // Clean up bold formatting asterisks if present
            result = result.replace("**", "");

            return result;
        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to generate summary using AI API: " + e.getMessage(), e);
        }
    }

    /**
     * Translates the given text into the target language using the AI model.
     *
     * @param text           the text to translate
     * @param targetLanguage the name of the target language
     * @return the translated text
     */
    public String translate(String text, String targetLanguage) {
        String prompt = String.format(
                "Translate the following text into %s. Output ONLY the translated text. Do not add any commentary, explanations, introductory text, or markdown code blocks. Just output the translation itself:\n\n%s",
                targetLanguage, text
        );

        try {
            Client client = Client.builder().apiKey(apiKey).build();
            GenerateContentResponse response =
                    client.models.generateContent(modelName, prompt, null);

            String result = response.text();

            if (result == null || result.isBlank()) {
                throw new RuntimeException("AI returned an empty translation.");
            }

            return result;
        } catch (Exception e) {
            throw new RuntimeException("Translation failed: " + e.getMessage(), e);
        }
    }

    /**
     * Builds the appropriate prompt string based on the requested summary type.
     *
     * @param text        the source text to include in the prompt
     * @param summaryType the desired summary style
     * @return the fully constructed prompt for the AI model
     */
    private String buildPrompt(String text, String summaryType) {
        // Normalise the summary type; fall back to "concise" for null or unknown values
        String type = (summaryType != null) ? summaryType.toLowerCase().trim() : "concise";

        return switch (type) {
            case "detailed" ->
                    "Provide a detailed and comprehensive summary of the following text. " +
                    "Explain all key concepts, findings, methodologies, results, and critical background information in depth. " +
                    "Your response must be highly detailed and substantial (minimum 400-500 words):\n\n" + text;
            case "bullet_point" ->
                    "Provide a detailed summary of the following text in bullet points. " +
                    "Each bullet point must explain a key idea, theme, or finding in detail, rather than a simple sentence. " +
                    "Include at least 8 to 12 substantial bullet points covering all main areas. " +
                    "Format each point starting with a single asterisk '*' and do not use any bold '**' formatting in the text:\n\n" + text;
            case "executive" ->
                    "Write a professional, high-level executive summary of the following text. " +
                    "Highlight the main purpose, strategic findings, key data points, and general conclusions. " +
                    "Your response must be substantial and formal (minimum 300 words):\n\n" + text;
            default -> // includes "concise" and any unrecognised values
                    "Provide a concise yet comprehensive summary of the following text. " +
                    "Ensure it captures the overall message, main points, and essential takeaways. " +
                    "The summary should be substantial and well-developed (minimum 150-200 words):\n\n" + text;
        };
    }

    /**
     * Sends a message to a stateful chat session associated with a summary.
     * If no chat session exists, it is initialized with the document text as system instruction.
     *
     * @param summaryId    the summary ID
     * @param documentText the full original text of the document
     * @param userMessage  the user's follow-up question
     * @return the model's response text
     */
    public String chat(Long summaryId, String documentText, String userMessage) {
        try {
            Chat chatSession = chatSessions.computeIfAbsent(summaryId, id -> {
                try {
                    Client client = Client.builder().apiKey(apiKey).build();
                    Content sysInstruction = Content.fromParts(
                            Part.fromText(
                                    "You are a helpful AI assistant specialized in answering questions about the uploaded document. " +
                                    "Answer the user's questions based ONLY on the document context provided below. " +
                                    "If the answer cannot be found in the document, politely say so. Do not make up information.\n\n" +
                                    "Document Context:\n" + documentText
                            )
                    );
                    GenerateContentConfig config = GenerateContentConfig.builder()
                            .systemInstruction(sysInstruction)
                            .build();
                    return client.chats.create(modelName, config);
                } catch (Exception e) {
                    throw new RuntimeException("Failed to initialize chat session", e);
                }
            });

            synchronized (chatSession) {
                GenerateContentResponse response = chatSession.sendMessage(userMessage);
                String reply = response.text();
                if (reply == null || reply.isBlank()) {
                    throw new RuntimeException("AI returned an empty response");
                }
                return reply;
            }
        } catch (Exception e) {
            // Remove the broken chat session so it can be re-created on retry
            chatSessions.remove(summaryId);
            throw new RuntimeException("Failed to chat with AI: " + e.getMessage(), e);
        }
    }

    /**
     * Clears the active chat session for a summary.
     *
     * @param summaryId the summary ID
     */
    public void clearChatSession(Long summaryId) {
        chatSessions.remove(summaryId);
    }
}
