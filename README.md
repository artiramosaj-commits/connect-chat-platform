# Connect

Connect is a full-stack community chat prototype with a React and TypeScript client and a Spring Boot API. It brings together account flows, servers and channels, messaging, friends, direct conversations, and optional AI responses.

## Features

- Email and password registration, login, access tokens, and refresh tokens
- Servers, channels, invitations, roles, and moderation flows
- Channel messages, direct messages, reactions, pins, mentions, and file uploads
- Friend requests, notifications, and user dashboards
- WebSocket handlers for messages, typing, and presence
- Optional Gemini API integration; local sample replies are used when no API key is configured
- Local development database with H2; PostgreSQL settings are provided separately

These are features present in the source. The repository does not include an end-to-end test suite, so the list should not be read as a claim that every flow has been verified across browsers and deployment environments.

## Technology

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Zustand
- **Backend:** Java 21, Spring Boot 3.2, Spring Security, Spring Data JPA, WebSockets
- **Data:** H2 for the development profile; PostgreSQL configuration for a separate profile
- **Integrations:** Gemini API (optional), Firebase Admin and BigQuery integration code
- **Local runtime:** Docker Compose

## Run locally with Docker Compose

Requirements: Docker with the Compose plugin, and OpenSSL or another secure random generator.

1. Copy `.env.example` to `.env`.
2. Generate a fresh Base64-encoded 32-byte value with `openssl rand -base64 32` and use it for `JWT_SECRET` in `.env`.
3. Run `docker compose up --build`.
4. Open the client at [http://localhost:5173](http://localhost:5173). The API is available at [http://localhost:8080](http://localhost:8080), with interactive documentation at [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html).

The Compose setup uses the development profile and an in-memory H2 database. Database records are cleared when the backend restarts. Uploads and logs use Docker volumes. Do not use this development setup as a production deployment.

To enable live Gemini responses, set `GEMINI_API_KEY` in `.env`. Without it, the assistant uses local sample responses and labels them as simulated. The model can be selected with `GEMINI_MODEL`.

## Project structure

```text
frontend/   React application and Vite development server
backend/    Spring Boot API, persistence models, and WebSocket handlers
tests/k6/   k6 load-test scripts (not run as part of the checks below)
docs/       Architecture, feature notes, development checks, and roadmap
```

This curated repository focuses on the application. Experimental MCP scripts, the standalone notifications service, and Terraform/Helm/GCP deployment manifests from the original working folder were not included because they are separate from the verified Compose path.

## Checks performed

- `npm run build` in `frontend/`: passed
- `npm run lint` in `frontend/`: passed
- `mvn test` in `backend/`: passed compilation; no backend test source files are present, so no test cases ran
- `docker compose config --quiet`: passed
- Backend smoke start with a temporary JWT secret and H2: `/actuator/health` returned `UP`

The backend compile still reports Lombok builder warnings in `User.java` and unchecked-operation warnings in `AiService.java`. See [Development](docs/DEVELOPMENT.md) and [Roadmap](docs/ROADMAP.md) for remaining work.

## Current limitations

- PostgreSQL is configured for the `prod` Spring profile, but migration scripts are not included; the Compose setup therefore uses H2.
- WebSocket clients currently send their JWT in a query parameter. Review and move authentication to a safer handshake mechanism before production use.
- Gemini uses the `generateContent` endpoint. Google now describes the Interactions API as the default for new work and `generateContent` as legacy, though it remains supported. See the [official migration guide](https://ai.google.dev/gemini-api/docs/migrate-to-interactions).
- Firebase and BigQuery require external credentials and configuration. They are not required for the local development path.
- No screenshots are included because the available local view requires an account and the app has no safe seeded demo account.

## License

No license is declared yet. Ask the author before reusing or redistributing the code.
