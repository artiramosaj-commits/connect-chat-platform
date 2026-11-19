package com.discordclone.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Set;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoleResponse {
    private UUID id;
    private String name;
    private String color;
    private Integer position;
    private Boolean isMentionable;
    private Boolean isHoisted;
    private String type;
    private Set<String> permissions;
    private Integer memberCount;
}
