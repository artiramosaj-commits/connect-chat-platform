package com.discordclone.service;

import com.discordclone.dto.request.EditMessageRequest;
import com.discordclone.dto.request.SendMessageRequest;
import com.discordclone.dto.response.AttachmentResponse;
import com.discordclone.dto.response.MessageResponse;
import com.discordclone.dto.response.ReactionResponse;
import com.discordclone.dto.response.page.PageResponse;
import com.discordclone.exception.BadRequestException;
import com.discordclone.exception.ForbiddenException;
import com.discordclone.exception.ResourceNotFoundException;
import com.discordclone.model.*;
import com.discordclone.model.enums.MessageType;
import com.discordclone.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class MessageService {

    private static final Logger log = LoggerFactory.getLogger(MessageService.class);

    private final MessageRepository messageRepository;
    private final ChannelRepository channelRepository;
    private final UserRepository userRepository;
    private final ReactionRepository reactionRepository;
    private final ServerMemberRepository memberRepository;

    public MessageService(MessageRepository messageRepository, ChannelRepository channelRepository,
                          UserRepository userRepository, ReactionRepository reactionRepository,
                          ServerMemberRepository memberRepository) {
        this.messageRepository = messageRepository;
        this.channelRepository = channelRepository;
        this.userRepository = userRepository;
        this.reactionRepository = reactionRepository;
        this.memberRepository = memberRepository;
    }

    public MessageResponse sendMessage(UUID channelId, UUID userId, SendMessageRequest request) {
        Channel channel = channelRepository.findById(channelId)
                .orElseThrow(() -> new ResourceNotFoundException("Channel", "id", channelId));
        User sender = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        validateChannelAccess(channel, userId);

        Message message = Message.builder()
                .content(request.getContent())
                .sender(sender)
                .channel(channel)
                .type(MessageType.TEXT)
                .mentionEveryone(request.getMentionEveryone() != null && request.getMentionEveryone())
                .build();

        if (request.getReplyToId() != null) {
            Message replyTo = messageRepository.findById(request.getReplyToId())
                    .orElseThrow(() -> new ResourceNotFoundException("Message", "id", request.getReplyToId()));
            message.setReplyTo(replyTo);
            message.setType(MessageType.REPLY);
        }

        message = messageRepository.save(message);
        log.info("Message sent: {} in channel: {}", message.getId(), channelId);
        return mapToResponse(message);
    }

    public MessageResponse editMessage(UUID messageId, UUID userId, EditMessageRequest request) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message", "id", messageId));

        if (!message.getSender().getId().equals(userId)) {
            throw new ForbiddenException("You can only edit your own messages");
        }

        message.setContent(request.getContent());
        message.setIsEdited(true);
        message = messageRepository.save(message);
        return mapToResponse(message);
    }

    @Transactional
    public void deleteMessage(UUID messageId, UUID userId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message", "id", messageId));

        if (!message.getSender().getId().equals(userId)) {
            throw new ForbiddenException("You can only delete your own messages");
        }

        message.setIsDeleted(true);
        message.setContent("");
        messageRepository.save(message);
        log.info("Message deleted: {} by user: {}", messageId, userId);
    }

    public PageResponse<MessageResponse> getMessages(UUID channelId, UUID userId, int page, int size) {
        Channel channel = channelRepository.findById(channelId)
                .orElseThrow(() -> new ResourceNotFoundException("Channel", "id", channelId));
        validateChannelAccess(channel, userId);

        Pageable pageable = PageRequest.of(page, size);
        Page<Message> messagePage = messageRepository
                .findByChannelIdAndIsDeletedFalseOrderByCreatedAtDesc(channelId, pageable);

        List<MessageResponse> messages = messagePage.getContent().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        Collections.reverse(messages);

        return PageResponse.<MessageResponse>builder()
                .content(messages)
                .page(messagePage.getNumber())
                .size(messagePage.getSize())
                .totalElements(messagePage.getTotalElements())
                .totalPages(messagePage.getTotalPages())
                .last(messagePage.isLast())
                .first(messagePage.isFirst())
                .build();
    }

    public ReactionResponse addReaction(UUID messageId, UUID userId, String emoji) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message", "id", messageId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        var existingReaction = reactionRepository.findByMessageIdAndUserIdAndEmoji(messageId, userId, emoji);
        if (existingReaction.isPresent()) {
            reactionRepository.delete(existingReaction.get());
            return null;
        }

        Reaction reaction = Reaction.builder()
                .emoji(emoji)
                .message(message)
                .user(user)
                .build();
        reaction = reactionRepository.save(reaction);

        return ReactionResponse.builder()
                .id(reaction.getId())
                .emoji(reaction.getEmoji())
                .userId(reaction.getUser().getId())
                .username(reaction.getUser().getUsername())
                .messageId(reaction.getMessage().getId())
                .build();
    }

    @Transactional
    public void removeReaction(UUID messageId, UUID userId, String emoji) {
        Reaction reaction = reactionRepository.findByMessageIdAndUserIdAndEmoji(messageId, userId, emoji)
                .orElseThrow(() -> new ResourceNotFoundException("Reaction", "messageId", messageId));
        reactionRepository.delete(reaction);
    }

    @Transactional
    public void togglePinMessage(UUID messageId, UUID userId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message", "id", messageId));
        message.setIsPinned(!message.getIsPinned());
        messageRepository.save(message);
    }

    public List<MessageResponse> getPinnedMessages(UUID channelId, UUID userId) {
        validateChannelAccess(
                channelRepository.findById(channelId)
                        .orElseThrow(() -> new ResourceNotFoundException("Channel", "id", channelId)),
                userId);

        return messageRepository.findByChannelIdAndIsPinnedTrueAndIsDeletedFalse(channelId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public PageResponse<MessageResponse> searchMessages(UUID channelId, UUID userId, String query, int page, int size) {
        validateChannelAccess(
                channelRepository.findById(channelId)
                        .orElseThrow(() -> new ResourceNotFoundException("Channel", "id", channelId)),
                userId);

        Pageable pageable = PageRequest.of(page, size);
        Page<Message> messagePage = messageRepository.searchMessages(channelId, query, pageable);

        return PageResponse.<MessageResponse>builder()
                .content(messagePage.getContent().stream().map(this::mapToResponse).collect(Collectors.toList()))
                .page(messagePage.getNumber())
                .size(messagePage.getSize())
                .totalElements(messagePage.getTotalElements())
                .totalPages(messagePage.getTotalPages())
                .last(messagePage.isLast())
                .first(messagePage.isFirst())
                .build();
    }

    public void markAsRead(UUID messageId, UUID userId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message", "id", messageId));
        message.getReadBy().add(userId);
        messageRepository.save(message);
    }

    private void validateChannelAccess(Channel channel, UUID userId) {
        if (channel.getIsPrivate()) {
            if (!memberRepository.existsByServerIdAndUserId(channel.getServer().getId(), userId)) {
                throw new ForbiddenException("You do not have access to this channel");
            }
        }
    }

    private MessageResponse mapToResponse(Message message) {
        return MessageResponse.builder()
                .id(message.getId())
                .content(message.getContent())
                .type(message.getType().name())
                .isEdited(message.getIsEdited())
                .isPinned(message.getIsPinned())
                .isDeleted(message.getIsDeleted())
                .senderId(message.getSender().getId())
                .senderUsername(message.getSender().getUsername())
                .senderDisplayName(message.getSender().getDisplayName())
                .senderAvatarUrl(message.getSender().getAvatarUrl())
                .channelId(message.getChannel().getId())
                .replyToId(message.getReplyTo() != null ? message.getReplyTo().getId() : null)
                .attachments(message.getAttachments().stream()
                        .map(a -> AttachmentResponse.builder()
                                .id(a.getId())
                                .fileName(a.getFileName())
                                .fileUrl(a.getFileUrl())
                                .thumbnailUrl(a.getThumbnailUrl())
                                .contentType(a.getContentType())
                                .fileSize(a.getFileSize())
                                .isImage(a.getIsImage())
                                .width(a.getWidth())
                                .height(a.getHeight())
                                .build())
                        .collect(Collectors.toList()))
                .reactions(message.getReactions().stream()
                        .map(r -> ReactionResponse.builder()
                                .id(r.getId())
                                .emoji(r.getEmoji())
                                .userId(r.getUser().getId())
                                .username(r.getUser().getUsername())
                                .messageId(r.getMessage().getId())
                                .build())
                        .collect(Collectors.toList()))
                .mentionedUsers(message.getMentions().stream()
                        .map(m -> m.getMentionedUser().getUsername())
                        .collect(Collectors.toSet()))
                .createdAt(message.getCreatedAt())
                .updatedAt(message.getUpdatedAt())
                .build();
    }
}
