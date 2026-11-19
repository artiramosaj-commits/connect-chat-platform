package com.discordclone.controller;

import com.discordclone.dto.response.DirectConversationResponse;
import com.discordclone.dto.response.MessageResponse;
import com.discordclone.dto.response.page.PageResponse;
import com.discordclone.security.CurrentUser;
import com.discordclone.security.UserPrincipal;
import com.discordclone.service.DirectMessageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/direct-messages")
@Tag(name = "Direct Messages", description = "Direct messaging endpoints")
public class DirectMessageController {

    private final DirectMessageService directMessageService;

    public DirectMessageController(DirectMessageService directMessageService) {
        this.directMessageService = directMessageService;
    }

    @GetMapping("/conversations")
    @Operation(summary = "Get user conversations")
    public ResponseEntity<List<DirectConversationResponse>> getConversations(@CurrentUser UserPrincipal principal) {
        return ResponseEntity.ok(directMessageService.getUserConversations(principal.userId()));
    }

    @PostMapping("/conversations/{userId}")
    @Operation(summary = "Get or create conversation with user")
    public ResponseEntity<DirectConversationResponse> getOrCreateConversation(@PathVariable UUID userId,
                                                                               @CurrentUser UserPrincipal principal) {
        return ResponseEntity.ok(directMessageService.getOrCreateConversation(principal.userId(), userId));
    }

    @GetMapping("/conversations/{conversationId}/messages")
    @Operation(summary = "Get messages from conversation")
    public ResponseEntity<PageResponse<MessageResponse>> getMessages(@PathVariable UUID conversationId,
                                                                      @CurrentUser UserPrincipal principal,
                                                                      @RequestParam(defaultValue = "0") int page,
                                                                      @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(
                directMessageService.getDirectMessages(conversationId, principal.userId(), page, size));
    }

    @PostMapping("/conversations/{conversationId}/messages")
    @Operation(summary = "Send direct message")
    public ResponseEntity<MessageResponse> sendMessage(@PathVariable UUID conversationId,
                                                        @CurrentUser UserPrincipal principal,
                                                        @RequestBody Map<String, String> body) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(directMessageService.sendDirectMessage(conversationId, principal.userId(), body.get("content")));
    }

    @PostMapping("/conversations/{conversationId}/read")
    @Operation(summary = "Mark conversation as read")
    public ResponseEntity<Void> markAsRead(@PathVariable UUID conversationId,
                                           @CurrentUser UserPrincipal principal) {
        directMessageService.markConversationAsRead(conversationId, principal.userId());
        return ResponseEntity.ok().build();
    }
}
