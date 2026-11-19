package com.discordclone.controller;

import com.discordclone.dto.response.ApiResponse;
import com.discordclone.dto.response.ChannelResponse;
import com.discordclone.dto.response.ServerResponse;
import com.discordclone.dto.response.UserResponse;
import com.discordclone.exception.ForbiddenException;
import com.discordclone.model.User;
import com.discordclone.model.enums.UserRole;
import com.discordclone.repository.*;
import com.discordclone.security.CurrentUser;
import com.discordclone.security.UserPrincipal;
import com.discordclone.service.ServerService;
import com.discordclone.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/admin")
@Tag(name = "Admin", description = "Admin management endpoints")
public class AdminController {

    private final UserRepository userRepository;
    private final ServerRepository serverRepository;
    private final ChannelRepository channelRepository;
    private final MessageRepository messageRepository;
    private final UserService userService;
    private final ServerService serverService;

    public AdminController(UserRepository userRepository, ServerRepository serverRepository,
                           ChannelRepository channelRepository, MessageRepository messageRepository,
                           UserService userService, ServerService serverService) {
        this.userRepository = userRepository;
        this.serverRepository = serverRepository;
        this.channelRepository = channelRepository;
        this.messageRepository = messageRepository;
        this.userService = userService;
        this.serverService = serverService;
    }

    private void checkAdmin(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ForbiddenException("Admin access required"));
        if (user.getRole() != UserRole.ADMIN) {
            throw new ForbiddenException("Admin access required");
        }
    }

    @GetMapping("/users")
    @Operation(summary = "List all users (paginated)")
    public ResponseEntity<Map<String, Object>> listUsers(@CurrentUser UserPrincipal principal,
                                                          @RequestParam(defaultValue = "0") int page,
                                                          @RequestParam(defaultValue = "20") int size) {
        checkAdmin(principal.userId());
        Page<User> userPage = userRepository.findAll(PageRequest.of(page, size));
        List<UserResponse> users = userPage.getContent().stream()
                .map(u -> UserResponse.builder()
                        .id(u.getId())
                        .username(u.getUsername())
                        .displayName(u.getDisplayName())
                        .email(u.getEmail())
                        .avatarUrl(u.getAvatarUrl())
                        .bio(u.getBio())
                        .role(u.getRole().name())
                        .status(u.getStatus().name())
                        .lastSeenAt(u.getLastSeenAt())
                        .createdAt(u.getCreatedAt())
                        .build())
                .toList();
        Map<String, Object> response = new HashMap<>();
        response.put("content", users);
        response.put("page", userPage.getNumber());
        response.put("size", userPage.getSize());
        response.put("totalElements", userPage.getTotalElements());
        response.put("totalPages", userPage.getTotalPages());
        response.put("last", userPage.isLast());
        response.put("first", userPage.isFirst());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/users/{id}")
    @Operation(summary = "Get user details")
    public ResponseEntity<UserResponse> getUserDetail(@CurrentUser UserPrincipal principal,
                                                       @PathVariable UUID id) {
        checkAdmin(principal.userId());
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @DeleteMapping("/users/{id}")
    @Operation(summary = "Delete user")
    public ResponseEntity<ApiResponse> deleteUser(@CurrentUser UserPrincipal principal,
                                                   @PathVariable UUID id) {
        checkAdmin(principal.userId());
        userRepository.deleteById(id);
        return ResponseEntity.ok(new ApiResponse(true, "User deleted successfully"));
    }

    @GetMapping("/servers")
    @Operation(summary = "List all servers")
    public ResponseEntity<Map<String, Object>> listServers(@CurrentUser UserPrincipal principal,
                                                            @RequestParam(defaultValue = "0") int page,
                                                            @RequestParam(defaultValue = "20") int size) {
        checkAdmin(principal.userId());
        var serverPage = serverRepository.findAll(PageRequest.of(page, size));
        List<ServerResponse> servers = serverPage.getContent().stream()
                .map(s -> ServerResponse.builder()
                        .id(s.getId())
                        .name(s.getName())
                        .description(s.getDescription())
                        .iconUrl(s.getIconUrl())
                        .bannerUrl(s.getBannerUrl())
                        .inviteCode(s.getInviteCode())
                        .isPublic(s.getIsPublic())
                        .maxMembers(s.getMaxMembers())
                        .memberCount(s.getMemberCount())
                        .ownerId(s.getOwner().getId())
                        .ownerUsername(s.getOwner().getUsername())
                        .createdAt(s.getCreatedAt())
                        .build())
                .toList();
        Map<String, Object> response = new HashMap<>();
        response.put("content", servers);
        response.put("page", serverPage.getNumber());
        response.put("size", serverPage.getSize());
        response.put("totalElements", serverPage.getTotalElements());
        response.put("totalPages", serverPage.getTotalPages());
        response.put("last", serverPage.isLast());
        response.put("first", serverPage.isFirst());
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/servers/{id}")
    @Operation(summary = "Delete server")
    public ResponseEntity<ApiResponse> deleteServer(@CurrentUser UserPrincipal principal,
                                                     @PathVariable UUID id) {
        checkAdmin(principal.userId());
        serverRepository.deleteById(id);
        return ResponseEntity.ok(new ApiResponse(true, "Server deleted successfully"));
    }

    @GetMapping("/servers/{id}/channels")
    @Operation(summary = "List channels for a server")
    public ResponseEntity<List<ChannelResponse>> listServerChannels(@CurrentUser UserPrincipal principal,
                                                                     @PathVariable UUID id) {
        checkAdmin(principal.userId());
        return ResponseEntity.ok(serverService.getServerChannels(id, principal.userId()));
    }

    @GetMapping("/stats")
    @Operation(summary = "Get app statistics")
    public ResponseEntity<Map<String, Object>> getStats(@CurrentUser UserPrincipal principal) {
        checkAdmin(principal.userId());
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalServers", serverRepository.count());
        stats.put("totalMessages", messageRepository.count());
        stats.put("activeUsersToday", messageRepository.countMessagesBetween(
                java.time.Instant.now().minus(24, java.time.temporal.ChronoUnit.HOURS),
                java.time.Instant.now()));
        return ResponseEntity.ok(stats);
    }
}
