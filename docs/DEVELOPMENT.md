# Development guide

## Requirements

- Docker Engine with Docker Compose
- Node.js 20 or newer and npm for frontend work
- Java 21 and Maven 3.9 or newer for backend work
- A fresh Base64-encoded 32-byte JWT secret

## Start the local stack

Copy `.env.example` to `.env`, replace `JWT_SECRET` with the output of `openssl rand -base64 32`, then run:

```sh
docker compose up --build
```

The stack runs the Vite development server and Spring's `dev` profile. The database is in-memory H2. Set `GEMINI_API_KEY` in `.env` to call Gemini; otherwise the client uses simulated sample replies.

## Run frontend checks

```sh
cd frontend
npm ci
npm run build
npm run lint
```

Vite proxies `/api` and `/ws` to `http://localhost:8080` by default. Set `VITE_BACKEND_URL` when the API runs at another host or port.

## Run backend checks

```sh
cd backend
mvn test
```

The current backend has no test source files. This command compiles the application but executes no test cases. A local backend start also requires `JWT_SECRET` to be set in the process environment.

## Configuration

| Variable | Purpose |
| --- | --- |
| `JWT_SECRET` | Base64-encoded signing secret; required at startup |
| `ALLOWED_ORIGINS` | Comma-separated HTTP and WebSocket origin allowlist |
| `GEMINI_API_KEY` | Optional server-side Gemini key |
| `GEMINI_MODEL` | Optional Gemini model override |
| `VITE_BACKEND_URL` | Backend target for the Vite proxy |
| `DATASOURCE_URL`, `DATASOURCE_USERNAME`, `DATASOURCE_PASSWORD` | PostgreSQL connection settings for a separately configured deployment |
| `GCP_PROJECT_ID` | Optional BigQuery project identifier |
| `FIREBASE_CONFIG_PATH` | Firebase service-account path expected by the GCP deployment configuration |

Keep local `.env` and service-account files out of version control. `.gitignore` excludes them and common credential filenames.

## Validation results for this prepared copy

- Frontend build: passed.
- Frontend lint: passed.
- Backend Maven command: passed compilation; no tests were discovered.
- Compose configuration parsing: passed.
- Backend startup with a temporary secret and H2: health endpoint returned `UP` on an isolated local port.

The backend compiler reports existing Lombok builder warnings in `User.java` and unchecked-operation warnings in the Gemini response parser. Those warnings remain visible for follow-up.
