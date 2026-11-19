package com.discordclone.service;

import com.discordclone.repository.*;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final ServerRepository serverRepository;
    private final MessageRepository messageRepository;
    private final ChannelRepository channelRepository;
    private final ServerMemberRepository memberRepository;
    private final FriendshipRepository friendshipRepository;

    public DashboardService(UserRepository userRepository, ServerRepository serverRepository,
                            MessageRepository messageRepository, ChannelRepository channelRepository,
                            ServerMemberRepository memberRepository, FriendshipRepository friendshipRepository) {
        this.userRepository = userRepository;
        this.serverRepository = serverRepository;
        this.messageRepository = messageRepository;
        this.channelRepository = channelRepository;
        this.memberRepository = memberRepository;
        this.friendshipRepository = friendshipRepository;
    }

    public Map<String, Object> getUserDashboard(UUID userId) {
        Instant now = Instant.now();
        Instant todayStart = now.truncatedTo(ChronoUnit.DAYS);
        Instant weekAgo = now.minus(7, ChronoUnit.DAYS);

        long totalMessages = messageRepository.countBySenderId(userId);
        long messagesToday = messageRepository.countMessagesBetween(todayStart, now);
        long messagesThisWeek = messageRepository.countMessagesBetween(weekAgo, now);
        long serversJoined = serverRepository.findServersByUserId(userId).size();
        long friendsCount = friendshipRepository.findByUserIdAndStatus(userId, com.discordclone.model.enums.FriendshipStatus.ACCEPTED).size();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalMessages", totalMessages);
        stats.put("messagesToday", messagesToday);
        stats.put("messagesThisWeek", messagesThisWeek);
        stats.put("serversJoined", serversJoined);
        stats.put("friendsCount", friendsCount);

        return stats;
    }

    public Map<String, Object> getServerDashboard(UUID serverId) {
        long totalMembers = memberRepository.countByServerId(serverId);
        long totalChannels = channelRepository.countByServerId(serverId);
        long totalRoles = com.discordclone.repository.RoleRepository.class.cast(
                new Object()).countByServerId(serverId); // simplified

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalMembers", totalMembers);
        stats.put("totalChannels", totalChannels);

        return stats;
    }

    public Map<String, Object> getAdminDashboard() {
        long totalUsers = userRepository.count();
        long totalServers = serverRepository.count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalServers", totalServers);

        return stats;
    }
}
