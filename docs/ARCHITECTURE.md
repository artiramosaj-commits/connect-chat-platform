# Architecture

Connect is split into a browser client and a Spring Boot API. The same API serves REST requests and WebSocket connections.

```mermaid
flowchart LR
    Browser[React client<br/>Vite + TypeScript]
    API[Spring Boot API<br/>REST + WebSocket]
    H2[(H2 in-memory<br/>development)]
    PG[(PostgreSQL<br/>separate profile)]
    Files[Local upload storage]
    Gemini[Gemini API<br/>optional]
    Firebase[Firebase Admin<br/>optional]
    BigQuery[BigQuery<br/>optional]

    Browser -->|REST through Vite proxy| API
    Browser <-->|WebSocket through Vite proxy| API
    API --> H2
    API -. configured outside Compose .-> PG
    API --> Files
    API -. GEMINI_API_KEY .-> Gemini
    API -. service account .-> Firebase
    API -. GCP project .-> BigQuery
```

## Runtime paths

- The local Compose setup selects Spring's `dev` profile, which uses H2 and creates the schema from JPA entities.
- A PostgreSQL datasource and a `prod` profile are present, but no Flyway migration files are included in this repository. Production database startup is not verified.
- Vite proxies `/api` and `/ws` to the backend. In Compose, `VITE_BACKEND_URL` points to the backend service name.
- File uploads use the configured local upload directory. Compose stores uploads and logs in named volumes.
- Gemini is optional. When configured, the backend makes the provider request; without a key, it returns local simulated responses.
- Firebase Admin and BigQuery are optional integrations and require external credentials. They are not needed for the standard email/password local flow.

## Authentication and privacy notes

The API issues JWT access and refresh tokens. The frontend currently stores the tokens in browser local storage. WebSocket clients attach the access token as a query parameter, and the handlers rely on application-level logic. This needs a dedicated security review before deployment with real users.

The development H2 database is in memory. It does not preserve accounts or messages across backend restarts. Do not put real user data in the development stack.
