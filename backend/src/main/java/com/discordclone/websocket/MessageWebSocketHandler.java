package com.discordclone.websocket;

import com.discordclone.dto.response.MessageResponse;
import com.discordclone.security.JwtTokenProvider;
import com.discordclone.service.MessageService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.net.URI;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class MessageWebSocketHandler extends TextWebSocketHandler {

    private static final Logger log = LoggerFactory.getLogger(MessageWebSocketHandler.class);

    private final Map<String, Map<String, WebSocketSession>> channelSessions = new ConcurrentHashMap<>();
    private final Map<String, WebSocketSession> userSessions = new ConcurrentHashMap<>();
    private final MessageService messageService;
    private final JwtTokenProvider jwtTokenProvider;
    private final ObjectMapper objectMapper;

    public MessageWebSocketHandler(MessageService messageService,
                                   JwtTokenProvider jwtTokenProvider,
                                   ObjectMapper objectMapper) {
        this.messageService = messageService;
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
        userSessions.put(userId, session);
        log.debug("WebSocket connected: user={}", userId);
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
                subscribeToChannel(session, channelId);
            }
            case "unsubscribe" -> {
                String channelId = payload.get("channelId").asText();
                unsubscribeFromChannel(session, channelId);
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        String userId = getUserIdFromSession(session);
        if (userId != null) {
            userSessions.remove(userId);
            channelSessions.values().forEach(map -> map.remove(userId));
            log.debug("WebSocket disconnected: user={}", userId);
        }
    }

    public void sendMessageToChannel(UUID channelId, MessageResponse message) {
        String channelIdStr = channelId.toString();
        Map<String, WebSocketSession> sessions = channelSessions.get(channelIdStr);
        if (sessions == null) return;

        try {
            String payload = objectMapper.writeValueAsString(message);
            TextMessage textMessage = new TextMessage(payload);

            for (WebSocketSession session : sessions.values()) {
                if (session.isOpen()) {
                    session.sendMessage(textMessage);
                }
            }
        } catch (IOException e) {
            log.error("Error sending message to channel: {}", e.getMessage());
        }
    }

    public void sendToUser(UUID userId, Object payload) {
        String userIdStr = userId.toString();
        WebSocketSession session = userSessions.get(userIdStr);
        if (session != null && session.isOpen()) {
            try {
                String json = objectMapper.writeValueAsString(payload);
                session.sendMessage(new TextMessage(json));
            } catch (IOException e) {
                log.error("Error sending message to user: {}", e.getMessage());
            }
        }
    }

    private void subscribeToChannel(WebSocketSession session, String channelId) {
        String userId = getUserIdFromSession(session);
        channelSessions.computeIfAbsent(channelId, k -> new ConcurrentHashMap<>())
                .put(userId, session);
        log.debug("User {} subscribed to channel {}", userId, channelId);
    }

    private void unsubscribeFromChannel(WebSocketSession session, String channelId) {
        String userId = getUserIdFromSession(session);
        Map<String, WebSocketSession> sessions = channelSessions.get(channelId);
        if (sessions != null) {
            sessions.remove(userId);
            if (sessions.isEmpty()) {
                channelSessions.remove(channelId);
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
