package com.discordclone.controller;

import com.discordclone.dto.request.FriendRequestAction;
import com.discordclone.dto.response.ApiResponse;
import com.discordclone.dto.response.FriendResponse;
import com.discordclone.security.CurrentUser;
import com.discordclone.security.UserPrincipal;
import com.discordclone.service.FriendshipService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/friends")
@Tag(name = "Friends", description = "Friendship management endpoints")
public class FriendController {

    private final FriendshipService friendshipService;

    public FriendController(FriendshipService friendshipService) {
        this.friendshipService = friendshipService;
    }

    @PostMapping("/requests")
    @Operation(summary = "Send friend request")
    public ResponseEntity<FriendResponse> sendRequest(@CurrentUser UserPrincipal principal,
                                                       @Valid @RequestBody FriendRequestAction request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(friendshipService.sendFriendRequest(principal.userId(), request.getUsernameOrEmail()));
    }

    @PostMapping("/requests/{requestId}/accept")
    @Operation(summary = "Accept friend request")
    public ResponseEntity<FriendResponse> acceptRequest(@PathVariable UUID requestId,
                                                         @CurrentUser UserPrincipal principal) {
        return ResponseEntity.ok(friendshipService.acceptFriendRequest(requestId, principal.userId()));
    }

    @PostMapping("/requests/{requestId}/reject")
    @Operation(summary = "Reject friend request")
    public ResponseEntity<ApiResponse> rejectRequest(@PathVariable UUID requestId,
                                                      @CurrentUser UserPrincipal principal) {
        friendshipService.rejectFriendRequest(requestId, principal.userId());
        return ResponseEntity.ok(new ApiResponse(true, "Friend request rejected"));
    }

    @DeleteMapping("/{friendshipId}")
    @Operation(summary = "Remove friend")
    public ResponseEntity<ApiResponse> removeFriend(@PathVariable UUID friendshipId,
                                                     @CurrentUser UserPrincipal principal) {
        friendshipService.removeFriend(friendshipId, principal.userId());
        return ResponseEntity.ok(new ApiResponse(true, "Friend removed"));
    }

    @PostMapping("/block/{userId}")
    @Operation(summary = "Block user")
    public ResponseEntity<ApiResponse> blockUser(@PathVariable UUID userId,
                                                  @CurrentUser UserPrincipal principal) {
        friendshipService.blockUser(principal.userId(), userId);
        return ResponseEntity.ok(new ApiResponse(true, "User blocked"));
    }

    @PostMapping("/unblock/{userId}")
    @Operation(summary = "Unblock user")
    public ResponseEntity<ApiResponse> unblockUser(@PathVariable UUID userId,
                                                    @CurrentUser UserPrincipal principal) {
        friendshipService.unblockUser(principal.userId(), userId);
        return ResponseEntity.ok(new ApiResponse(true, "User unblocked"));
    }

    @GetMapping
    @Operation(summary = "Get friends list")
    public ResponseEntity<List<FriendResponse>> getFriends(@CurrentUser UserPrincipal principal) {
        return ResponseEntity.ok(friendshipService.getFriends(principal.userId()));
    }

    @GetMapping("/requests")
    @Operation(summary = "Get pending friend requests")
    public ResponseEntity<List<FriendResponse>> getPendingRequests(@CurrentUser UserPrincipal principal) {
        return ResponseEntity.ok(friendshipService.getPendingRequests(principal.userId()));
    }
}
