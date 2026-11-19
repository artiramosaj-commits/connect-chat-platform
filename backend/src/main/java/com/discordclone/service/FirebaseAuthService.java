package com.discordclone.service;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseToken;
import com.google.firebase.auth.UserRecord;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class FirebaseAuthService {

    private static final Logger log = LoggerFactory.getLogger(FirebaseAuthService.class);

    private final ObjectProvider<FirebaseAuth> firebaseAuthProvider;

    public FirebaseAuthService(ObjectProvider<FirebaseAuth> firebaseAuthProvider) {
        this.firebaseAuthProvider = firebaseAuthProvider;
    }

    public Map<String, Object> verifyToken(String idToken) {
        try {
            FirebaseToken decoded = requireFirebaseAuth().verifyIdToken(idToken);
            return Map.of(
                    "uid", decoded.getUid(),
                    "email", decoded.getEmail() != null ? decoded.getEmail() : "",
                    "name", decoded.getName() != null ? decoded.getName() : ""
            );
        } catch (Exception e) {
            log.warn("Firebase token verification failed: {}", e.getMessage());
            return null;
        }
    }

    public Map<String, String> createUser(String email, String password, String displayName) {
        try {
            var request = new UserRecord.CreateRequest()
                    .setEmail(email)
                    .setPassword(password)
                    .setDisplayName(displayName);
            UserRecord record = requireFirebaseAuth().createUser(request);
            return Map.of("uid", record.getUid(), "email", record.getEmail());
        } catch (Exception e) {
            log.warn("Firebase user creation failed: {}", e.getMessage());
            return null;
        }
    }

    public boolean deleteUser(String uid) {
        try {
            requireFirebaseAuth().deleteUser(uid);
            log.info("Firebase user deleted: {}", uid);
            return true;
        } catch (Exception e) {
            log.warn("Firebase user deletion failed: {}", e.getMessage());
            return false;
        }
    }

    private FirebaseAuth requireFirebaseAuth() {
        FirebaseAuth firebaseAuth = firebaseAuthProvider.getIfAvailable();
        if (firebaseAuth == null) {
            throw new IllegalStateException("Firebase authentication is not configured");
        }
        return firebaseAuth;
    }
}
