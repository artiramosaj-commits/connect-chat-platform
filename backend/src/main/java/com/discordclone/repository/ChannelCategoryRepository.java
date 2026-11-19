package com.discordclone.repository;

import com.discordclone.model.ChannelCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ChannelCategoryRepository extends JpaRepository<ChannelCategory, UUID> {
    List<ChannelCategory> findByServerIdOrderByPosition(UUID serverId);
}
