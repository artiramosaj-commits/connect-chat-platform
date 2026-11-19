package com.discordclone.repository;

import com.discordclone.model.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Repository
public interface MessageRepository extends JpaRepository<Message, UUID> {
    Page<Message> findByChannelIdAndIsDeletedFalseOrderByCreatedAtDesc(UUID channelId, Pageable pageable);

    List<Message> findByChannelIdAndCreatedAtAfterAndIsDeletedFalse(UUID channelId, Instant after);

    @Query("SELECT m FROM Message m WHERE m.channel.id = :channelId AND m.isDeleted = false AND " +
           "LOWER(m.content) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Message> searchMessages(@Param("channelId") UUID channelId, @Param("query") String query, Pageable pageable);

    @Query("SELECT m FROM Message m WHERE m.sender.id = :userId AND m.createdAt > :after AND m.isDeleted = false")
    List<Message> findRecentMessagesByUser(@Param("userId") UUID userId, @Param("after") Instant after);

    List<Message> findByChannelIdAndIsPinnedTrueAndIsDeletedFalse(UUID channelId);

    long countBySenderId(UUID senderId);

    @Query("SELECT COUNT(m) FROM Message m WHERE m.createdAt BETWEEN :start AND :end")
    long countMessagesBetween(@Param("start") Instant start, @Param("end") Instant end);
}
