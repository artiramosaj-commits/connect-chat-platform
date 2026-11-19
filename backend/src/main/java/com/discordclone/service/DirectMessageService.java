package com.discordclone.service;

import com.discordclone.dto.response.DirectConversationResponse;
import com.discordclone.dto.response.MessageResponse;
import com.discordclone.dto.response.page.PageResponse;
import com.discordclone.exception.ResourceNotFoundException;
import com.discordclone.model.*;
import com.discordclone.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class DirectMessageService {

    private static final Logger log = LoggerFactory.getLogger(DirectMessageService.class);

    private final DirectConversationRepository conversationRepository;
    private final DirectMessageRepository directMessageRepository;
    private final UserRepository userRepository;
    private final FriendshipRepository friendshipRepository;

    public DirectMessageService(DirectConversationRepository conversationRepository,
                                DirectMessageRepository directMessageRepository,
                                UserRepository userRepository,
                                FriendshipRepository friendshipRepository) {
        this.conversationRepository = conversationRepository;
        this.directMessageRepository = directMessageRepository;
        this.userRepository = userRepository;
        this.friendshipRepository = friendshipRepository;
    }

    public DirectConversationResponse getOrCreateConversation(UUID userId1, UUID userId2) {
        User user1 = userRepository.findById(userId1)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId1));
        User user2 = userRepository.findById(userId2)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId2));

        DirectConversation conversation = conversationRepository.findByUsers(userId1, userId2)
                .orElseGet(() -> {
                    DirectConversation newConv = DirectConversation.builder()
                            .user1(user1)
                            .user2(user2)
                            .build();
                    return conversationRepository.save(newConv);
                });

        User otherUser = conversation.getUser1().getId().equals(userId1)
                ? conversation.getUser2() : conversation.getUser1();

        return mapToConversationResponse(conversation, otherUser, userId1);
    }

    public MessageResponse sendDirectMessage(UUID conversationId, UUID senderId, String content) {
        DirectConversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation", "id", conversationId));
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", senderId));

        DirectMessage message = DirectMessage.builder()
                .content(content)
                .sender(sender)
                .conversation(conversation)
                .build();
        message = directMessageRepository.save(message);

        return MessageResponse.builder()
                .id(message.getId())
                .content(message.getContent())
                .type("TEXT")
                .isEdited(message.getIsEdited())
                .isDeleted(message.getIsDeleted())
                .senderId(message.getSender().getId())
                .senderUsername(message.getSender().getUsername())
                .senderDisplayName(message.getSender().getDisplayName())
                .senderAvatarUrl(message.getSender().getAvatarUrl())
                .createdAt(message.getCreatedAt())
                .updatedAt(message.getUpdatedAt())
                .build();
    }

    public PageResponse<MessageResponse> getDirectMessages(UUID conversationId, UUID userId, int page, int size) {
        DirectConversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation", "id", conversationId));

        if (!conversation.getUser1().getId().equals(userId) && !conversation.getUser2().getId().equals(userId)) {
            throw new ResourceNotFoundException("Conversation", "userId", userId);
        }

        Page<DirectMessage> messagePage = directMessageRepository
                .findByConversationIdAndIsDeletedFalseOrderByCreatedAtDesc(conversationId, PageRequest.of(page, size));

        List<MessageResponse> messages = messagePage.getContent().stream()
                .map(m -> MessageResponse.builder()
                        .id(m.getId())
                        .content(m.getContent())
                        .type("TEXT")
                        .isEdited(m.getIsEdited())
                        .isDeleted(m.getIsDeleted())
                        .senderId(m.getSender().getId())
                        .senderUsername(m.getSender().getUsername())
                        .senderDisplayName(m.getSender().getDisplayName())
                        .senderAvatarUrl(m.getSender().getAvatarUrl())
                        .createdAt(m.getCreatedAt())
                        .updatedAt(m.getUpdatedAt())
                        .build())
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

    public List<DirectConversationResponse> getUserConversations(UUID userId) {
        return conversationRepository.findByUserId(userId)
                .stream()
                .map(conv -> {
                    User otherUser = conv.getUser1().getId().equals(userId)
                            ? conv.getUser2() : conv.getUser1();

                    var lastMessage = directMessageRepository
                            .findTopByConversationIdAndIsDeletedFalseOrderByCreatedAtDesc(conv.getId());

                    long unreadCount = directMessageRepository
                            .countByConversationIdAndIsReadFalseAndSenderIdNot(conv.getId(), userId);

                    return DirectConversationResponse.builder()
                            .id(conv.getId())
                            .otherUserId(otherUser.getId())
                            .otherUsername(otherUser.getUsername())
                            .otherDisplayName(otherUser.getDisplayName())
                            .otherAvatarUrl(otherUser.getAvatarUrl())
                            .otherStatus(otherUser.getStatus().name())
                            .lastMessage(lastMessage.map(DirectMessage::getContent).orElse(null))
                            .lastMessageAt(lastMessage.map(DirectMessage::getCreatedAt).orElse(null))
                            .unreadCount(unreadCount)
                            .build();
                })
                .sorted(Comparator.comparing(DirectConversationResponse::getLastMessageAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());
    }

    @Transactional
    public void markConversationAsRead(UUID conversationId, UUID userId) {
        directMessageRepository.markAsReadByConversationAndUser(conversationId, userId);
    }

    private DirectConversationResponse mapToConversationResponse(DirectConversation conversation, User otherUser, UUID currentUserId) {
        var lastMessage = directMessageRepository
                .findTopByConversationIdAndIsDeletedFalseOrderByCreatedAtDesc(conversation.getId());

        long unreadCount = directMessageRepository
                .countByConversationIdAndIsReadFalseAndSenderIdNot(conversation.getId(), currentUserId);

        return DirectConversationResponse.builder()
                .id(conversation.getId())
                .otherUserId(otherUser.getId())
                .otherUsername(otherUser.getUsername())
                .otherDisplayName(otherUser.getDisplayName())
                .otherAvatarUrl(otherUser.getAvatarUrl())
                .otherStatus(otherUser.getStatus().name())
                .lastMessage(lastMessage.map(DirectMessage::getContent).orElse(null))
                .lastMessageAt(lastMessage.map(DirectMessage::getCreatedAt).orElse(null))
                .unreadCount(unreadCount)
                .build();
    }
}
