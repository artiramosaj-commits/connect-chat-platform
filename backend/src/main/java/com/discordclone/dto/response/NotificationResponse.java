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
public class NotificationResponse {
    private UUID id;
    private String type;
    private String title;
    private String body;
    private Boolean isRead;
    private UUID referenceId;
    private String referenceUrl;
    private UUID actorId;
    private String actorUsername;
    private String actorAvatarUrl;
    private Instant createdAt;
}
