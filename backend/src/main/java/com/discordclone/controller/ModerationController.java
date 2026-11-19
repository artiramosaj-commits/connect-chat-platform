package com.discordclone.controller;

import com.discordclone.dto.request.ModerationActionRequest;
import com.discordclone.dto.response.ApiResponse;
import com.discordclone.dto.response.AuditLogResponse;
import com.discordclone.dto.response.page.PageResponse;
import com.discordclone.security.CurrentUser;
import com.discordclone.security.UserPrincipal;
import com.discordclone.service.AuditLogService;
import com.discordclone.service.ModerationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/servers/{serverId}/moderation")
@Tag(name = "Moderation", description = "Server moderation endpoints")
public class ModerationController {

    private final ModerationService moderationService;
    private final AuditLogService auditLogService;

    public ModerationController(ModerationService moderationService, AuditLogService auditLogService) {
        this.moderationService = moderationService;
        this.auditLogService = auditLogService;
    }

    @PostMapping("/kick")
    @Operation(summary = "Kick a member from server")
    public ResponseEntity<ApiResponse> kickMember(@PathVariable UUID serverId,
                                                   @CurrentUser UserPrincipal principal,
                                                   @Valid @RequestBody ModerationActionRequest request) {
        moderationService.kickMember(serverId, principal.userId(), request.getUserId(), request.getReason());
        return ResponseEntity.ok(new ApiResponse(true, "Member kicked"));
    }

    @PostMapping("/ban")
    @Operation(summary = "Ban a member from server")
    public ResponseEntity<ApiResponse> banMember(@PathVariable UUID serverId,
                                                  @CurrentUser UserPrincipal principal,
                                                  @Valid @RequestBody ModerationActionRequest request) {
        moderationService.banMember(serverId, principal.userId(), request.getUserId(),
                request.getReason(), request.getDurationMinutes());
        return ResponseEntity.ok(new ApiResponse(true, "Member banned"));
    }

    @PostMapping("/unban/{userId}")
    @Operation(summary = "Unban a user")
    public ResponseEntity<ApiResponse> unbanMember(@PathVariable UUID serverId,
                                                    @PathVariable UUID userId,
                                                    @CurrentUser UserPrincipal principal) {
        moderationService.unbanMember(serverId, principal.userId(), userId);
        return ResponseEntity.ok(new ApiResponse(true, "Member unbanned"));
    }

    @PostMapping("/mute")
    @Operation(summary = "Mute a member")
    public ResponseEntity<ApiResponse> muteMember(@PathVariable UUID serverId,
                                                   @CurrentUser UserPrincipal principal,
                                                   @Valid @RequestBody ModerationActionRequest request) {
        moderationService.muteMember(serverId, principal.userId(), request.getUserId(),
                request.getReason(), request.getDurationMinutes());
        return ResponseEntity.ok(new ApiResponse(true, "Member muted"));
    }

    @PostMapping("/unmute/{userId}")
    @Operation(summary = "Unmute a member")
    public ResponseEntity<ApiResponse> unmuteMember(@PathVariable UUID serverId,
                                                     @PathVariable UUID userId,
                                                     @CurrentUser UserPrincipal principal) {
        moderationService.unmuteMember(serverId, principal.userId(), userId);
        return ResponseEntity.ok(new ApiResponse(true, "Member unmuted"));
    }

    @GetMapping("/audit-log")
    @Operation(summary = "Get server audit logs")
    public ResponseEntity<PageResponse<AuditLogResponse>> getAuditLogs(
            @PathVariable UUID serverId,
            @CurrentUser UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(auditLogService.getServerAuditLogs(serverId, page, size));
    }
}
