package com.discordclone.repository;

import com.discordclone.model.Channel;
import com.discordclone.model.enums.ChannelType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ChannelRepository extends JpaRepository<Channel, UUID> {
    List<Channel> findByServerIdOrderByPosition(UUID serverId);
    List<Channel> findByServerIdAndCategoryIdOrderByPosition(UUID serverId, UUID categoryId);
    List<Channel> findByServerIdAndTypeOrderByPosition(UUID serverId, ChannelType type);

    @Query("SELECT c FROM Channel c JOIN c.server s JOIN s.members m WHERE m.user.id = :userId AND c.type = 'TEXT'")
    List<Channel> findAccessibleChannels(@Param("userId") UUID userId);

    long countByServerId(UUID serverId);
}
