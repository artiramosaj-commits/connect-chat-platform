package com.discordclone.repository;

import com.discordclone.model.Role;
import com.discordclone.model.enums.RoleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RoleRepository extends JpaRepository<Role, UUID> {
    List<Role> findByServerIdOrderByPosition(UUID serverId);
    Optional<Role> findByServerIdAndType(UUID serverId, RoleType type);
    long countByServerId(UUID serverId);
}
