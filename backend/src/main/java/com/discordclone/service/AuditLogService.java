package com.discordclone.service;

import com.discordclone.dto.response.AuditLogResponse;
import com.discordclone.dto.response.page.PageResponse;
import com.discordclone.model.AuditLog;
import com.discordclone.model.Server;
import com.discordclone.model.User;
import com.discordclone.model.enums.AuditActionType;
import com.discordclone.repository.AuditLogRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public AuditLog log(User actor, Server server, AuditActionType action, String description) {
        AuditLog auditLog = AuditLog.builder()
                .actor(actor)
                .server(server)
                .action(action)
                .description(description)
                .build();
        return auditLogRepository.save(auditLog);
    }

    public AuditLog logWithTarget(User actor, Server server, AuditActionType action,
                                   String description, UUID targetId, String targetType, String changes) {
        AuditLog auditLog = AuditLog.builder()
                .actor(actor)
                .server(server)
                .action(action)
                .description(description)
                .targetId(targetId)
                .targetType(targetType)
                .changes(changes)
                .build();
        return auditLogRepository.save(auditLog);
    }

    public PageResponse<AuditLogResponse> getServerAuditLogs(UUID serverId, int page, int size) {
        Page<AuditLog> auditLogPage = auditLogRepository
                .findByServerIdOrderByCreatedAtDesc(serverId, PageRequest.of(page, size));

        return PageResponse.<AuditLogResponse>builder()
                .content(auditLogPage.getContent().stream().map(this::mapToResponse).collect(Collectors.toList()))
                .page(auditLogPage.getNumber())
                .size(auditLogPage.getSize())
                .totalElements(auditLogPage.getTotalElements())
                .totalPages(auditLogPage.getTotalPages())
                .last(auditLogPage.isLast())
                .first(auditLogPage.isFirst())
                .build();
    }

    private AuditLogResponse mapToResponse(AuditLog auditLog) {
        return AuditLogResponse.builder()
                .id(auditLog.getId())
                .action(auditLog.getAction().name())
                .description(auditLog.getDescription())
                .targetId(auditLog.getTargetId())
                .targetType(auditLog.getTargetType())
                .changes(auditLog.getChanges())
                .actorId(auditLog.getActor().getId())
                .actorUsername(auditLog.getActor().getUsername())
                .createdAt(auditLog.getCreatedAt())
                .build();
    }
}
