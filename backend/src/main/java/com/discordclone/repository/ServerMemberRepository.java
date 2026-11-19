package com.discordclone.repository;

import com.discordclone.model.ServerMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ServerMemberRepository extends JpaRepository<ServerMember, UUID> {
    Optional<ServerMember> findByServerIdAndUserId(UUID serverId, UUID userId);
    List<ServerMember> findByServerId(UUID serverId);
    List<ServerMember> findByUserId(UUID userId);
    boolean existsByServerIdAndUserId(UUID serverId, UUID userId);

    @Query("SELECT COUNT(sm) FROM ServerMember sm WHERE sm.server.id = :serverId")
    long countByServerId(@Param("serverId") UUID serverId);
}
