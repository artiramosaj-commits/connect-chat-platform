package com.discordclone.config;

import com.discordclone.websocket.MessageWebSocketHandler;
import com.discordclone.websocket.TypingWebSocketHandler;
import com.discordclone.websocket.PresenceWebSocketHandler;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
import org.springframework.web.socket.server.standard.ServletServerContainerFactoryBean;

import java.util.List;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final MessageWebSocketHandler messageHandler;
    private final TypingWebSocketHandler typingHandler;
    private final PresenceWebSocketHandler presenceHandler;
    private final List<String> allowedOrigins;

    public WebSocketConfig(MessageWebSocketHandler messageHandler,
                           TypingWebSocketHandler typingHandler,
                           PresenceWebSocketHandler presenceHandler,
                           @Value("${app.websocket.allowed-origins}") List<String> allowedOrigins) {
        this.messageHandler = messageHandler;
        this.typingHandler = typingHandler;
        this.presenceHandler = presenceHandler;
        this.allowedOrigins = allowedOrigins;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(messageHandler, "/ws/messages")
                .setAllowedOriginPatterns(allowedOrigins.toArray(new String[0]));
        registry.addHandler(typingHandler, "/ws/typing")
                .setAllowedOriginPatterns(allowedOrigins.toArray(new String[0]));
        registry.addHandler(presenceHandler, "/ws/presence")
                .setAllowedOriginPatterns(allowedOrigins.toArray(new String[0]));
    }

    @Bean
    public ServletServerContainerFactoryBean createWebSocketContainer() {
        ServletServerContainerFactoryBean container = new ServletServerContainerFactoryBean();
        container.setMaxTextMessageBufferSize(65536);
        container.setMaxBinaryMessageBufferSize(65536);
        container.setMaxSessionIdleTimeout(600000L);
        return container;
    }
}
