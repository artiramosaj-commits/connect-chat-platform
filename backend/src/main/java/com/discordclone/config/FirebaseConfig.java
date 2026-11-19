package com.discordclone.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.FileInputStream;
import java.io.IOException;

@Configuration
public class FirebaseConfig {

    private static final Logger log = LoggerFactory.getLogger(FirebaseConfig.class);

    @Value("${app.firebase.config-path:}")
    private String firebaseConfigPath;

    @PostConstruct
    public void init() {
        if (firebaseConfigPath == null || firebaseConfigPath.isBlank()) {
            log.warn("Firebase not configured - no config path provided");
            return;
        }

        try (var serviceAccount = new FileInputStream(firebaseConfigPath)) {
            var options = FirebaseOptions.builder()
                    .setCredentials(GoogleCredentials.fromStream(serviceAccount))
                    .build();

            if (FirebaseApp.getApps().isEmpty()) {
                FirebaseApp.initializeApp(options);
                log.info("Firebase initialized successfully");
            }
        } catch (IOException e) {
            log.warn("Firebase not configured - could not load credentials from {}: {}", firebaseConfigPath, e.getMessage());
        }
    }

    @Bean
    public FirebaseAuth firebaseAuth() {
        if (FirebaseApp.getApps().isEmpty()) {
            log.warn("FirebaseAuth bean created without initialized FirebaseApp - authentication will be unavailable");
            return null;
        }
        return FirebaseAuth.getInstance();
    }
}
