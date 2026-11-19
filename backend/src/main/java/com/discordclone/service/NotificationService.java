package com.discordclone.service;

import com.discordclone.dto.response.NotificationResponse;
import com.discordclone.dto.response.page.PageResponse;
import com.discordclone.model.Notification;
import com.discordclone.model.User;
import com.discordclone.model.enums.NotificationType;
import com.discordclone.repository.NotificationRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public Notification createNotification(User recipient, User actor, NotificationType type,
                                            String title, String body, UUID referenceId, String referenceUrl) {
        Notification notification = Notification.builder()
                .recipient(recipient)
                .actor(actor)
                .type(type)
                .title(title)
                .body(body)
                .referenceId(referenceId)
                .referenceUrl(referenceUrl)
                .build();
        return notificationRepository.save(notification);
    }

    public PageResponse<NotificationResponse> getUserNotifications(UUID userId, int page, int size) {
        Page<Notification> notificationPage = notificationRepository
                .findByRecipientIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));

        return PageResponse.<NotificationResponse>builder()
                .content(notificationPage.getContent().stream().map(this::mapToResponse).collect(Collectors.toList()))
                .page(notificationPage.getNumber())
                .size(notificationPage.getSize())
                .totalElements(notificationPage.getTotalElements())
                .totalPages(notificationPage.getTotalPages())
                .last(notificationPage.isLast())
                .first(notificationPage.isFirst())
                .build();
    }

    public List<NotificationResponse> getUnreadNotifications(UUID userId) {
        return notificationRepository.findByRecipientIdAndIsReadFalseOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public long getUnreadCount(UUID userId) {
        return notificationRepository.countUnreadByUserId(userId);
    }

    @Transactional
    public void markAsRead(UUID notificationId, UUID userId) {
        notificationRepository.markAsRead(notificationId, userId);
    }

    @Transactional
    public void markAllAsRead(UUID userId) {
        notificationRepository.markAllAsRead(userId);
    }

    private NotificationResponse mapToResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .type(notification.getType().name())
                .title(notification.getTitle())
                .body(notification.getBody())
                .isRead(notification.getIsRead())
                .referenceId(notification.getReferenceId())
                .referenceUrl(notification.getReferenceUrl())
                .actorId(notification.getActor() != null ? notification.getActor().getId() : null)
                .actorUsername(notification.getActor() != null ? notification.getActor().getUsername() : null)
                .actorAvatarUrl(notification.getActor() != null ? notification.getActor().getAvatarUrl() : null)
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
