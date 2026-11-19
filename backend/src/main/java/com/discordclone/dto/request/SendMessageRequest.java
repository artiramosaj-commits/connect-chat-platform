package com.discordclone.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import java.util.UUID;

@Data
public class SendMessageRequest {
    @NotBlank(message = "Message content is required")
    @Size(max = 4000, message = "Message must not exceed 4000 characters")
    private String content;

    private UUID replyToId;

    private Boolean mentionEveryone;
}
