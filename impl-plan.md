# CricWorldz Implementation Plan

## Implementation Status

Foundation scaffold implementation is complete as of this plan update:

- Next.js web application shell
- NestJS API health shell
- PostgreSQL/Redis/Redpanda Docker Compose services
- Initial Prisma data model with match-event and notification delivery records
- Monorepo scripts and GitHub Actions CI
- Local environment template
- Frontend-only demo routes for series, profiles, rankings/records, editorial, and alert preferences
- Static demo series fixtures/squads and derived standings/NRR calculation

These routes use fictional in-memory data. They do not implement provider ingestion, authentication, payment entitlement, persistent alert preferences, notification delivery, or live SSE. Production tasks remain blocked by external decisions recorded in `design-review.md`.

| Requirement | Demo progress | Production work still required |
|---|---|---|
| UR-05 Series Hub | Hub/detail routes, sample fixtures/squads, completed-result standings, NRR calculation | Provider data, rule-specific NRR/points, reconciliation, live standings |
| UR-06 Profiles | Local search and sample Test/ODI/T20I profile cards | Provider-backed statistics, full profile details, attribution/freshness |
| UR-07 Rankings/records | Client-side format/category filters, sample team/player tables and records | Official ranking sources, update ingestion, verified records and attribution |
| UR-08 Editorial | Category-filtered fictional story summaries | CMS, real publication workflow, full article/media delivery |
| UR-09 Alerts | Team/match/event controls and page-session save message | Authentication, persistent preferences, consent, deduplication, push delivery |

## 1. Plan Basis

This plan implements [architecture.md](./architecture.md) and respects the decisions and production gates in [design-review.md](./design-review.md). It is ordered by dependencies rather than module display order.

Priority levels:

- **P0:** Required before implementation or production
- **P1:** Core MVP foundation and live path
- **P2:** Remaining MVP features
- **P3:** Hardening and production readiness

## 2. Implementation Sequence

### Phase 0: Decisions and Contracts

| ID | Task | Priority | Depends On | Blocked Until | Exit Criteria |
|---|---|---|---|---|---|
| T01 | Approve and select a public/licensed cricket provider | P0 | None | Provider terms and agreement | Provider, SLA, replay, attribution, caching, and fixture contract documented |
| T02 | Select OIDC identity and payment vendors | P0 | None | Account and billing vendor approval | Sandbox tenants, webhook rules, and security credentials available |
| T03 | Define event, latency, availability, and capacity targets | P0 | None | Product-owner approval | Match/connection/event baselines and RPO/RTO targets accepted |
| T04 | Define provider-adapter and normalized match schemas | P0 | T01 | Fixture/provider contract | Stable IDs, event sequence, timestamps, score, commentary, scorecard, and error mappings approved |
| T05 | Define the durable event, replay, and notification schemas | P0 | T04 | Data model decisions | Processed-event, sequence, snapshot, and delivery-deduplication records specified |
| T06 | Establish repository, CI/CD, secrets, environment, and lint/test conventions | P1 | T03 | None | Local, test, staging, and production configuration patterns exist |

**Phase 0 gate:** T01, T02, T03, T04, and T05 must be complete before production implementation begins.

### Phase 1: Shared Platform Foundation

| ID | Task | Priority | Depends On | Blocked Until | Exit Criteria |
|---|---|---|---|---|---|
| T07 | Provision PostgreSQL, Redis, event bus, and object storage | P1 | T03, T06 | Infrastructure decision | Managed/sandbox services are reachable and backups are configured |
| T08 | Create database migrations and core identifiers | P1 | T05, T07 | Schema review | Match, series, team, player, account, entitlement, alert, and audit tables exist |
| T09 | Implement provider and domain adapter interfaces | P1 | T04, T08 | Provider contract | Provider fixture can map through interfaces without domain-service changes |
| T10 | Implement authentication and server-side authorization | P1 | T02, T08 | Identity vendor | Protected routes require valid server sessions and ownership checks |
| T11 | Add API gateway, validation, rate limiting, and structured logging | P1 | T06, T08 | Shared API conventions | Public and protected route middleware is covered by tests |
| T12 | Implement WAF/CDN, environment TLS, secrets, and observability bootstrap | P1 | T07 | Infrastructure | TLS, secret injection, traces, metrics, and structured logs are active |
| T13 | Implement localization, error, pagination, and UTC/timezone utilities | P1 | T06 | None | English, Tamil, and UK English resources load; UTC-to-local conversion is tested |

### Phase 2: Live Data and Match Domain

| ID | Task | Priority | Depends On | Blocked Until | Exit Criteria |
|---|---|---|---|---|---|
| T14 | Implement live provider ingestion worker | P1 | T01, T04, T09 | Approved provider access | Fixture and sandbox updates enter the normalizer with timestamps |
| T15 | Implement event normalization, validation, ordering, and stale-event rejection | P1 | T05, T14 | Normalized event contract | Duplicate, stale, gap, malformed, and valid events behave correctly |
| T16 | Implement durable event ledger and PostgreSQL match-state updates | P1 | T08, T15 | Database schema and idempotency key | Replay writes match state once and preserves latest committed event |
| T17 | Publish normalized events to the managed event bus | P1 | T07, T16 | Event-bus provisioning | Replay, partition/routing, and at-least-once delivery tests pass |
| T18 | Implement Redis live snapshots and cache invalidation | P1 | T07, T16 | Match snapshot contract | Snapshot reads are fast, stale, and consistent with latest committed events |
| T19 | Implement live match API and SSE delivery | P1 | T11, T16, T17, T18 | Core live path | Score/commentary updates reach P95 within 5 seconds in load tests |
| T20 | Implement SSE reconnect, replay/catch-up, and polling fallback | P1 | T19 | Stable match event IDs | Reconnect uses snapshot or replay and never silently misses committed events |
| T21 | Implement match scorecard and ball-by-ball commentary views | P1 | T16, T13, T19 | Live API contract | Innings, batting, bowling, extras, fall of wickets, partnerships, and tags render correctly |
| T22 | Implement live feed interruption, reconciliation, and delayed-state behavior | P1 | T14, T16, T19 | Stale-threshold configuration | Missing provider data is visible and reconciliation repairs gaps |

**Live-path gate:** T14-T22 must pass replay, stale-event, reconnection, and P95 latency tests.

### Phase 3: Public Cricket Modules

| ID | Task | Priority | Depends On | Blocked Until | Exit Criteria |
|---|---|---|---|---|---|
| T23 | Implement schedules, categories, filtering, timezone conversion, and fixture APIs | P1 | T09, T11, T13 | Provider schedule data | Live/upcoming/completed filters and browser-local time tests pass |
| T24 | Implement series pages, squads, standings, and NRR calculations | P1 | T23 | Competition NRR rules | Provider standings reconcile with match results |
| T25 | Implement team/player profile ingestion and CRUD/API views | P2 | T09, T11, T13 | Profile provider coverage | Test/ODI/T20I fields and provider attribution are available |
| T26 | Implement PostgreSQL profile/team search and API filters | P2 | T25 | Profile schema | Search, pagination, format, and fallback behavior pass tests |
| T27 | Implement rankings ingestion, filters, movement, and records explorer | P2 | T09, T11 | Rankings provider contract | Format/category/gender/country data and last-updated metadata render correctly |
| T28 | Implement editorial CMS integration and published article APIs | P2 | T02, T11, T12 | CMS/vendor selection | Only published valid articles appear; metadata and media work |
| T29 | Implement editorial feed, incremental loading, media CDN, and article pages | P2 | T28, T13 | CMS ingestion | Categorized feed, pagination, attribution, and media fallback pass |

### Phase 4: Accounts, Alerts, and Subscriptions

| ID | Task | Priority | Depends On | Blocked Until | Exit Criteria |
|---|---|---|---|---|---|
| T30 | Implement account/profile endpoints and account deletion | P2 | T10, T11 | Identity/provider integration | Registration/login, authorization, and data removal pass security tests |
| T31 | Implement alert preference ownership, subscribe/unsubscribe, and tombstones | P2 | T10, T30 | Preference schema | Unsubscribe suppresses future events immediately |
| T32 | Implement notification worker and durable de-duplication ledger | P1 | T17, T31 | Event identity and delivery schema | One alert per event/preference with replay/race tests passing |
| T33 | Integrate FCM/APNs and web push if approved | P2 | T32, T02 | Push vendor credentials | Platform delivery, consent, and invalid-token handling pass |
| T34 | Implement payment webhooks and server-owned entitlement state | P2 | T02, T10, T08 | Payment sandbox/contract | Renewal, cancel, refund/chargeback rules, and replay protection pass |
| T35 | Implement Free/Paid ad display and server-side entitlement checks | P2 | T34 | Entitlement service | Paid users receive no ads; entitlement verification failure defaults to Free |

**Account gate:** T31-T35 require race, ownership, replay, and entitlement-failure tests.

### Phase 5: Web Experience and Accessibility

| ID | Task | Priority | Depends On | Blocked Until | Exit Criteria |
|---|---|---|---|---|---|
| T36 | Create responsive mobile-first component shell, navigation, and themes | P1 | T13 | UI design system | Breakpoints and light/dark controls pass browser/device tests |
| T37 | Integrate live score, commentary, and scorecard screens | P1 | T19, T21, T36 | Live API and UI fixtures | Core screens are usable on 4G/5G and update without refresh |
| T38 | Integrate schedules, series, profiles, rankings, and editorial screens | P2 | T23-T29, T36 | Module APIs | End-to-end navigation and pagination pass |
| T39 | Integrate account, alert, and subscription screens | P2 | T30-T35, T36 | Secure account APIs | Preferences and entitlements update through server-authorized flows |
| T40 | Complete accessibility and localization verification | P2 | T36-T39 | Text and content availability | WCAG 2.1 AA audit, keyboard, contrast, screen reader, and locale tests pass |
| T41 | Optimize bundle, media, caching, and initial load | P2 | T36-T39 | Staging telemetry | Live landing P95 initial load is below 3 seconds on 4G/5G simulation |

### Phase 6: Hardening and Production Readiness

| ID | Task | Priority | Depends On | Blocked Until | Exit Criteria |
|---|---|---|---|---|---|
| T42 | Implement provider SLA, ingestion, live-latency, notification, and entitlement dashboards | P3 | T11, T12, T19, T32, T34 | Metrics names and alert owners | Dashboards and paging alerts cover critical paths |
| T43 | Build provider contract, replay, stale-event, and reconciliation test suites | P3 | T14-T22 | Provider fixtures | Duplicate/gap/out-of-order/provider-outage cases pass |
| T44 | Run notification unsubscribe-race and de-duplication tests | P3 | T32, T33 | Test push environment | No unsubscribed or duplicate notification is produced |
| T45 | Run security, privacy, webhook, authorization, and dependency tests | P3 | T10, T30, T34 | Threat-model review | Critical findings resolved; payment and identity secrets are protected |
| T46 | Run scale, fan-out, cache failure, database failure, and restore tests | P3 | T07, T17-T22, T42 | Approved load targets | P95 5-second live delivery and RPO/RTO objectives pass |
| T47 | Complete multi-AZ deployment, rollback, backup, and restore verification | P3 | T07, T12, T46 | Infrastructure approval | Restore, rollback, and degraded-mode runbooks are verified |
| T48 | Execute MVP end-to-end acceptance testing | P3 | T37-T47 | All P1/P2 feature work | Requirements checklist passes and known blockers are closed |
| T49 | Operational sign-off and phased production release | P3 | T48 | Stakeholder sign-off | Production monitoring, support, rollback, and launch gates are complete |

## 3. Dependency Graph

```mermaid
flowchart LR
    decisions["P0 decisions T01-T05"]
    foundations["P1 platform T06-T13"]
    live["Live pipeline T14-T22"]
    public["Schedules/profiles/ranking/editorial T23-T29"]
    accounts["Accounts/alerts/subscriptions T30-T35"]
    web["Web experience T36-T41"]
    hardening["Hardening T42-T49"]

    decisions --> foundations
    foundations --> live
    foundations --> public
    foundations --> accounts
    live --> web
    public --> web
    accounts --> web
    web --> hardening
    live --> hardening
    public --> hardening
    accounts --> hardening
```

## 4. Blocked Tasks

| Task | Blocked Reason | Unblock Condition |
|---|---|---|
| T14-T22 live ingestion and delivery | Provider contract/license, normalized event schema, and durable ledger are unresolved | T01, T04, T05, T08, and fixture credentials are complete |
| T24 series/NRR | Governing competition rules are not specified | Competition-specific rules and provider data are approved |
| T28-T29 editorial | Editorial CMS choice and content operations process are unresolved | CMS selected and publication workflow defined |
| T30-T35 accounts/payments/alerts | Identity and payment providers are unresolved | T02 is complete and sandbox credentials are available |
| T33 web/FCM/APNs push | Platform scope and push credentials are unresolved | Product owner confirms web push scope and vendor setup exists |
| T34-T35 paid entitlement and ad removal | Billing lifecycle rules are incomplete | Payment provider, entitlement, refund, chargeback, and grace rules are approved |
| T38-T39 integrated web screens | Module APIs and secure account APIs must exist | T23-T35 are complete |
| T42-T49 hardening and launch | Production readiness gate is unresolved | Provider, vendor, load, recovery, and test gates are complete |

## 5. Parallel Workstreams

After Phase 0, the following teams or workstreams can progress independently:

1. Platform and shared infrastructure
2. Live ingestion, normalization, and delivery
3. Schedules, profiles, rankings, and series
4. Editorial CMS and media
5. Identity, alerts, and subscriptions
6. Web application shell and accessible localization

No workstream should expose a provider or payment integration directly to browser clients. All provider and webhook traffic must remain behind server-side adapters.

## 6. Milestones

| Milestone | Included Work | Decision Gate |
|---|---|---|
| M1 Foundation Ready | T01-T13 | Provider/vendor/targets/contracts approved |
| M2 Live Core Ready | T14-T22 | P95 live delivery below 5 seconds and replay tests pass |
| M3 Public MVP Ready | T23-T29 | Schedule/series/profile/ranking/editorial flows pass |
| M4 Account MVP Ready | T30-T35 | Auth, alerts, entitlements, and unsubscribe-race tests pass |
| M5 Integrated MVP Ready | T36-T41 | Mobile, localization, accessibility, and 3-second page target pass |
| M6 Production Ready | T42-T49 | Review gate in `design-review.md` is closed |

## 7. Recommended Delivery Cadence

1. Complete and review P0 contracts first.
2. Build foundation and live pipeline before unrelated feature development.
3. Develop schedules and account modules in parallel once shared APIs exist.
4. Begin UI integration only after stable API contracts exist.
5. Reserve the final phase for load, security, restore, and acceptance testing.
