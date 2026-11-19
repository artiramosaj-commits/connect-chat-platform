package com.discordclone.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FriendResponse {
    private UUID id;
    private UUID userId;
    private String username;
    private String displayName;
    private String avatarUrl;
    private String status;
    private String friendshipStatus;
    private Instant lastSeenAt;
    private Instant createdAt;
}
