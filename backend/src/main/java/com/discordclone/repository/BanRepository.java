package com.discordclone.repository;

import com.discordclone.model.Ban;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BanRepository extends JpaRepository<Ban, UUID> {
    Optional<Ban> findByServerIdAndUserId(UUID serverId, UUID userId);
    List<Ban> findByServerId(UUID serverId);
    boolean existsByServerIdAndUserId(UUID serverId, UUID userId);
}
