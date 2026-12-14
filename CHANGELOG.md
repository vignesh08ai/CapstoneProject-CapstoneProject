# Changelog

## 2026-12-14 - CricWorldz foundation

### Added

- Added a demo series hub and per-series pages with fixtures, squads, calculated standings, and NRR.
- Added demo views for searchable player/team profiles, filtered player/team rankings and records, categorized editorial articles, and customizable session-only alert preferences.
- Added a responsive demo dashboard with fictional match scores, fixtures, and commentary, clearly labeled as simulated rather than live.
- Requirements, architecture, design review, implementation plan, peer code review, and verification report documents.
- Next.js React web application shell.
- NestJS API health, liveness, and readiness endpoints.
- PostgreSQL/Redis/Redpanda Docker Compose foundation.
- Prisma match-event and notification de-duplication data model with initial migration.
- Unit and HTTP integration tests.
- GitHub Actions build, migration, lint, and test workflow.
- Reusable local verification script.

### Changed

- Added separate internal and external Redpanda Kafka listeners.
- Changed readiness to validate PostgreSQL, Redis, and Kafka.
- Generate Prisma Client automatically during API workspace installation so local API startup does not fail.
- Replaced unavailable lint commands with TypeScript non-emit checks.
- Updated setup documentation for Prisma migration deployment.

### Known

- Production dependency advisories remain for Prisma/effect/deepmerge and Next/PostCSS.
- Docker migration and live infrastructure verification require Docker in the execution environment.
- Cricket provider, identity, payment, live delivery, notification, and feature implementation remain blocked by external decisions.
