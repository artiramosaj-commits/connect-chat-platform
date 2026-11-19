package com.discordclone.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FriendRequestAction {
    @NotBlank(message = "Username or email is required")
    private String usernameOrEmail;
}
