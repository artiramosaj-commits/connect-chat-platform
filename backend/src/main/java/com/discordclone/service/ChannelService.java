package com.discordclone.service;

import com.discordclone.dto.request.CreateChannelRequest;
import com.discordclone.dto.response.ChannelResponse;
import com.discordclone.exception.BadRequestException;
import com.discordclone.exception.ForbiddenException;
import com.discordclone.exception.ResourceNotFoundException;
import com.discordclone.model.*;
import com.discordclone.model.enums.AuditActionType;
import com.discordclone.model.enums.ChannelType;
import com.discordclone.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Transactional
public class ChannelService {

    private static final Logger log = LoggerFactory.getLogger(ChannelService.class);

    private final ChannelRepository channelRepository;
    private final ChannelCategoryRepository categoryRepository;
    private final ServerRepository serverRepository;
    private final ServerMemberRepository memberRepository;
    private final AuditLogService auditLogService;

    public ChannelService(ChannelRepository channelRepository, ChannelCategoryRepository categoryRepository,
                          ServerRepository serverRepository, ServerMemberRepository memberRepository,
                          AuditLogService auditLogService) {
        this.channelRepository = channelRepository;
        this.categoryRepository = categoryRepository;
        this.serverRepository = serverRepository;
        this.memberRepository = memberRepository;
        this.auditLogService = auditLogService;
    }

    public ChannelResponse createChannel(UUID serverId, UUID userId, CreateChannelRequest request) {
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ResourceNotFoundException("Server", "id", serverId));
        validateAdmin(serverId, userId);

        ChannelCategory category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));
        }

        Channel channel = Channel.builder()
                .name(request.getName())
                .topic(request.getTopic())
                .type(request.getType())
                .server(server)
                .category(category)
                .isPrivate(request.getIsPrivate() != null ? request.getIsPrivate() : false)
                .position(getNextPosition(serverId, request.getCategoryId()))
                .build();

        channel = channelRepository.save(channel);

        auditLogService.log(
                memberRepository.findByServerIdAndUserId(serverId, userId).orElseThrow().getUser(),
                server, AuditActionType.CHANNEL_CREATE,
                "Channel created: " + channel.getName());

        log.info("Channel created: {} in server: {}", channel.getName(), serverId);
        return mapToResponse(channel);
    }

    public ChannelResponse updateChannel(UUID channelId, UUID userId, String name, String topic) {
        Channel channel = channelRepository.findById(channelId)
                .orElseThrow(() -> new ResourceNotFoundException("Channel", "id", channelId));
        validateAdmin(channel.getServer().getId(), userId);

        if (name != null) channel.setName(name);
        if (topic != null) channel.setTopic(topic);
        channel = channelRepository.save(channel);

        auditLogService.log(
                memberRepository.findByServerIdAndUserId(channel.getServer().getId(), userId).orElseThrow().getUser(),
                channel.getServer(), AuditActionType.CHANNEL_UPDATE,
                "Channel updated: " + channel.getName());

        return mapToResponse(channel);
    }

    @Transactional
    public void deleteChannel(UUID channelId, UUID userId) {
        Channel channel = channelRepository.findById(channelId)
                .orElseThrow(() -> new ResourceNotFoundException("Channel", "id", channelId));
        validateAdmin(channel.getServer().getId(), userId);

        channelRepository.delete(channel);

        auditLogService.log(
                memberRepository.findByServerIdAndUserId(channel.getServer().getId(), userId).orElseThrow().getUser(),
                channel.getServer(), AuditActionType.CHANNEL_DELETE,
                "Channel deleted: " + channel.getName());

        log.info("Channel deleted: {} in server: {}", channel.getName(), channel.getServer().getId());
    }

    public Channel getChannelEntity(UUID channelId) {
        return channelRepository.findById(channelId)
                .orElseThrow(() -> new ResourceNotFoundException("Channel", "id", channelId));
    }

    private void validateAdmin(UUID serverId, UUID userId) {
        if (!memberRepository.existsByServerIdAndUserId(serverId, userId)) {
            throw new ForbiddenException("You are not a member of this server");
        }
    }

    private int getNextPosition(UUID serverId, UUID categoryId) {
        var channels = categoryId != null
                ? channelRepository.findByServerIdAndCategoryIdOrderByPosition(serverId, categoryId)
                : channelRepository.findByServerIdOrderByPosition(serverId);
        return channels.stream().mapToInt(Channel::getPosition).max().orElse(-1) + 1;
    }

    public ChannelResponse mapToResponse(Channel channel) {
        return ChannelResponse.builder()
                .id(channel.getId())
                .name(channel.getName())
                .topic(channel.getTopic())
                .type(channel.getType().name())
                .position(channel.getPosition())
                .isPrivate(channel.getIsPrivate())
                .slowModeDelay(channel.getSlowModeDelay())
                .isArchived(channel.getIsArchived())
                .serverId(channel.getServer().getId())
                .categoryId(channel.getCategory() != null ? channel.getCategory().getId() : null)
                .createdAt(channel.getCreatedAt())
                .build();
    }
}
