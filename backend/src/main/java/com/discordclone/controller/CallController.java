package com.discordclone.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.Map;

@Controller
public class CallController {

    private static final Logger log = LoggerFactory.getLogger(CallController.class);
    private final SimpMessagingTemplate messagingTemplate;

    public CallController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/call.offer")
    public void handleOffer(@Payload Map<String, Object> payload, Principal principal) {
        String targetUserId = (String) payload.get("targetUserId");
        payload.put("from", principal.getName());
        log.info("Call offer from {} to {}", principal.getName(), targetUserId);
        messagingTemplate.convertAndSendToUser(targetUserId, "/queue/call", payload);
    }

    @MessageMapping("/call.answer")
    public void handleAnswer(@Payload Map<String, Object> payload, Principal principal) {
        String targetUserId = (String) payload.get("targetUserId");
        payload.put("from", principal.getName());
        log.info("Call answer from {} to {}", principal.getName(), targetUserId);
        messagingTemplate.convertAndSendToUser(targetUserId, "/queue/call", payload);
    }

    @MessageMapping("/call.ice-candidate")
    public void handleIceCandidate(@Payload Map<String, Object> payload, Principal principal) {
        String targetUserId = (String) payload.get("targetUserId");
        payload.put("from", principal.getName());
        messagingTemplate.convertAndSendToUser(targetUserId, "/queue/call", payload);
    }

    @MessageMapping("/call.end")
    public void handleEndCall(@Payload Map<String, Object> payload, Principal principal) {
        String targetUserId = (String) payload.get("targetUserId");
        payload.put("from", principal.getName());
        log.info("Call ended from {} to {}", principal.getName(), targetUserId);
        messagingTemplate.convertAndSendToUser(targetUserId, "/queue/call", payload);
    }

    @MessageMapping("/call.mute")
    public void handleMute(@Payload Map<String, Object> payload, Principal principal) {
        String targetUserId = (String) payload.get("targetUserId");
        payload.put("from", principal.getName());
        messagingTemplate.convertAndSendToUser(targetUserId, "/queue/call", payload);
    }
}
