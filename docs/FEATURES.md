# Feature inventory

This list describes capabilities visible in the source tree. It does not imply that every flow has passed an end-to-end test.

## Accounts and profiles

- Email and password registration and login
- JWT access and refresh token endpoints
- Profile details and user search
- Optional Firebase Admin helper service; the default login flow uses the application's own account tables

## Communities and messaging

- Server and channel management, invitations, membership, and moderation endpoints
- Channel history, message edits and deletes, reactions, pins, replies, and mentions
- Direct conversations and friend request management
- WebSocket handlers for channel messages, typing indicators, and presence
- File uploads with local filesystem storage

## AI and integrations

- Gemini request path on the backend, with the key supplied through `GEMINI_API_KEY`
- Local keyword-based sample replies when no Gemini key is set; the client marks these as simulated
- Firebase Admin and BigQuery integration code that requires external project configuration and credentials

## Client experience

- Server, channel, friends, direct-message, explore, dashboard, and administration pages
- Theme and authentication state stored in Zustand stores
- Responsive chat layout, message search, notifications, and onboarding components

## Local persistence

- H2 in-memory database under the `dev` profile
- PostgreSQL datasource settings under the `prod` profile
- Upload and log directories can be mounted as volumes
