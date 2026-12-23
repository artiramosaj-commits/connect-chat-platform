# Connect

**Experimental full-stack chat platform**

Connect pairs a React and TypeScript browser client with a Spring Boot API. The API serves REST endpoints and WebSocket connections for account, community, and messaging features. The code also includes an optional Gemini response path.

## Implemented areas

- Email and password registration, login, JWT access and refresh endpoints, profiles, and user search.
- Server and channel management, membership, invitations, moderation endpoints, and message history.
- Direct conversations, friend requests, reactions, pins, replies, mentions, and notifications.
- WebSocket handlers for messages, typing indicators, and presence.
- Local file uploads and responsive chat, dashboard, explore, and administration pages.
- Optional Gemini responses, with local sample replies when no Gemini key is configured.

These are source-visible capabilities; the main account and chat journeys do not yet have end-to-end test coverage.

## Architecture

The Vite client proxies REST requests and WebSocket connections to the Spring Boot API. Spring Security and the application’s account tables support the default email/password flow. Docker Compose uses an in-memory H2 database under the `dev` profile; PostgreSQL settings exist for a separate profile, but database migration files are not included. Uploads use local storage mounted in Compose volumes.

Gemini is optional. Firebase Admin and BigQuery integration code is also present, but requires external project configuration and credentials. These services are not needed for the standard local account flow.

## Run locally

You’ll need Docker with the Compose plugin. Copy `.env.example` to `.env`, set `JWT_SECRET` to a fresh Base64-encoded 32-byte value (for example, `openssl rand -base64 32`), then start the app:

```sh
docker compose up --build
```

The client is available at <http://localhost:5173>. The API is at <http://localhost:8080>, with Swagger UI at <http://localhost:8080/swagger-ui/index.html>. H2 data is cleared when the backend restarts. Set `GEMINI_API_KEY` in `.env` to use the Gemini provider; otherwise, the app returns local sample replies.

## Verification and follow-up

The frontend build and lint passed during the portfolio review, as did Compose configuration and a local API health check. Maven compiled the backend, but no backend test cases were present. The live Gemini path was not verified.

Before using real accounts, review the authentication flow: browser tokens are stored in local storage, and WebSocket clients currently send the access token as a query parameter. Add database migrations and end-to-end coverage for the primary chat flows. See [Architecture](docs/ARCHITECTURE.md), [Features](docs/FEATURES.md), and [Development](docs/DEVELOPMENT.md).

## Technologies

| Technology | Role |
| --- | --- |
| React, TypeScript, Vite | Browser interface and development server |
| Spring Boot, Java, Spring Security | REST API, authentication, and application logic |
| WebSockets | Live messaging, typing, and presence events |
| H2, PostgreSQL | In-memory local database and a separately configured database profile |
| Gemini | Optional server-side response provider |

