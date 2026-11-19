package com.discordclone.dto.request;

import com.discordclone.model.enums.ChannelType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import java.util.UUID;

@Data
public class CreateChannelRequest {
    @NotBlank(message = "Channel name is required")
    @Size(min = 2, max = 100, message = "Channel name must be between 2 and 100 characters")
    private String name;

    private String topic;

    @NotNull(message = "Channel type is required")
    private ChannelType type;

    private UUID categoryId;

    private Boolean isPrivate;
}
