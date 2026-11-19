package com.discordclone.service;

import com.discordclone.dto.response.MemberResponse;
import com.discordclone.exception.BadRequestException;
import com.discordclone.exception.ForbiddenException;
import com.discordclone.exception.ResourceNotFoundException;
import com.discordclone.model.*;
import com.discordclone.model.enums.AuditActionType;
import com.discordclone.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@Transactional
public class ModerationService {

    private static final Logger log = LoggerFactory.getLogger(ModerationService.class);

    private final ServerRepository serverRepository;
    private final ServerMemberRepository memberRepository;
    private final BanRepository banRepository;
    private final MuteRepository muteRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public ModerationService(ServerRepository serverRepository, ServerMemberRepository memberRepository,
                             BanRepository banRepository, MuteRepository muteRepository,
                             UserRepository userRepository, AuditLogService auditLogService) {
        this.serverRepository = serverRepository;
        this.memberRepository = memberRepository;
        this.banRepository = banRepository;
        this.muteRepository = muteRepository;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public void kickMember(UUID serverId, UUID actorId, UUID targetUserId, String reason) {
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ResourceNotFoundException("Server", "id", serverId));
        validateModerator(serverId, actorId);

        if (server.getOwner().getId().equals(targetUserId)) {
            throw new BadRequestException("Cannot kick the server owner");
        }

        ServerMember member = memberRepository.findByServerIdAndUserId(serverId, targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Member", "userId", targetUserId));

        memberRepository.delete(member);

        server.setMemberCount(server.getMemberCount() - 1);
        serverRepository.save(server);

        auditLogService.logWithTarget(
                userRepository.findById(actorId).orElseThrow(),
                server,
                AuditActionType.MEMBER_KICK,
                reason != null ? reason : "Kicked by moderator",
                targetUserId,
                "USER",
                null
        );

        log.info("User {} kicked from server {} by {}", targetUserId, serverId, actorId);
    }

    @Transactional
    public void banMember(UUID serverId, UUID actorId, UUID targetUserId, String reason, Integer durationMinutes) {
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ResourceNotFoundException("Server", "id", serverId));
        validateModerator(serverId, actorId);

        if (server.getOwner().getId().equals(targetUserId)) {
            throw new BadRequestException("Cannot ban the server owner");
        }

        if (banRepository.existsByServerIdAndUserId(serverId, targetUserId)) {
            throw new BadRequestException("User is already banned");
        }

        User targetUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", targetUserId));

        Ban ban = Ban.builder()
                .server(server)
                .user(targetUser)
                .bannedBy(userRepository.findById(actorId).orElseThrow())
                .reason(reason)
                .expiresAt(durationMinutes != null ? Instant.now().plusSeconds(durationMinutes * 60L) : null)
                .build();
        banRepository.save(ban);

        memberRepository.findByServerIdAndUserId(serverId, targetUserId)
                .ifPresent(member -> {
                    memberRepository.delete(member);
                    server.setMemberCount(server.getMemberCount() - 1);
                    serverRepository.save(server);
                });

        auditLogService.logWithTarget(
                userRepository.findById(actorId).orElseThrow(),
                server,
                AuditActionType.MEMBER_BAN,
                reason != null ? reason : "Banned by moderator",
                targetUserId,
                "USER",
                null
        );

        log.info("User {} banned from server {} by {}", targetUserId, serverId, actorId);
    }

    @Transactional
    public void unbanMember(UUID serverId, UUID actorId, UUID targetUserId) {
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ResourceNotFoundException("Server", "id", serverId));
        validateModerator(serverId, actorId);

        Ban ban = banRepository.findByServerIdAndUserId(serverId, targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Ban", "userId", targetUserId));

        banRepository.delete(ban);

        auditLogService.logWithTarget(
                userRepository.findById(actorId).orElseThrow(),
                server,
                AuditActionType.MEMBER_UNBAN,
                "Unbanned by moderator",
                targetUserId,
                "USER",
                null
        );

        log.info("User {} unbanned from server {} by {}", targetUserId, serverId, actorId);
    }

    @Transactional
    public void muteMember(UUID serverId, UUID actorId, UUID targetUserId, String reason, int durationMinutes) {
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ResourceNotFoundException("Server", "id", serverId));
        validateModerator(serverId, actorId);

        User targetUser = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", targetUserId));

        Mute mute = Mute.builder()
                .server(server)
                .user(targetUser)
                .mutedBy(userRepository.findById(actorId).orElseThrow())
                .reason(reason)
                .expiresAt(Instant.now().plusSeconds(durationMinutes * 60L))
                .build();
        muteRepository.save(mute);

        var member = memberRepository.findByServerIdAndUserId(serverId, targetUserId);
        member.ifPresent(m -> {
            m.setIsMuted(true);
            memberRepository.save(m);
        });

        auditLogService.logWithTarget(
                userRepository.findById(actorId).orElseThrow(),
                server,
                AuditActionType.MEMBER_MUTE,
                reason != null ? reason : "Muted by moderator",
                targetUserId,
                "USER",
                "Duration: " + durationMinutes + " minutes"
        );

        log.info("User {} muted in server {} by {} for {} minutes", targetUserId, serverId, actorId, durationMinutes);
    }

    @Transactional
    public void unmuteMember(UUID serverId, UUID actorId, UUID targetUserId) {
        Server server = serverRepository.findById(serverId)
                .orElseThrow(() -> new ResourceNotFoundException("Server", "id", serverId));
        validateModerator(serverId, actorId);

        muteRepository.findByServerIdAndUserId(serverId, targetUserId)
                .ifPresent(muteRepository::delete);

        var member = memberRepository.findByServerIdAndUserId(serverId, targetUserId);
        member.ifPresent(m -> {
            m.setIsMuted(false);
            memberRepository.save(m);
        });

        auditLogService.logWithTarget(
                userRepository.findById(actorId).orElseThrow(),
                server,
                AuditActionType.MEMBER_UNMUTE,
                "Unmuted by moderator",
                targetUserId,
                "USER",
                null
        );
    }

    private void validateModerator(UUID serverId, UUID userId) {
        ServerMember member = memberRepository.findByServerIdAndUserId(serverId, userId)
                .orElseThrow(() -> new ForbiddenException("You are not a member of this server"));

        if (member.getRole() == null || member.getRole().getType().ordinal() > com.discordclone.model.enums.RoleType.MODERATOR.ordinal()) {
            Server server = serverRepository.findById(serverId).orElseThrow();
            if (!server.getOwner().getId().equals(userId)) {
                throw new ForbiddenException("You do not have permission to moderate");
            }
        }
    }
}
