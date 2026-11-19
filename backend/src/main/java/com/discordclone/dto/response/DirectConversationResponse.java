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
public class DirectConversationResponse {
    private UUID id;
    private UUID otherUserId;
    private String otherUsername;
    private String otherDisplayName;
    private String otherAvatarUrl;
    private String otherStatus;
    private String lastMessage;
    private Instant lastMessageAt;
    private Long unreadCount;
}
