package com.discordclone.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.UUID;

@Data
public class ModerationActionRequest {
    @NotNull(message = "User ID is required")
    private UUID userId;

    private String reason;

    private Integer durationMinutes;
}
