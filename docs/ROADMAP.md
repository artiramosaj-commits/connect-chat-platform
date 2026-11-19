# Roadmap

These are follow-up items based on the current source and local checks.

1. Add backend tests for authentication, AI request validation, service behavior, and file uploads.
2. Authenticate WebSocket handshakes without placing JWTs in query strings; review per-channel authorization.
3. Add and verify Flyway migrations before using the PostgreSQL profile.
4. Replace development-specific logging and defaults before any production deployment.
5. Wire Firebase and BigQuery only where the application needs them, and verify their cloud configuration independently.
6. Migrate the Gemini integration from `generateContent` to Google's Interactions API.
7. Resolve Lombok builder warnings in `User.java` and unchecked JSON parsing in `AiService.java`.
8. Add a seeded, synthetic demo environment and capture representative screenshots without real user information.
