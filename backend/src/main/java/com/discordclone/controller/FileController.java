package com.discordclone.controller;

import com.discordclone.dto.response.AttachmentResponse;
import com.discordclone.model.Message;
import com.discordclone.security.CurrentUser;
import com.discordclone.security.UserPrincipal;
import com.discordclone.service.FileStorageService;
import com.discordclone.service.MessageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.MalformedURLException;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/files")
@Tag(name = "Files", description = "File upload and download endpoints")
public class FileController {

    private final FileStorageService fileStorageService;
    private final MessageService messageService;

    public FileController(FileStorageService fileStorageService, MessageService messageService) {
        this.fileStorageService = fileStorageService;
        this.messageService = messageService;
    }

    @PostMapping("/upload/{channelId}")
    @Operation(summary = "Upload files to a channel")
    public ResponseEntity<List<AttachmentResponse>> uploadFiles(
            @PathVariable UUID channelId,
            @CurrentUser UserPrincipal principal,
            @RequestParam("files") MultipartFile[] files) {
        Message tempMessage = null;
        // For direct attachment upload without message content
        List<AttachmentResponse> attachments = List.of();
        for (MultipartFile file : files) {
            if (tempMessage == null) {
                tempMessage = new Message();
            }
            attachments.add(fileStorageService.uploadFile(file, tempMessage,
                    com.discordclone.model.User.builder().id(principal.userId()).build()));
        }
        return ResponseEntity.ok(attachments);
    }

    @GetMapping("/{fileName}")
    @Operation(summary = "Download file")
    public ResponseEntity<Resource> downloadFile(@PathVariable String fileName) {
        try {
            Path filePath = fileStorageService.getFilePath(fileName);
            Resource resource = new UrlResource(filePath.toUri());

            if (resource.exists() && resource.isReadable()) {
                return ResponseEntity.ok()
                        .contentType(MediaType.APPLICATION_OCTET_STREAM)
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (MalformedURLException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
