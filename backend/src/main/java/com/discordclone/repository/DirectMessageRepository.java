package com.discordclone.repository;

import com.discordclone.model.DirectMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface DirectMessageRepository extends JpaRepository<DirectMessage, UUID> {
    Page<DirectMessage> findByConversationIdAndIsDeletedFalseOrderByCreatedAtDesc(UUID conversationId, Pageable pageable);

    Optional<DirectMessage> findTopByConversationIdAndIsDeletedFalseOrderByCreatedAtDesc(UUID conversationId);

    @Query("SELECT COUNT(dm) FROM DirectMessage dm WHERE dm.conversation.id = :conversationId AND dm.isRead = false AND dm.sender.id <> :userId")
    long countByConversationIdAndIsReadFalseAndSenderIdNot(@Param("conversationId") UUID conversationId, @Param("userId") UUID userId);

    @Modifying
    @Query("UPDATE DirectMessage dm SET dm.isRead = true WHERE dm.conversation.id = :conversationId AND dm.sender.id <> :userId")
    void markAsReadByConversationAndUser(@Param("conversationId") UUID conversationId, @Param("userId") UUID userId);
}
