package com.discordclone.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateServerRequest {
    @Size(min = 2, max = 100, message = "Server name must be between 2 and 100 characters")
    private String name;

    @Size(max = 500, message = "Description must not exceed 500 characters")
    private String description;

    private String iconUrl;
    private String bannerUrl;
    private Boolean isPublic;
    private Integer maxMembers;
}
