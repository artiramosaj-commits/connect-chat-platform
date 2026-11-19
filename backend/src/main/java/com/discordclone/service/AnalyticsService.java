package com.discordclone.service;

import com.google.cloud.bigquery.BigQuery;
import com.google.cloud.bigquery.BigQueryOptions;
import com.google.cloud.bigquery.InsertAllRequest;
import com.google.cloud.bigquery.InsertAllResponse;
import com.google.cloud.bigquery.QueryJobConfiguration;
import com.google.cloud.bigquery.QueryParameterValue;
import com.google.cloud.bigquery.TableResult;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class AnalyticsService {

    private static final Logger log = LoggerFactory.getLogger(AnalyticsService.class);

    @Value("${app.gcp.project-id:}")
    private String projectId;

    @Value("${app.bigquery.dataset:discord_clone_analytics}")
    private String datasetName;

    private BigQuery bigQuery;
    private boolean configured;

    @PostConstruct
    public void init() {
        if (projectId == null || projectId.isBlank()) {
            log.warn("BigQuery not configured - no project-id provided");
            configured = false;
            return;
        }

        try {
            bigQuery = BigQueryOptions.newBuilder()
                    .setProjectId(projectId)
                    .build()
                    .getService();
            configured = true;
            log.info("BigQuery client initialized for project: {}", projectId);
        } catch (Exception e) {
            log.warn("BigQuery not configured - failed to initialize client: {}", e.getMessage());
            configured = false;
        }
    }

    public void trackEvent(String eventName, String userId, Map<String, Object> properties) {
        if (!configured || bigQuery == null) {
            log.warn("BigQuery not configured - event not tracked: {}", eventName);
            return;
        }

        try {
            var rowContent = new HashMap<String, Object>();
            rowContent.put("event_id", UUID.randomUUID().toString());
            rowContent.put("event_name", eventName);
            rowContent.put("user_id", userId);
            rowContent.put("event_timestamp", System.currentTimeMillis());
            rowContent.put("properties", properties != null ? properties : Collections.emptyMap());

            var rows = List.of(InsertAllRequest.RowToInsert.of(UUID.randomUUID().toString(), rowContent));
            var request = InsertAllRequest.newBuilder(datasetName, "events")
                    .setRows(rows)
                    .build();

            InsertAllResponse response = bigQuery.insertAll(request);
            if (response.hasErrors()) {
                log.warn("BigQuery insert errors for event '{}': {}", eventName, response.getInsertErrors());
            }
        } catch (Exception e) {
            log.warn("BigQuery trackEvent failed: {}", e.getMessage());
        }
    }

    public Map<String, Object> getUserStats(String userId) {
        if (!configured || bigQuery == null) {
            log.warn("BigQuery not configured - cannot query user stats");
            return Collections.emptyMap();
        }

        try {
            String query = String.format(
                    "SELECT COUNT(*) as event_count, COUNT(DISTINCT event_name) as unique_events " +
                    "FROM `%s.%s.events` WHERE user_id = @userId",
                    projectId, datasetName
            );

            var config = QueryJobConfiguration.newBuilder(query)
                    .addNamedParameter("userId", QueryParameterValue.string(userId))
                    .build();

            TableResult result = bigQuery.query(config);

            var stats = new HashMap<String, Object>();
            result.iterateAll().forEach(row -> {
                stats.put("eventCount", row.get("event_count").getStringValue());
                stats.put("uniqueEvents", row.get("unique_events").getStringValue());
            });
            return stats;
        } catch (Exception e) {
            log.warn("BigQuery getUserStats failed: {}", e.getMessage());
            return Collections.emptyMap();
        }
    }
}
