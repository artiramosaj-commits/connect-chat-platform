package com.discordclone.repository;

import com.discordclone.model.Mute;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MuteRepository extends JpaRepository<Mute, UUID> {
    Optional<Mute> findByServerIdAndUserId(UUID serverId, UUID userId);
    List<Mute> findByServerId(UUID serverId);
    boolean existsByServerIdAndUserId(UUID serverId, UUID userId);
}
