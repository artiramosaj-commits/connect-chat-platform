package com.discordclone.service;

import com.discordclone.dto.response.FriendResponse;
import com.discordclone.exception.BadRequestException;
import com.discordclone.exception.ResourceNotFoundException;
import com.discordclone.model.Friendship;
import com.discordclone.model.User;
import com.discordclone.model.enums.FriendshipStatus;
import com.discordclone.model.enums.NotificationType;
import com.discordclone.repository.FriendshipRepository;
import com.discordclone.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class FriendshipService {

    private static final Logger log = LoggerFactory.getLogger(FriendshipService.class);

    private final FriendshipRepository friendshipRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public FriendshipService(FriendshipRepository friendshipRepository, UserRepository userRepository,
                             NotificationService notificationService) {
        this.friendshipRepository = friendshipRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public FriendResponse sendFriendRequest(UUID senderId, String usernameOrEmail) {
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", senderId));
        User receiver = userRepository.findByEmail(usernameOrEmail)
                .orElseGet(() -> userRepository.findByUsername(usernameOrEmail)
                        .orElseThrow(() -> new ResourceNotFoundException("User", "username/email", usernameOrEmail)));

        if (sender.getId().equals(receiver.getId())) {
            throw new BadRequestException("You cannot send a friend request to yourself");
        }

        var existingRequest = friendshipRepository.findBySenderAndReceiver(sender, receiver);
        if (existingRequest.isPresent()) {
            throw new BadRequestException("Friend request already exists");
        }

        var reverseRequest = friendshipRepository.findBySenderAndReceiver(receiver, sender);
        if (reverseRequest.isPresent() && reverseRequest.get().getStatus() == FriendshipStatus.ACCEPTED) {
            throw new BadRequestException("You are already friends");
        }

        Friendship friendship = Friendship.builder()
                .sender(sender)
                .receiver(receiver)
                .status(FriendshipStatus.PENDING)
                .build();
        friendship = friendshipRepository.save(friendship);

        notificationService.createNotification(
                receiver,
                sender,
                NotificationType.FRIEND_REQUEST,
                "Friend Request",
                sender.getUsername() + " sent you a friend request",
                null,
                null
        );

        log.info("Friend request sent: {} -> {}", senderId, receiver.getId());
        return mapToFriendResponse(friendship, receiver);
    }

    @Transactional
    public FriendResponse acceptFriendRequest(UUID requestId, UUID userId) {
        Friendship friendship = friendshipRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("FriendRequest", "id", requestId));

        if (!friendship.getReceiver().getId().equals(userId)) {
            throw new BadRequestException("This request was not sent to you");
        }

        if (friendship.getStatus() != FriendshipStatus.PENDING) {
            throw new BadRequestException("This request is no longer pending");
        }

        friendship.setStatus(FriendshipStatus.ACCEPTED);
        friendship = friendshipRepository.save(friendship);

        notificationService.createNotification(
                friendship.getSender(),
                friendship.getReceiver(),
                NotificationType.FRIEND_ACCEPT,
                "Friend Request Accepted",
                friendship.getReceiver().getUsername() + " accepted your friend request",
                null,
                null
        );

        log.info("Friend request accepted: {}", requestId);
        return mapToFriendResponse(friendship, friendship.getSender());
    }

    @Transactional
    public void rejectFriendRequest(UUID requestId, UUID userId) {
        Friendship friendship = friendshipRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("FriendRequest", "id", requestId));

        if (!friendship.getReceiver().getId().equals(userId)) {
            throw new BadRequestException("This request was not sent to you");
        }

        friendshipRepository.delete(friendship);
        log.info("Friend request rejected: {}", requestId);
    }

    @Transactional
    public void removeFriend(UUID friendshipId, UUID userId) {
        Friendship friendship = friendshipRepository.findById(friendshipId)
                .orElseThrow(() -> new ResourceNotFoundException("Friendship", "id", friendshipId));

        if (!friendship.getSender().getId().equals(userId) && !friendship.getReceiver().getId().equals(userId)) {
            throw new BadRequestException("This friendship does not involve you");
        }

        friendshipRepository.delete(friendship);
        log.info("Friend removed: {}", friendshipId);
    }

    @Transactional
    public void blockUser(UUID userId, UUID blockedUserId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        User blockedUser = userRepository.findById(blockedUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", blockedUserId));

        Friendship friendship = friendshipRepository.findBySenderAndReceiver(user, blockedUser)
                .orElseGet(() -> friendshipRepository.findBySenderAndReceiver(blockedUser, user)
                        .orElse(null));

        if (friendship != null) {
            friendship.setStatus(FriendshipStatus.BLOCKED);
            friendshipRepository.save(friendship);
        } else {
            friendship = Friendship.builder()
                    .sender(user)
                    .receiver(blockedUser)
                    .status(FriendshipStatus.BLOCKED)
                    .build();
            friendshipRepository.save(friendship);
        }
        log.info("User blocked: {} blocked {}", userId, blockedUserId);
    }

    @Transactional
    public void unblockUser(UUID userId, UUID blockedUserId) {
        var friendship = friendshipRepository.findBySenderIdAndReceiverId(userId, blockedUserId);
        if (friendship.isPresent() && friendship.get().getStatus() == FriendshipStatus.BLOCKED) {
            friendshipRepository.delete(friendship.get());
        }
    }

    public List<FriendResponse> getFriends(UUID userId) {
        List<FriendResponse> friends = new ArrayList<>();
        var accepted = friendshipRepository.findByUserIdAndStatus(userId, FriendshipStatus.ACCEPTED);
        for (Friendship f : accepted) {
            User friend = f.getSender().getId().equals(userId) ? f.getReceiver() : f.getSender();
            friends.add(FriendResponse.builder()
                    .id(f.getId())
                    .userId(friend.getId())
                    .username(friend.getUsername())
                    .displayName(friend.getDisplayName())
                    .avatarUrl(friend.getAvatarUrl())
                    .status(friend.getStatus().name())
                    .friendshipStatus("ACCEPTED")
                    .lastSeenAt(friend.getLastSeenAt())
                    .createdAt(f.getCreatedAt())
                    .build());
        }
        return friends;
    }

    public List<FriendResponse> getPendingRequests(UUID userId) {
        return friendshipRepository.findPendingRequests(userId)
                .stream()
                .map(f -> mapToFriendResponse(f, f.getSender()))
                .toList();
    }

    private FriendResponse mapToFriendResponse(Friendship friendship, User friend) {
        return FriendResponse.builder()
                .id(friendship.getId())
                .userId(friend.getId())
                .username(friend.getUsername())
                .displayName(friend.getDisplayName())
                .avatarUrl(friend.getAvatarUrl())
                .status(friend.getStatus().name())
                .friendshipStatus(friendship.getStatus().name())
                .lastSeenAt(friend.getLastSeenAt())
                .createdAt(friendship.getCreatedAt())
                .build();
    }
}
