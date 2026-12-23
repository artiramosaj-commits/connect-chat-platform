# Connect

**Status: experimental prototype**

I started Connect as a way to learn how a chat interface and a separate Java API can work together. The project has a React and TypeScript client and a Spring Boot backend.

The source includes accounts, servers, channels, messages, friends, direct conversations, notifications, and WebSocket handlers. These areas are present in the code, but they have not all been verified as complete user flows.

## How it is put together

1. The browser client sends requests to the Spring Boot API.
2. The API handles accounts, chat data, and WebSocket events.
3. H2 is used by the local Docker Compose setup. PostgreSQL settings exist for another Spring profile, but database migrations are not included.
4. If a Gemini API key is configured, the backend can call Gemini. Without the key, it returns local sample replies. The live Gemini path was not verified during this review.

Connect is a chat prototype with an optional AI response path. It is not a finished AI assistant.

## Run locally

You’ll need Docker with the Compose plugin and a secure random value for JWT_SECRET.

1. Copy .env.example to .env.
2. Set JWT_SECRET to a fresh Base64-encoded 32-byte value. For example, use openssl rand -base64 32.
3. Start the app.

    docker compose up --build

The client is available at http://localhost:5173. The API is at http://localhost:8080, and its Swagger page is at http://localhost:8080/swagger-ui/index.html.

The local setup uses an in-memory H2 database, so its records are cleared when the backend restarts. Do not treat this Compose setup as production-ready. To try Gemini, add GEMINI_API_KEY to .env. Keep credentials out of Git.

## Project folders

- frontend contains the React app and Vite configuration.
- backend contains the Spring Boot API, persistence models, and WebSocket handlers.
- tests/k6 contains load-test scripts.
- docs contains architecture and development notes.

The original working folder also had separate notification and deployment experiments. They are not part of this repository’s checked local setup.

## Checks and limits

During preparation, the frontend build and lint passed, Docker Compose configuration passed, and the backend health endpoint returned UP in a local smoke run. Maven compiled the backend but found no backend test cases. The k6 scripts were not run.

Before using this beyond local experimentation, address these items:

- Add and run end-to-end tests for the main account and chat flows.
- Add database migrations before relying on PostgreSQL.
- Move WebSocket authentication out of the URL query parameter.
- Verify the optional Gemini provider path and its error handling.
- Configure external credentials before using the Firebase or BigQuery integration code.

See [Development](docs/DEVELOPMENT.md), [Features](docs/FEATURES.md), and the [roadmap](docs/ROADMAP.md).

## Technologies

React and TypeScript build the browser interface. Spring Boot and Java provide the API. Spring Security handles authentication, and WebSockets carry live chat events. H2 is used in local Compose. Gemini is optional and falls back to sample responses when it is not configured.

No license file is included.