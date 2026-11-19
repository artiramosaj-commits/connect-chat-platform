package com.discordclone.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttachmentResponse {
    private UUID id;
    private String fileName;
    private String fileUrl;
    private String thumbnailUrl;
    private String contentType;
    private Long fileSize;
    private Boolean isImage;
    private Integer width;
    private Integer height;
}
