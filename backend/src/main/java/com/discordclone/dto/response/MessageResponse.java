package com.discordclone.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageResponse {
    private UUID id;
    private String content;
    private String type;
    private Boolean isEdited;
    private Boolean isPinned;
    private Boolean isDeleted;
    private UUID senderId;
    private String senderUsername;
    private String senderDisplayName;
    private String senderAvatarUrl;
    private UUID channelId;
    private UUID replyToId;
    private List<AttachmentResponse> attachments;
    private List<ReactionResponse> reactions;
    private Set<String> mentionedUsers;
    private Instant createdAt;
    private Instant updatedAt;
}
