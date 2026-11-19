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
public class ServerResponse {
    private UUID id;
    private String name;
    private String description;
    private String iconUrl;
    private String bannerUrl;
    private String inviteCode;
    private Boolean isPublic;
    private Integer maxMembers;
    private Integer memberCount;
    private UUID ownerId;
    private String ownerUsername;
    private Instant createdAt;
}
