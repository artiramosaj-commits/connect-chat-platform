package com.discordclone.controller;

import com.discordclone.security.CurrentUser;
import com.discordclone.security.UserPrincipal;
import com.discordclone.service.AiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/v1/ai")
@Tag(name = "AI", description = "Google Gemini AI integration")
public class AiController {

    private static final int MAX_MESSAGE_LENGTH = 4_000;
    private static final int MAX_HISTORY_ITEMS = 20;
    private static final Set<String> ALLOWED_ROLES = Set.of("user", "assistant");

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/chat")
    @Operation(summary = "Chat with Gemini AI")
    public ResponseEntity<Map<String, Object>> chat(
            @CurrentUser UserPrincipal principal,
            @RequestBody Map<String, Object> request) {

        Object messageValue = request.get("message");
        if (!(messageValue instanceof String message) || message.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Message is required"));
        }
        if (message.length() > MAX_MESSAGE_LENGTH) {
            return ResponseEntity.badRequest().body(Map.of("error", "Message exceeds the 4000 character limit"));
        }

        List<Map<String, String>> history = new java.util.ArrayList<>();
        Object historyValue = request.get("history");
        if (historyValue != null) {
            if (!(historyValue instanceof List<?> entries) || entries.size() > MAX_HISTORY_ITEMS) {
                return ResponseEntity.badRequest().body(Map.of("error", "History must contain at most 20 messages"));
            }

            for (Object entry : entries) {
                if (!(entry instanceof Map<?, ?> item)
                        || !(item.get("role") instanceof String role)
                        || !ALLOWED_ROLES.contains(role)
                        || !(item.get("text") instanceof String text)
                        || text.length() > MAX_MESSAGE_LENGTH) {
                    return ResponseEntity.badRequest().body(Map.of("error", "History contains an invalid message"));
                }
                history.add(Map.of("role", role, "text", text));
            }
        }

        return ResponseEntity.ok(aiService.chat(message.trim(), history));
    }
}
