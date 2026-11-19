package com.discordclone.controller;

import com.discordclone.dto.request.CreateServerRequest;
import com.discordclone.dto.request.UpdateServerRequest;
import com.discordclone.dto.response.ApiResponse;
import com.discordclone.dto.response.MemberResponse;
import com.discordclone.dto.response.ServerDetailResponse;
import com.discordclone.dto.response.ServerResponse;
import com.discordclone.security.CurrentUser;
import com.discordclone.security.UserPrincipal;
import com.discordclone.service.ServerService;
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
@RequestMapping("/api/v1/servers")
@Tag(name = "Servers", description = "Server management endpoints")
public class ServerController {

    private final ServerService serverService;

    public ServerController(ServerService serverService) {
        this.serverService = serverService;
    }

    @PostMapping
    @Operation(summary = "Create a new server")
    public ResponseEntity<ServerResponse> createServer(@CurrentUser UserPrincipal principal,
                                                        @Valid @RequestBody CreateServerRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(serverService.createServer(principal.userId(), request));
    }

    @GetMapping("/{serverId}")
    @Operation(summary = "Get server details")
    public ResponseEntity<ServerDetailResponse> getServer(@PathVariable UUID serverId,
                                                           @CurrentUser UserPrincipal principal) {
        return ResponseEntity.ok(serverService.getServer(serverId, principal.userId()));
    }

    @GetMapping
    @Operation(summary = "Get user's servers")
    public ResponseEntity<List<ServerResponse>> getUserServers(@CurrentUser UserPrincipal principal) {
        return ResponseEntity.ok(serverService.getUserServers(principal.userId()));
    }

    @PutMapping("/{serverId}")
    @Operation(summary = "Update server settings")
    public ResponseEntity<ServerResponse> updateServer(@PathVariable UUID serverId,
                                                        @CurrentUser UserPrincipal principal,
                                                        @Valid @RequestBody UpdateServerRequest request) {
        return ResponseEntity.ok(serverService.updateServer(serverId, principal.userId(), request));
    }

    @DeleteMapping("/{serverId}")
    @Operation(summary = "Delete server")
    public ResponseEntity<ApiResponse> deleteServer(@PathVariable UUID serverId,
                                                     @CurrentUser UserPrincipal principal) {
        serverService.deleteServer(serverId, principal.userId());
        return ResponseEntity.ok(new ApiResponse(true, "Server deleted successfully"));
    }

    @PostMapping("/join")
    @Operation(summary = "Join server via invite code")
    public ResponseEntity<ApiResponse> joinServer(@RequestParam String inviteCode,
                                                   @CurrentUser UserPrincipal principal) {
        serverService.joinServer(inviteCode, principal.userId());
        return ResponseEntity.ok(new ApiResponse(true, "Joined server successfully"));
    }

    @PostMapping("/{serverId}/leave")
    @Operation(summary = "Leave server")
    public ResponseEntity<ApiResponse> leaveServer(@PathVariable UUID serverId,
                                                    @CurrentUser UserPrincipal principal) {
        serverService.leaveServer(serverId, principal.userId());
        return ResponseEntity.ok(new ApiResponse(true, "Left server successfully"));
    }

    @PostMapping("/{serverId}/invite")
    @Operation(summary = "Generate new invite code")
    public ResponseEntity<Map<String, String>> generateInvite(@PathVariable UUID serverId,
                                                               @CurrentUser UserPrincipal principal) {
        String code = serverService.generateInviteCode(serverId, principal.userId());
        return ResponseEntity.ok(Map.of("inviteCode", code));
    }

    @GetMapping("/{serverId}/members")
    @Operation(summary = "Get server members list")
    public ResponseEntity<List<MemberResponse>> getMembers(@PathVariable UUID serverId,
                                                            @CurrentUser UserPrincipal principal) {
        return ResponseEntity.ok(serverService.getServerMembers(serverId, principal.userId()));
    }

    @GetMapping("/search")
    @Operation(summary = "Search servers")
    public ResponseEntity<List<ServerResponse>> searchServers(@RequestParam String query) {
        return ResponseEntity.ok(serverService.searchServers(query));
    }
}
