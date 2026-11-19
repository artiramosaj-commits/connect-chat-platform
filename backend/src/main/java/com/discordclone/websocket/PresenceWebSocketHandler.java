package com.discordclone.websocket;

import com.discordclone.model.enums.UserStatus;
import com.discordclone.security.JwtTokenProvider;
import com.discordclone.service.UserService;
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
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class PresenceWebSocketHandler extends TextWebSocketHandler {

    private static final Logger log = LoggerFactory.getLogger(PresenceWebSocketHandler.class);

    private final ConcurrentHashMap<UUID, WebSocketSession> connectedUsers = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<WebSocketSession, UUID> sessionUsers = new ConcurrentHashMap<>();
    private final JwtTokenProvider jwtTokenProvider;
    private final UserService userService;
    private final ObjectMapper objectMapper;

    public PresenceWebSocketHandler(JwtTokenProvider jwtTokenProvider, UserService userService,
                                     ObjectMapper objectMapper) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.userService = userService;
        this.objectMapper = objectMapper;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        UUID userId = getUserIdFromSession(session);
        if (userId == null) {
            closeSession(session);
            return;
        }

        connectedUsers.put(userId, session);
        sessionUsers.put(session, userId);

        userService.updateStatus(userId, UserStatus.ONLINE);

        broadcastPresence(userId, UserStatus.ONLINE);

        log.info("User {} is now ONLINE", userId);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        UUID userId = sessionUsers.remove(session);
        if (userId != null) {
            connectedUsers.remove(userId);
            userService.updateStatus(userId, UserStatus.OFFLINE);
            broadcastPresence(userId, UserStatus.OFFLINE);

            log.info("User {} is now OFFLINE", userId);
        }
    }

    private void broadcastPresence(UUID userId, UserStatus status) {
        ObjectNode presencePayload = objectMapper.createObjectNode();
        presencePayload.put("type", "presence");
        presencePayload.put("userId", userId.toString());
        presencePayload.put("status", status.name());

        TextMessage message = new TextMessage(presencePayload.toString());

        connectedUsers.values().forEach(s -> {
            if (s.isOpen()) {
                try {
                    s.sendMessage(message);
                } catch (IOException e) {
                    log.error("Error broadcasting presence: {}", e.getMessage());
                }
            }
        });
    }

    private UUID getUserIdFromSession(WebSocketSession session) {
        URI uri = session.getUri();
        if (uri == null) return null;
        String query = uri.getQuery();
        if (query == null) return null;

        for (String param : query.split("&")) {
            String[] pair = param.split("=", 2);
            if (pair.length == 2 && "token".equals(pair[0])) {
                if (jwtTokenProvider.validateToken(pair[1])) {
                    return jwtTokenProvider.getUserIdFromToken(pair[1]);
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
