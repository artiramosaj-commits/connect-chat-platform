package com.discordclone.repository;

import com.discordclone.model.Server;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ServerRepository extends JpaRepository<Server, UUID> {
    Optional<Server> findByInviteCode(String inviteCode);
    boolean existsByInviteCode(String inviteCode);

    @Query("SELECT s FROM Server s JOIN s.members m WHERE m.user.id = :userId")
    List<Server> findServersByUserId(@Param("userId") UUID userId);

    @Query("SELECT s FROM Server s WHERE LOWER(s.name) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Server> searchServers(@Param("query") String query);
}
