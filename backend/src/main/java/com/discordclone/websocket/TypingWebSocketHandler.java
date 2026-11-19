package com.discordclone.websocket;

import com.discordclone.security.JwtTokenProvider;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.net.URI;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Component
public class TypingWebSocketHandler extends TextWebSocketHandler {

    private static final Logger log = LoggerFactory.getLogger(TypingWebSocketHandler.class);

    private final ConcurrentMap<String, ConcurrentMap<String, WebSocketSession>> channelSessions = new ConcurrentHashMap<>();
    private final JwtTokenProvider jwtTokenProvider;
    private final ObjectMapper objectMapper;

    public TypingWebSocketHandler(JwtTokenProvider jwtTokenProvider, ObjectMapper objectMapper) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.objectMapper = objectMapper;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        String userId = getUserIdFromSession(session);
        if (userId == null) {
            closeSession(session);
            return;
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws IOException {
        String userId = getUserIdFromSession(session);
        if (userId == null) return;

        var payload = objectMapper.readTree(message.getPayload());
        String type = payload.get("type").asText();

        switch (type) {
            case "subscribe" -> {
                String channelId = payload.get("channelId").asText();
                channelSessions.computeIfAbsent(channelId, k -> new ConcurrentHashMap<>())
                        .put(userId, session);
            }
            case "typing" -> {
                String channelId = payload.get("channelId").asText();
                String username = payload.get("username").asText();
                broadcastTypingStatus(channelId, userId, username, session);
            }
            case "stop_typing" -> {
                String channelId = payload.get("channelId").asText();
                broadcastStopTyping(channelId, userId);
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        String userId = getUserIdFromSession(session);
        if (userId != null) {
            channelSessions.values().forEach(map -> map.remove(userId));
        }
    }

    private void broadcastTypingStatus(String channelId, String userId, String username, WebSocketSession senderSession) {
        ConcurrentMap<String, WebSocketSession> sessions = channelSessions.get(channelId);
        if (sessions == null) return;

        ObjectNode typingPayload = objectMapper.createObjectNode();
        typingPayload.put("type", "typing");
        typingPayload.put("channelId", channelId);
        typingPayload.put("userId", userId);
        typingPayload.put("username", username);

        TextMessage typingMessage = new TextMessage(typingPayload.toString());

        for (Map.Entry<String, WebSocketSession> entry : sessions.entrySet()) {
            if (!entry.getKey().equals(userId) && entry.getValue().isOpen()) {
                try {
                    entry.getValue().sendMessage(typingMessage);
                } catch (IOException e) {
                    log.error("Error broadcasting typing status: {}", e.getMessage());
                }
            }
        }
    }

    private void broadcastStopTyping(String channelId, String userId) {
        ConcurrentMap<String, WebSocketSession> sessions = channelSessions.get(channelId);
        if (sessions == null) return;

        ObjectNode stopPayload = objectMapper.createObjectNode();
        stopPayload.put("type", "stop_typing");
        stopPayload.put("channelId", channelId);
        stopPayload.put("userId", userId);

        TextMessage stopMessage = new TextMessage(stopPayload.toString());

        for (Map.Entry<String, WebSocketSession> entry : sessions.entrySet()) {
            if (!entry.getKey().equals(userId) && entry.getValue().isOpen()) {
                try {
                    entry.getValue().sendMessage(stopMessage);
                } catch (IOException e) {
                    log.error("Error broadcasting stop typing: {}", e.getMessage());
                }
            }
        }
    }

    private String getUserIdFromSession(WebSocketSession session) {
        URI uri = session.getUri();
        if (uri == null) return null;
        String query = uri.getQuery();
        if (query == null) return null;

        for (String param : query.split("&")) {
            String[] pair = param.split("=", 2);
            if (pair.length == 2 && "token".equals(pair[0])) {
                if (jwtTokenProvider.validateToken(pair[1])) {
                    return jwtTokenProvider.getUserIdFromToken(pair[1]).toString();
                }
            }
        }
        return null;
    }

    private void closeSession(WebSocketSession session) {
        try {
            session.close(CloseStatus.POLICY_VIOLATION);
        } catch (IOException e) {
            log.error("Error closing WebSocket session: {}", e.getMessage());
        }
    }
}
