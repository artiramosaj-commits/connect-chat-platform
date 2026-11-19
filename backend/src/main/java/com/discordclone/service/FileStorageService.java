package com.discordclone.service;

import com.discordclone.dto.response.AttachmentResponse;
import com.discordclone.exception.BadRequestException;
import com.discordclone.model.Attachment;
import com.discordclone.model.Message;
import com.discordclone.model.User;
import com.discordclone.repository.AttachmentRepository;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class FileStorageService {

    private static final Logger log = LoggerFactory.getLogger(FileStorageService.class);
    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/png", "image/gif", "image/webp",
            "application/pdf", "text/plain", "application/zip",
            "application/json", "text/csv"
    );
    private static final long MAX_FILE_SIZE = 50 * 1024 * 1024;

    private final Path uploadDir;
    private final AttachmentRepository attachmentRepository;

    public FileStorageService(@Value("${app.file.upload-dir}") String uploadDir,
                              AttachmentRepository attachmentRepository) {
        this.uploadDir = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.attachmentRepository = attachmentRepository;
    }

    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(uploadDir);
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory", e);
        }
    }

    public List<AttachmentResponse> uploadFiles(MultipartFile[] files, Message message, User uploader) {
        return Arrays.stream(files)
                .map(file -> uploadFile(file, message, uploader))
                .collect(Collectors.toList());
    }

    public AttachmentResponse uploadFile(MultipartFile file, Message message, User uploader) {
        validateFile(file);

        String originalFileName = file.getOriginalFilename();
        String fileExtension = getFileExtension(originalFileName);
        String storedFileName = UUID.randomUUID() + (fileExtension != null ? fileExtension : "");
        String fileUrl = "/api/v1/files/" + storedFileName;

        try {
            Path targetLocation = uploadDir.resolve(storedFileName);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            boolean isImage = file.getContentType() != null && file.getContentType().startsWith("image/");
            Integer width = null;
            Integer height = null;

            if (isImage) {
                try {
                    BufferedImage img = ImageIO.read(targetLocation.toFile());
                    if (img != null) {
                        width = img.getWidth();
                        height = img.getHeight();
                    }
                } catch (IOException e) {
                    log.warn("Could not read image dimensions: {}", storedFileName);
                }
            }

            Attachment attachment = Attachment.builder()
                    .fileName(originalFileName != null ? originalFileName : "unknown")
                    .fileUrl(fileUrl)
                    .contentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream")
                    .fileSize(file.getSize())
                    .isImage(isImage)
                    .width(width)
                    .height(height)
                    .message(message)
                    .uploader(uploader)
                    .build();
            attachment = attachmentRepository.save(attachment);

            log.info("File uploaded: {} ({} bytes)", storedFileName, file.getSize());

            return AttachmentResponse.builder()
                    .id(attachment.getId())
                    .fileName(attachment.getFileName())
                    .fileUrl(attachment.getFileUrl())
                    .contentType(attachment.getContentType())
                    .fileSize(attachment.getFileSize())
                    .isImage(attachment.getIsImage())
                    .width(attachment.getWidth())
                    .height(attachment.getHeight())
                    .build();

        } catch (IOException e) {
            throw new BadRequestException("Failed to store file: " + e.getMessage());
        }
    }

    public Path getFilePath(String fileName) {
        Path filePath = uploadDir.resolve(fileName).normalize();
        if (!filePath.startsWith(uploadDir)) {
            throw new BadRequestException("Invalid file path");
        }
        return filePath;
    }

    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new BadRequestException("File is empty");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new BadRequestException("File size exceeds maximum allowed size of 50MB");
        }
        if (file.getContentType() != null && !ALLOWED_TYPES.contains(file.getContentType())) {
            throw new BadRequestException("File type not allowed: " + file.getContentType());
        }
    }

    private String getFileExtension(String fileName) {
        if (fileName == null || fileName.lastIndexOf(".") == -1) {
            return null;
        }
        return fileName.substring(fileName.lastIndexOf("."));
    }
}
