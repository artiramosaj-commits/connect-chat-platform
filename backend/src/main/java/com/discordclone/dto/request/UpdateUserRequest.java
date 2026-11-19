package com.discordclone.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateUserRequest {
    @Size(min = 3, max = 50, message = "Username must be between 3 and 50 characters")
    private String username;

    @Size(max = 50, message = "Display name must not exceed 50 characters")
    private String displayName;

    @Size(max = 200, message = "Bio must not exceed 200 characters")
    private String bio;

    private String avatarUrl;
}
