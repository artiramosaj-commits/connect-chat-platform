package com.discordclone.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServerDetailResponse {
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
    private List<ChannelResponse> channels;
    private List<CategoryResponse> categories;
    private List<RoleResponse> roles;
    private List<MemberResponse> members;
    private Instant createdAt;
}
