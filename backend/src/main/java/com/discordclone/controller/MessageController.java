package com.discordclone.controller;

import com.discordclone.dto.request.EditMessageRequest;
import com.discordclone.dto.request.SendMessageRequest;
import com.discordclone.dto.response.ApiResponse;
import com.discordclone.dto.response.MessageResponse;
import com.discordclone.dto.response.ReactionResponse;
import com.discordclone.dto.response.page.PageResponse;
import com.discordclone.security.CurrentUser;
import com.discordclone.security.UserPrincipal;
import com.discordclone.service.MessageService;
import com.discordclone.websocket.MessageWebSocketHandler;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/channels/{channelId}/messages")
@Tag(name = "Messages", description = "Message management endpoints")
public class MessageController {

    private final MessageService messageService;
    private final MessageWebSocketHandler webSocketHandler;

    public MessageController(MessageService messageService, MessageWebSocketHandler webSocketHandler) {
        this.messageService = messageService;
        this.webSocketHandler = webSocketHandler;
    }

    @PostMapping
    @Operation(summary = "Send a message")
    public ResponseEntity<MessageResponse> sendMessage(@PathVariable UUID channelId,
                                                        @CurrentUser UserPrincipal principal,
                                                        @Valid @RequestBody SendMessageRequest request) {
        MessageResponse response = messageService.sendMessage(channelId, principal.userId(), request);
        webSocketHandler.sendMessageToChannel(channelId, response);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @Operation(summary = "Get messages with pagination")
    public ResponseEntity<PageResponse<MessageResponse>> getMessages(
            @PathVariable UUID channelId,
            @CurrentUser UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(messageService.getMessages(channelId, principal.userId(), page, size));
    }

    @PutMapping("/{messageId}")
    @Operation(summary = "Edit a message")
    public ResponseEntity<MessageResponse> editMessage(@PathVariable UUID channelId,
                                                        @PathVariable UUID messageId,
                                                        @CurrentUser UserPrincipal principal,
                                                        @Valid @RequestBody EditMessageRequest request) {
        return ResponseEntity.ok(messageService.editMessage(messageId, principal.userId(), request));
    }

    @DeleteMapping("/{messageId}")
    @Operation(summary = "Delete a message")
    public ResponseEntity<ApiResponse> deleteMessage(@PathVariable UUID channelId,
                                                      @PathVariable UUID messageId,
                                                      @CurrentUser UserPrincipal principal) {
        messageService.deleteMessage(messageId, principal.userId());
        return ResponseEntity.ok(new ApiResponse(true, "Message deleted"));
    }

    @PostMapping("/{messageId}/reactions")
    @Operation(summary = "Add or remove reaction")
    public ResponseEntity<ReactionResponse> addReaction(@PathVariable UUID channelId,
                                                         @PathVariable UUID messageId,
                                                         @CurrentUser UserPrincipal principal,
                                                         @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(messageService.addReaction(messageId, principal.userId(), body.get("emoji")));
    }

    @PostMapping("/{messageId}/pin")
    @Operation(summary = "Toggle pin message")
    public ResponseEntity<ApiResponse> togglePin(@PathVariable UUID channelId,
                                                  @PathVariable UUID messageId,
                                                  @CurrentUser UserPrincipal principal) {
        messageService.togglePinMessage(messageId, principal.userId());
        return ResponseEntity.ok(new ApiResponse(true, "Pin toggled"));
    }

    @GetMapping("/pinned")
    @Operation(summary = "Get pinned messages")
    public ResponseEntity<List<MessageResponse>> getPinnedMessages(@PathVariable UUID channelId,
                                                                    @CurrentUser UserPrincipal principal) {
        return ResponseEntity.ok(messageService.getPinnedMessages(channelId, principal.userId()));
    }

    @GetMapping("/search")
    @Operation(summary = "Search messages")
    public ResponseEntity<PageResponse<MessageResponse>> searchMessages(
            @PathVariable UUID channelId,
            @CurrentUser UserPrincipal principal,
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(messageService.searchMessages(channelId, principal.userId(), query, page, size));
    }
}
