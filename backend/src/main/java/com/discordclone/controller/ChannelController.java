package com.discordclone.controller;

import com.discordclone.dto.request.CreateChannelRequest;
import com.discordclone.dto.response.ApiResponse;
import com.discordclone.dto.response.ChannelResponse;
import com.discordclone.security.CurrentUser;
import com.discordclone.security.UserPrincipal;
import com.discordclone.service.ChannelService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/servers/{serverId}/channels")
@Tag(name = "Channels", description = "Channel management endpoints")
public class ChannelController {

    private final ChannelService channelService;

    public ChannelController(ChannelService channelService) {
        this.channelService = channelService;
    }

    @PostMapping
    @Operation(summary = "Create a new channel")
    public ResponseEntity<ChannelResponse> createChannel(@PathVariable UUID serverId,
                                                          @CurrentUser UserPrincipal principal,
                                                          @Valid @RequestBody CreateChannelRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(channelService.createChannel(serverId, principal.userId(), request));
    }

    @PutMapping("/{channelId}")
    @Operation(summary = "Update channel")
    public ResponseEntity<ChannelResponse> updateChannel(@PathVariable UUID serverId,
                                                          @PathVariable UUID channelId,
                                                          @CurrentUser UserPrincipal principal,
                                                          @RequestBody Map<String, String> updates) {
        return ResponseEntity.ok(channelService.updateChannel(
                channelId, principal.userId(), updates.get("name"), updates.get("topic")));
    }

    @DeleteMapping("/{channelId}")
    @Operation(summary = "Delete channel")
    public ResponseEntity<ApiResponse> deleteChannel(@PathVariable UUID serverId,
                                                      @PathVariable UUID channelId,
                                                      @CurrentUser UserPrincipal principal) {
        channelService.deleteChannel(channelId, principal.userId());
        return ResponseEntity.ok(new ApiResponse(true, "Channel deleted successfully"));
    }
}
