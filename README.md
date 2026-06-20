# DevPortal

Service catalogue, health, pipelines, and a dependency graph.
Angular 20 + Firebase. Demo: https://devportal-97ec9.web.app

## Features

- Dashboard
- Catalogue + service detail
- Dependency graph
- Health checks (Firebase RTDB)
- Pipelines + incidents (Firestore)
- Admin approval workflow
- Firebase auth (email + Google)

## Data sources

All business data comes from **Firebase** — nothing is hardcoded in the UI:

| Data | Firebase product | Collection / path |
|------|------------------|-------------------|
| Users & roles | Firestore | `users/{uid}` |
| Services (catalogue list) | Firestore | `services` — server-paginated queries |
| Services (dashboard/graph) | Firestore | `services` — live listener |
| Pipelines | Firestore | `pipelines` |
| Incidents | Firestore | `incidents` |
| Health metrics | Realtime Database | `health/{serviceDocId}` |

## Local development (emulators)

Uses Firebase emulators so dev matches production data flow (no in-memory mocks).

**Terminal 1 — emulators:**

```bash
npm install
npm run emulators
```

**Terminal 2 — seed + app:**

```bash
npm run seed
npm run start:local
```

Or one command (starts emulators, seeds, then serves):

```bash
npm run dev:local
```

Open http://localhost:4200 and the [Emulator UI](http://localhost:4000).

**Demo accounts** (after seed):

| Email | Password | Role |
|-------|----------|------|
| admin@devportal.local | admin123456 | admin |
| dev@devportal.local | dev123456 | developer |

## Production build

```bash
npm run build
```

Production connects to live Firebase (`useEmulators: false` in `environment.ts`).

## Deploy

```bash
firebase login
npm run build
firebase deploy --only hosting,firestore:rules,firestore:indexes,database
```

Portfolio project — not a production ops platform.

## Data model convention

Cross-service references (`dependencies`, `dependents`, pipeline/incident `serviceId`, RTDB health keys) use **Firestore document ids**. Human-readable service names are display-only and may change without breaking links.
