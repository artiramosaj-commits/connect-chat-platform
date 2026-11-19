package com.discordclone.dto.request;

import com.discordclone.model.enums.PermissionType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import java.util.Set;

@Data
public class CreateRoleRequest {
    @NotBlank(message = "Role name is required")
    @Size(min = 1, max = 100, message = "Role name must be between 1 and 100 characters")
    private String name;

    private String color;
    private Boolean isMentionable;
    private Boolean isHoisted;
    private Set<PermissionType> permissions;
}
