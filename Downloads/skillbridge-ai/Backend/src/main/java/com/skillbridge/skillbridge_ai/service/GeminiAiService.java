
package com.skillbridge.skillbridge_ai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import org.springframework.web.multipart.MultipartFile;
import java.util.Base64;

@Service
public class GeminiAiService {

    private static final String GROQ_URL =
            "https://api.groq.com/openai/v1/chat/completions";

    private static final String MODEL =
            "openai/gpt-oss-20b";

    private final String apiKey;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;
    private static final String VISION_MODEL = "qwen/qwen3.8-27b";

    public GeminiAiService(
            @Value("${groq.api.key}") String apiKey) {

        this.apiKey = apiKey;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(20))
                .build();
        this.objectMapper = new ObjectMapper();
    }

    public String askGemini(String prompt) {
        try {
            var requestBody =
                    objectMapper.createObjectNode();

            requestBody.put("model", MODEL);
            requestBody.put("temperature", 0.2);
            requestBody.put("max_tokens", 4096);

            var messages = requestBody.putArray("messages");

            var message = messages.addObject();
            message.put("role", "user");
            message.put("content", prompt);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(GROQ_URL))
                    .timeout(Duration.ofSeconds(90))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(
                            objectMapper.writeValueAsString(
                                    requestBody)))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString());

            int statusCode = response.statusCode();
            String responseBody = response.body();

            if (statusCode < 200 || statusCode >= 300) {
                throw new RuntimeException(
                        "Groq API error (HTTP " + statusCode
                                + "): " + responseBody);
            }

            if (responseBody == null
                    || responseBody.isBlank()) {
                throw new RuntimeException(
                        "Groq API returned an empty HTTP body");
            }

            JsonNode json =
                    objectMapper.readTree(responseBody);

            JsonNode choices = json.path("choices");

            if (!choices.isArray() || choices.isEmpty()) {
                throw new RuntimeException(
                        "Groq response has no choices. Response: "
                                + responseBody);
            }

            JsonNode choice = choices.get(0);
            JsonNode messageNode = choice.path("message");
            JsonNode content = messageNode.path("content");

            if (content.isMissingNode()
                    || content.isNull()
                    || content.asText().isBlank()) {

                String finishReason = choice
                        .path("finish_reason")
                        .asText("unknown");

                String refusal = messageNode
                        .path("refusal")
                        .asText("");

                throw new RuntimeException(
                        "Groq returned empty content. "
                                + "finish_reason=" + finishReason
                                + (refusal.isBlank()
                                ? ""
                                : ", refusal=" + refusal));
            }

            return content.asText().trim();

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();

            throw new RuntimeException(
                    "Groq request was interrupted", e);

        } catch (Exception e) {
            if (e instanceof RuntimeException
                    && e.getMessage() != null
                    && e.getMessage().startsWith("Groq AI request failed:")) {
                throw (RuntimeException) e;
            }

            throw new RuntimeException(
                    "Groq AI request failed: "
                            + e.getMessage(), e);
        }
    }

    public String askGeminiWithImages(
            String prompt,
            MultipartFile[] images) {

        try {
            var requestBody = objectMapper.createObjectNode();

            requestBody.put("model", VISION_MODEL);
            requestBody.put("temperature", 0.2);
            requestBody.put("max_completion_tokens", 4096);

            var messages = requestBody.putArray("messages");
            var message = messages.addObject();

            message.put("role", "user");

            var content = message.putArray("content");

            var textContent = content.addObject();
            textContent.put("type", "text");
            textContent.put("text", prompt);

            int imageCount = 0;

            if (images != null) {
                for (MultipartFile image : images) {

                    if (image == null || image.isEmpty()) {
                        continue;
                    }

                    if (++imageCount > 3) {
                        throw new IllegalArgumentException(
                                "Maximum 3 images allowed per request."
                        );
                    }

                    String mimeType = image.getContentType();

                    if (mimeType == null ||
                            !mimeType.startsWith("image/")) {
                        throw new IllegalArgumentException(
                                "Only image files are supported."
                        );
                    }

                    String base64Image = Base64.getEncoder()
                            .encodeToString(image.getBytes());

                    String dataUrl = "data:" + mimeType
                            + ";base64," + base64Image;

                    var imageContent = content.addObject();
                    imageContent.put("type", "image_url");

                    var imageUrl = imageContent.putObject("image_url");
                    imageUrl.put("url", dataUrl);
                }
            }

            if (imageCount == 0) {
                throw new IllegalArgumentException(
                        "Please attach at least one image."
                );
            }

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(GROQ_URL))
                    .timeout(Duration.ofSeconds(120))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(
                            objectMapper.writeValueAsString(requestBody)))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

            if (response.statusCode() < 200 ||
                    response.statusCode() >= 300) {
                throw new RuntimeException(
                        "Groq Vision API error (HTTP "
                                + response.statusCode() + "): "
                                + response.body()
                );
            }

            JsonNode json = objectMapper.readTree(response.body());

            String result = json.path("choices")
                    .path(0)
                    .path("message")
                    .path("content")
                    .asText("");

            if (result.isBlank()) {
                throw new RuntimeException(
                        "Groq Vision returned an empty response."
                );
            }

            return result.trim();

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException(
                    "Groq Vision request interrupted.", e
            );

        } catch (Exception e) {
            throw new RuntimeException(
                    "Groq Vision request failed: " + e.getMessage(), e
            );
        }
    }
}
