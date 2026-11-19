package com.discordclone.repository;

import com.discordclone.model.DirectConversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DirectConversationRepository extends JpaRepository<DirectConversation, UUID> {
    @Query("SELECT dc FROM DirectConversation dc WHERE (dc.user1.id = :userId OR dc.user2.id = :userId)")
    List<DirectConversation> findByUserId(@Param("userId") UUID userId);

    @Query("SELECT dc FROM DirectConversation dc WHERE " +
           "(dc.user1.id = :userId1 AND dc.user2.id = :userId2) OR (dc.user1.id = :userId2 AND dc.user2.id = :userId1)")
    Optional<DirectConversation> findByUsers(@Param("userId1") UUID userId1, @Param("userId2") UUID userId2);

    @Query("SELECT CASE WHEN COUNT(dc) > 0 THEN true ELSE false END FROM DirectConversation dc WHERE " +
           "(dc.user1.id = :userId1 AND dc.user2.id = :userId2) OR (dc.user1.id = :userId2 AND dc.user2.id = :userId1)")
    boolean existsByUsers(@Param("userId1") UUID userId1, @Param("userId2") UUID userId2);
}
