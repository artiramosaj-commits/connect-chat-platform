package com.discordclone.controller;

import com.discordclone.security.CurrentUser;
import com.discordclone.security.UserPrincipal;
import com.discordclone.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/dashboard")
@Tag(name = "Dashboard", description = "Dashboard and statistics endpoints")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/user")
    @Operation(summary = "Get user statistics")
    public ResponseEntity<Map<String, Object>> getUserDashboard(@CurrentUser UserPrincipal principal) {
        return ResponseEntity.ok(dashboardService.getUserDashboard(principal.userId()));
    }

    @GetMapping("/servers/{serverId}")
    @Operation(summary = "Get server statistics")
    public ResponseEntity<Map<String, Object>> getServerDashboard(@PathVariable UUID serverId) {
        return ResponseEntity.ok(dashboardService.getServerDashboard(serverId));
    }

    @GetMapping("/admin")
    @Operation(summary = "Get admin dashboard statistics")
    public ResponseEntity<Map<String, Object>> getAdminDashboard() {
        return ResponseEntity.ok(dashboardService.getAdminDashboard());
    }
}
