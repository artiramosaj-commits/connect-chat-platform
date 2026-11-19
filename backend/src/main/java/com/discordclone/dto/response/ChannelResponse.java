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
public class ChannelResponse {
    private UUID id;
    private String name;
    private String topic;
    private String type;
    private Integer position;
    private Boolean isPrivate;
    private Integer slowModeDelay;
    private Boolean isArchived;
    private UUID serverId;
    private UUID categoryId;
    private Instant createdAt;
}
