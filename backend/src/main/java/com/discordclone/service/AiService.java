package com.discordclone.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class AiService {

    private static final Logger log = LoggerFactory.getLogger(AiService.class);

    @Value("${app.ai.gemini.api-key:}")
    private String geminiApiKey;

    @Value("${app.ai.gemini.model:gemini-3.5-flash}")
    private String geminiModel;

    @Value("${app.ai.gemini.endpoint}")
    private String geminiEndpoint;

    private final RestTemplate restTemplate = new RestTemplate();

    private static final List<String> MOCK_RESPONSES = List.of(
        "That's a great question! Here's what I think about it...",
        "Based on Google Cloud best practices, I'd recommend using Cloud Run for that workload.",
        "Interesting! You might want to check out the Gemini API documentation for more details.",
        "For Firebase integration, you'd typically use Firebase Auth with Cloud Functions.",
        "When building with Google Cloud, remember to follow the Well-Architected Framework for reliability.",
        "BigQuery is excellent for analytical workloads at scale.",
        "Cloud SQL is great for relational data, while Firestore works well for real-time sync.",
        "For containerized apps, GKE provides powerful orchestration capabilities."
    );

    public Map<String, Object> chat(String message, List<Map<String, String>> history) {
        if (geminiApiKey != null && !geminiApiKey.isEmpty()) {
            return callGeminiApi(message, history);
        }
        return Map.of("reply", mockResponse(message), "mode", "simulated");
    }

    private Map<String, Object> callGeminiApi(String message, List<Map<String, String>> history) {
        try {
            String url = geminiEndpoint + "/" + geminiModel + ":generateContent";

            List<Map<String, Object>> contents = new ArrayList<>();

            if (history != null) {
                for (Map<String, String> entry : history) {
                    String role = entry.getOrDefault("role", "user");
                    Map<String, Object> part = Map.of("text", entry.getOrDefault("text", ""));
                    Map<String, Object> content = Map.of("role", role.equals("assistant") ? "model" : "user", "parts", List.of(part));
                    contents.add(content);
                }
            }

            contents.add(Map.of("role", "user", "parts", List.of(Map.of("text", message))));

            Map<String, Object> requestBody = Map.of("contents", contents);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("x-goog-api-key", geminiApiKey);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.POST, entity, Map.class);

            if (response.getBody() != null) {
                var candidates = (List<Map>) response.getBody().get("candidates");
                if (candidates != null && !candidates.isEmpty()) {
                    var content = (Map) candidates.get(0).get("content");
                    if (content != null) {
                        var parts = (List<Map>) content.get("parts");
                        if (parts != null && !parts.isEmpty()) {
                            String text = (String) parts.get(0).get("text");
                            return Map.of("reply", text != null ? text : "No response generated", "mode", "gemini");
                        }
                    }
                }
            }
            return Map.of("reply", "I couldn't generate a response at this time.", "mode", "gemini");
        } catch (Exception e) {
            log.warn("Gemini request failed ({})", e.getClass().getSimpleName());
            return Map.of("reply", "Gemini is temporarily unavailable. Please try again later.", "mode", "unavailable");
        }
    }

    private String mockResponse(String message) {
        String lower = message.toLowerCase();
        String reply;

        if (containsAny(lower, "hello", "hi", "hey", "greetings")) {
            reply = "Hello! I'm your AI assistant powered by Google's Gemini technology (simulated mode). How can I help you today?";
        } else if (containsAny(lower, "cloud run", "deploy", "container")) {
            reply = "Cloud Run is Google's managed compute platform for containers. It auto-scales, supports any language, and you only pay for resources used. Great for your app deployment!";
        } else if (containsAny(lower, "firebase", "auth", "authentication")) {
            reply = "Firebase Authentication provides easy-to-use SDKs for email/password, Google, GitHub, and many other sign-in methods. It integrates seamlessly with Firebase Security Rules for Firestore and Storage.";
        } else if (containsAny(lower, "gemini", "ai", "model")) {
            reply = "Gemini is Google's most capable AI model family. You can use Gemini Pro for text tasks, Gemini Pro Vision for multimodal inputs, and Gemini Ultra for complex reasoning tasks.";
        } else if (containsAny(lower, "bigquery", "analytics", "data")) {
            reply = "BigQuery is a serverless, highly scalable data warehouse. It supports SQL queries across petabytes of data and integrates with BI tools like Looker and Tableau.";
        } else if (containsAny(lower, "sql", "database", "postgres")) {
            reply = "Cloud SQL provides managed PostgreSQL, MySQL, and SQL Server databases with automatic backups, replication, and high availability. For PostgreSQL-compatible with higher performance, there's AlloyDB.";
        } else if (containsAny(lower, "gke", "kubernetes", "orchestration")) {
            reply = "Google Kubernetes Engine (GKE) provides a managed environment for deploying, managing, and scaling containerized applications using Kubernetes. Features include auto-scaling, auto-upgrades, and integrated security.";
        } else if (containsAny(lower, "storage", "file", "upload")) {
            reply = "Cloud Storage offers unified object storage for developers and enterprises. It's perfect for storing user uploads, backups, and static assets with worldwide CDN distribution.";
        } else {
            reply = MOCK_RESPONSES.get(new Random().nextInt(MOCK_RESPONSES.size()));
        }

        return reply;
    }

    private boolean containsAny(String text, String... keywords) {
        for (String kw : keywords) {
            if (text.contains(kw)) return true;
        }
        return false;
    }
}
