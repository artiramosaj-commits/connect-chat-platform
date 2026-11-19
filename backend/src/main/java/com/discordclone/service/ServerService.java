package com.discordclone.service;

import com.discordclone.dto.request.CreateServerRequest;
import com.discordclone.dto.request.UpdateServerRequest;
import com.discordclone.dto.response.*;
import com.discordclone.exception.BadRequestException;
import com.discordclone.exception.ForbiddenException;
import com.discordclone.exception.ResourceNotFoundException;
import com.discordclone.model.*;
import com.discordclone.model.enums.AuditActionType;
import com.discordclone.model.enums.RoleType;
import com.discordclone.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class ServerService {

    private static final Logger log = LoggerFactory.getLogger(ServerService.class);

    private final ServerRepository serverRepository;
    private final ServerMemberRepository memberRepository;
    private final ChannelRepository channelRepository;
    private final ChannelCategoryRepository categoryRepository;
    private final RoleRepository roleRepository;
    private final BanRepository banRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public ServerService(ServerRepository serverRepository, ServerMemberRepository memberRepository,
                         ChannelRepository channelRepository, ChannelCategoryRepository categoryRepository,
                         RoleRepository roleRepository, BanRepository banRepository,
                         UserRepository userRepository, AuditLogService auditLogService) {
        this.serverRepository = serverRepository;
        this.memberRepository = memberRepository;
        this.channelRepository = channelRepository;
        this.categoryRepository = categoryRepository;
        this.roleRepository = roleRepository;
        this.banRepository = banRepository;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
    }

    public ServerResponse createServer(UUID ownerId, CreateServerRequest request) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", ownerId));

        Server server = Server.builder()
                .name(request.getName())
                .description(request.getDescription())
                .owner(owner)
                .inviteCode(generateInviteCode())
                .isPublic(request.getIsPublic() != null ? request.getIsPublic() : false)
                .build();
        server = serverRepository.save(server);

        Role everyoneRole = Role.builder()
                .name("@everyone")
                .type(RoleType.MEMBER)
                .position(0)
                .server(server)
                .build();
        roleRepository.save(everyoneRole);

        Role adminRole = Role.builder()
                .name("Admin")
                .color("#FF0000")
                .type(RoleType.ADMIN)
                .position(1)
                .server(server)
                .build();
        roleRepository.save(adminRole);

        ServerMember ownerMember = ServerMember.builder()
                .server(server)
                .user(owner)
                .role(adminRole)
                .build();
        memberRepository.save(ownerMember);

        Channel generalChannel = Channel.builder()
                .name("general")
                .type(com.discordclone.model.enums.ChannelType.TEXT)
                .server(server)
                .position(0)
                .build();
        channelRepository.save(generalChannel);

        auditLogService.log(owner, server, AuditActionType.SERVER_CREATE,
                "Server created: " + server.getName());

        log.info("Server created: {} by user: {}", server.getName(), ownerId);
        return mapToResponse(server);
    }

    public ServerDetailResponse getServer(UUID serverId, UUID userId) {
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ResourceNotFoundException("Server", "id", serverId));
        validateMember(serverId, userId);
        return mapToDetailResponse(server);
    }

    public List<ServerResponse> getUserServers(UUID userId) {
        return serverRepository.findServersByUserId(userId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ServerResponse updateServer(UUID serverId, UUID userId, UpdateServerRequest request) {
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ResourceNotFoundException("Server", "id", serverId));
        validateOwner(server, userId);

        if (request.getName() != null) server.setName(request.getName());
        if (request.getDescription() != null) server.setDescription(request.getDescription());
        if (request.getIconUrl() != null) server.setIconUrl(request.getIconUrl());
        if (request.getBannerUrl() != null) server.setBannerUrl(request.getBannerUrl());
        if (request.getIsPublic() != null) server.setIsPublic(request.getIsPublic());
        if (request.getMaxMembers() != null) server.setMaxMembers(request.getMaxMembers());

        server = serverRepository.save(server);

        auditLogService.log(server.getOwner(), server, AuditActionType.SERVER_UPDATE,
                "Server updated: " + server.getName());

        return mapToResponse(server);
    }

    @Transactional
    public void deleteServer(UUID serverId, UUID userId) {
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ResourceNotFoundException("Server", "id", serverId));
        validateOwner(server, userId);
        serverRepository.delete(server);
        log.info("Server deleted: {} by user: {}", serverId, userId);
    }

    @Transactional
    public void joinServer(String inviteCode, UUID userId) {
        Server server = serverRepository.findByInviteCode(inviteCode)
                .orElseThrow(() -> new ResourceNotFoundException("Server", "inviteCode", inviteCode));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (banRepository.existsByServerIdAndUserId(server.getId(), userId)) {
            throw new BadRequestException("You are banned from this server");
        }

        if (memberRepository.existsByServerIdAndUserId(server.getId(), userId)) {
            throw new BadRequestException("You are already a member of this server");
        }

        if (server.getMemberCount() >= server.getMaxMembers()) {
            throw new BadRequestException("Server is full");
        }

        Role memberRole = roleRepository.findByServerIdAndType(server.getId(), RoleType.MEMBER)
                .orElse(null);

        ServerMember member = ServerMember.builder()
                .server(server)
                .user(user)
                .role(memberRole)
                .build();
        memberRepository.save(member);

        server.setMemberCount(server.getMemberCount() + 1);
        serverRepository.save(server);

        auditLogService.log(user, server, AuditActionType.MEMBER_JOIN,
                "User joined: " + user.getUsername());

        log.info("User {} joined server: {}", userId, server.getName());
    }

    @Transactional
    public void leaveServer(UUID serverId, UUID userId) {
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ResourceNotFoundException("Server", "id", serverId));

        if (server.getOwner().getId().equals(userId)) {
            throw new BadRequestException("Server owner cannot leave. Transfer ownership or delete the server.");
        }

        ServerMember member = memberRepository.findByServerIdAndUserId(serverId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member", "userId", userId));

        memberRepository.delete(member);

        server.setMemberCount(server.getMemberCount() - 1);
        serverRepository.save(server);

        auditLogService.log(userRepository.findById(userId).orElseThrow(), server, AuditActionType.MEMBER_LEAVE,
                "User left: " + userId);

        log.info("User {} left server: {}", userId, server.getName());
    }

    public String generateInviteCode(UUID serverId, UUID userId) {
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ResourceNotFoundException("Server", "id", serverId));
        validateMember(serverId, userId);

        String newCode = generateInviteCode();
        server.setInviteCode(newCode);
        serverRepository.save(server);
        return newCode;
    }

    public List<MemberResponse> getServerMembers(UUID serverId, UUID userId) {
        validateMember(serverId, userId);
        return memberRepository.findByServerId(serverId)
                .stream()
                .map(this::mapToMemberResponse)
                .collect(Collectors.toList());
    }

    public List<ChannelResponse> getServerChannels(UUID serverId, UUID userId) {
        validateMember(serverId, userId);
        return channelRepository.findByServerIdOrderByPosition(serverId)
                .stream()
                .map(this::mapToChannelResponse)
                .collect(Collectors.toList());
    }

    public List<ServerResponse> searchServers(String query) {
        return serverRepository.searchServers(query)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private void validateMember(UUID serverId, UUID userId) {
        if (!memberRepository.existsByServerIdAndUserId(serverId, userId)) {
            throw new ForbiddenException("You are not a member of this server");
        }
    }

    private void validateOwner(Server server, UUID userId) {
        if (!server.getOwner().getId().equals(userId)) {
            throw new ForbiddenException("Only the server owner can perform this action");
        }
    }

    private String generateInviteCode() {
        // Production would use a more robust method
        return UUID.randomUUID().toString().replace("-", "").substring(0, 10);
    }

    private ServerResponse mapToResponse(Server server) {
        return ServerResponse.builder()
                .id(server.getId())
                .name(server.getName())
                .description(server.getDescription())
                .iconUrl(server.getIconUrl())
                .bannerUrl(server.getBannerUrl())
                .inviteCode(server.getInviteCode())
                .isPublic(server.getIsPublic())
                .maxMembers(server.getMaxMembers())
                .memberCount(server.getMemberCount())
                .ownerId(server.getOwner().getId())
                .ownerUsername(server.getOwner().getUsername())
                .createdAt(server.getCreatedAt())
                .build();
    }

    private ServerDetailResponse mapToDetailResponse(Server server) {
        return ServerDetailResponse.builder()
                .id(server.getId())
                .name(server.getName())
                .description(server.getDescription())
                .iconUrl(server.getIconUrl())
                .bannerUrl(server.getBannerUrl())
                .inviteCode(server.getInviteCode())
                .isPublic(server.getIsPublic())
                .maxMembers(server.getMaxMembers())
                .memberCount(server.getMemberCount())
                .ownerId(server.getOwner().getId())
                .ownerUsername(server.getOwner().getUsername())
                .channels(server.getChannels().stream().map(this::mapToChannelResponse).collect(Collectors.toList()))
                .categories(server.getCategories().stream().map(this::mapToCategoryResponse).collect(Collectors.toList()))
                .roles(server.getRoles().stream().map(this::mapToRoleResponse).collect(Collectors.toList()))
                .members(server.getMembers().stream().map(this::mapToMemberResponse).collect(Collectors.toList()))
                .createdAt(server.getCreatedAt())
                .build();
    }

    private MemberResponse mapToMemberResponse(ServerMember member) {
        return MemberResponse.builder()
                .id(member.getId())
                .userId(member.getUser().getId())
                .username(member.getUser().getUsername())
                .displayName(member.getUser().getDisplayName())
                .avatarUrl(member.getUser().getAvatarUrl())
                .nickname(member.getNickname())
                .status(member.getUser().getStatus().name())
                .joinedAt(member.getJoinedAt())
                .roleId(member.getRole() != null ? member.getRole().getId() : null)
                .roleName(member.getRole() != null ? member.getRole().getName() : null)
                .roleColor(member.getRole() != null ? member.getRole().getColor() : null)
                .build();
    }

    private ChannelResponse mapToChannelResponse(Channel channel) {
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

    private CategoryResponse mapToCategoryResponse(ChannelCategory category) {
        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .position(category.getPosition())
                .serverId(category.getServer().getId())
                .createdAt(category.getCreatedAt())
                .build();
    }

    private RoleResponse mapToRoleResponse(Role role) {
        return RoleResponse.builder()
                .id(role.getId())
                .name(role.getName())
                .color(role.getColor())
                .position(role.getPosition())
                .isMentionable(role.getIsMentionable())
                .isHoisted(role.getIsHoisted())
                .type(role.getType().name())
                .permissions(role.getPermissions().stream()
                        .map(p -> p.getPermission().name()).collect(Collectors.toSet()))
                .memberCount(role.getMembers() != null ? role.getMembers().size() : 0)
                .build();
    }
}
