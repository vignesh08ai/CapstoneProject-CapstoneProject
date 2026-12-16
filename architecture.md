# CricWorldz High-Level System Architecture

## 1. Architecture Goals

This architecture implements [requirements.md](./requirements.md), emphasizing:

- Live score updates within 5 seconds
- A mobile-first experience on 4G/5G networks
- Horizontal scaling during major-match traffic spikes
- Ordered, de-duplicated provider events
- Degraded operation during feed outages
- Secure accounts, notification preferences, and subscription entitlements
- English, Tamil, and UK English localization

The recommended MVP is a modular monolith with separate live-ingestion and live-delivery services. This limits operational complexity while allowing the highest-throughput live path to scale independently.

Agreed decisions and remaining risks are recorded in [design-review.md](./design-review.md).

## 1.1 Current Demo Prototype

The current frontend demonstrates UR-05 through UR-09 using fictional data and browser-local interactions. This prototype is separate from the target provider-backed architecture below: the demo routes do not call production domain APIs, persist records, or send notifications.

| Route | Demonstrated capability | Current data/interaction source |
|---|---|---|
| `/series` and `/series/{seriesId}` | Series directory, fixtures, squads, standings, NRR | Static fictional series records and deterministic frontend calculation |
| `/profiles` | Searchable player/team profile cards and format statistics | In-memory fictional profiles; client-side filtering |
| `/rankings` | Player/team ranking tables, format/category filters, records | In-memory fictional ranking and record data |
| `/news` | Category-filtered news, preview, pitch report, and analysis feed | In-memory fictional editorial summaries |
| `/alerts` | Team/match/event preference controls | React page state for the current page session only |

```mermaid
flowchart LR
    browser["Browser"]
    next["Next.js demo routes"]
    series["Static demo-series data\nFixtures / squads / results"]
    profiles["Static demo profiles"]
    rankings["Static rankings / records"]
    articles["Static article summaries"]
    alertState["Page-local alert state"]
    notice["Persistent simulated-data notice"]

    browser --> next
    next --> series
    next --> profiles
    next --> rankings
    next --> articles
    next --> alertState
    next --> notice
```

The demo has no provider, CMS, identity, persistence, or push integration. Series standings use only completed sample fixtures. NRR is calculated as aggregate runs scored per eligible over minus aggregate runs conceded per eligible over; an all-out innings uses the configured quota for this demonstration. Production NRR must use the governing competition rules and authoritative data. Demo ratings, standings, records, scores, news, and alert confirmations must never be shown as official, live, or persisted.

## 2. Component Diagram

```mermaid
flowchart LR
    user["Web / Mobile Browser"]
    cdn["CDN and Edge Cache"]
    web["Web Application\nNext.js"]
    gateway["API Gateway"]

    subgraph app["Application Services"]
        identity["Identity and Accounts"]
        cricket["Cricket Domain API"]
        profiles["Profiles Rankings and Records"]
        editorial["Editorial and Media"]
        subscription["Subscriptions and Entitlements"]
        alerts["Alert Preferences"]
    end

    ingestion["Live Data Ingestion"]
    normalizer["Event Normalizer"]
    live["Live Delivery\nSSE / WebSocket"]
    notifier["Notification Worker"]
    provider["Licensed / Public Cricket Feeds"]
    cms["Editorial CMS"]
    payment["Payment Provider"]
    push["FCM / APNs"]

    db[("PostgreSQL")]
    cache[("Redis")]
    bus["Managed Event Bus"]
    search["Search Index"]
    media["Object Storage"]
    observe["Logs Metrics and Alerts"]

    user --> cdn --> web
    web --> gateway
    gateway --> identity
    gateway --> cricket
    gateway --> profiles
    gateway --> editorial
    gateway --> subscription
    gateway --> alerts

    provider --> ingestion --> normalizer --> bus
    bus --> cricket
    bus --> live
    bus --> notifier
    bus --> search

    cricket --> db
    profiles --> db
    profiles --> search
    editorial --> db
    identity --> db
    subscription --> db
    alerts --> db

    gateway --> cache
    cricket --> cache
    live --> cache
    cms --> editorial
    editorial --> media
    subscription --> payment
    notifier --> push
    live --> user

    app --> observe
    ingestion --> observe
    live --> observe
    notifier --> observe
```

## 3. Key Components and Responsibilities

| Component | Responsibility |
|---|---|
| Web application | Target: renders responsive pages, localization, dark mode, live score streams, accounts, and accessible controls. Current demo: provides static/sample dashboard, series, profiles, rankings, news, and page-session alert routes. |
| CDN and edge cache | Serves static assets and caches public low-volatility pages near users. |
| API gateway | Performs TLS termination, routing, rate limiting, authentication verification, and API observability. |
| Identity and accounts | Provides authentication, sessions, authorization, account deletion, and personal-data lifecycle. |
| Cricket domain API | Target: exposes fixtures, matches, scorecards, commentary, series, points tables, and match details. Current demo: these pages use static fictional fixtures and results, not this API. |
| Profiles, rankings and records | Target: searches provider-backed profiles and filters player/team rankings and historical records. Current demo: client-side search and filters over fictional sample data. |
| Editorial and media | Target: publishes articles, categories, media metadata, previews, reports, and interviews. Current demo: category-filtered fictional summaries without CMS publishing. |
| Subscription and entitlements | Maintains Free/Paid tiers, renewals, cancellations, and ad-free authorization. |
| Alert preferences | Target: stores authenticated team, match, and event subscriptions and rejects unauthorized preference changes. Current demo: in-memory page state only; no account persistence or sends. |
| Live data ingestion | Connects to providers, polls or consumes streams, validates provider health, and detects stale feeds. |
| Event normalizer | Maps schemas, normalizes UTC timestamps, validates values, applies provider priority, and de-duplicates events. |
| Live delivery | Streams changed match snapshots to clients using SSE first, with WebSocket support if interactive features require it. |
| Notification worker | Matches events to subscriptions, de-duplicates deliveries, and sends push notifications. |
| PostgreSQL | Stores normalized match, series, profile, editorial, account, entitlement, preference, and audit data. |
| Redis | Provides live snapshots, API caching, rate-limit counters, short-lived locks, and de-duplication keys. |
| Managed event bus | Buffers normalized events and decouples live ingestion from consumers. |
| Search service | Provides full-text and faceted player/team/profile/ranking search. |
| CMS and object storage | Manages editorial content and stores optimized images or short video assets. |
| Observability | Collects traces, logs, metrics, provider health, and delivery-latency alerts. |

## 4. Technology Choices

| Area | Recommended Choice | Rationale |
|---|---|---|
| Web application | Next.js, React, and TypeScript | Server rendering and incremental rendering improve SEO, initial load, localization, and mobile performance. |
| Styling | Responsive component system with CSS variables | Supports breakpoints, dark/light modes, and accessible controls. |
| Application API | NestJS/TypeScript or a modular Java service | Clear domain boundaries, validation, authorization, and testability with manageable MVP operations. |
| Live workers | Go or TypeScript | Efficient provider polling and event normalization; Go is preferred for higher connection or fan-out pressure. |
| Live transport | SSE; WebSocket when bidirectional interaction is required | SSE has low implementation and mobile reconnection complexity for score/commentary streams. |
| Database | PostgreSQL | Transactions, strong consistency, indexing, JSON fields, and dependable account/match data. |
| Cache | Redis | Low-latency snapshots, API caching, de-duplication, locks, and rate limiting. |
| Event bus | Managed Kafka-compatible service | Durable ordering, replay, consumer isolation, and traffic-spike buffering. |
| Search | PostgreSQL search for the MVP; optional OpenSearch later | PostgreSQL search avoids an additional cluster until load tests demonstrate that ranking and profile search require specialized indexing. |
| Media storage | S3-compatible object storage and CDN | Reliable image/video storage and geographically closer delivery. |
| Identity | OIDC provider plus server-side authorization | Separates credential security from application logic and supports secure sessions. |
| Push | Firebase Cloud Messaging and APNs | Platform-native delivery for Android and Apple users. |
| CMS | Sanity, Strapi, or a managed equivalent | Structured article workflow and publication status. |
| Payments | Stripe or a comparable regional provider | Secure webhooks and subscription lifecycle management. |
| Observability | OpenTelemetry plus Prometheus/Grafana or cloud equivalents | End-to-end traces and alerts for feed health and live latency. |

External provider SDKs and APIs remain behind adapter interfaces so providers can be changed without changing application domains.

Technology selections are design-review decisions, not a request for parallel implementations. The initial MVP uses:

- Next.js/React/TypeScript for the web application
- NestJS/TypeScript for the modular API
- PostgreSQL as the system of record
- Redis for fast live snapshots and caches
- A managed event bus for replay and decoupled fan-out
- SSE for live delivery, with HTTP polling fallback

## 5. Data Flows

### 5.1 Live Match Data

1. The provider sends an update or exposes it for polling.
2. Ingestion maps provider identifiers to CricWorldz match identifiers.
3. Normalization validates fields, converts timestamps to UTC, rejects duplicates/stale events, and applies provider priority.
4. A normalized event is stored with a stable match and event key and published to the event bus.
5. Match consumers update PostgreSQL and Redis snapshots.
6. Live delivery pushes the changed state to subscribed clients.
7. The notification worker sends at most one notification for the event and preference.

Live events use at-least-once delivery and idempotent consumers. Redis cache entries and published events are not the durable source of truth. PostgreSQL stores processed event identifiers and delivery state with enough retention to cover provider replay and notification retry windows.

SSE events carry match ID and a monotonic match event ID. A reconnecting client sends `lastEventId`; the delivery service returns missing short-term replay events or a complete match snapshot with a new baseline. A stale/delayed indicator remains visible when catch-up cannot complete within the reconnect budget.

The ingestion-to-UI latency budget is:

- Provider emission to ingestion: 1 second P95
- Ingestion to event bus: 1 second P95
- Bus and durable persistence: 1 second P95
- Live fan-out to UI: 2 seconds P95

The system records provider, received, normalized, and delivered timestamps to measure the 5-second requirement.

### 5.2 Schedule and Series Data

1. Scheduled jobs ingest fixtures, squads, standings, and series metadata.
2. Records are normalized and stored with UTC timestamps and stable identifiers.
3. The domain API combines database records with Redis/CDN caches.
4. The web application converts displayed times to the browser or device timezone.
5. NRR and standings are calculated or validated from match results using competition rules.

The target production flow uses authoritative competition rules and a provider-backed source. In the current prototype, `/series` links to generated static detail routes. The series data is held in `apps/web/app/lib/demo-series.ts`; standings are derived from completed demo fixtures, excluding live and upcoming fixtures. The helper uses full quota overs for all-out innings and demo points of 2 for a win and 1 for a tie/no-result. These rules are illustrative only and must be replaced/configured by each competition's official rules before production.

### 5.3 Profile, Ranking and Editorial Data

1. Periodic jobs ingest profiles, rankings, records, and published editorial content.
2. PostgreSQL stores normalized records and provider attribution.
3. Search documents are synchronized to the search service.
4. Public editorial records are published only when they have an active published state.
5. The CDN caches public pages and media.

In the current prototype, `/profiles`, `/rankings`, and `/news` read fictional arrays bundled with their route modules. Search and category/format filters run in browser state; no provider, search index, CMS, or persistent editorial store is called.

### 5.4 Account, Subscription and Alerts

1. The identity provider authenticates the user.
2. Alert and subscription services enforce ownership server-side.
3. Payment webhooks update renewal, cancellation, and entitlement state.
4. API responses and ad decisions consult the server-side entitlement.
5. Verification failure defaults the user to the Free tier.

OIDC is used only for identity. A client-supplied tier is never accepted as authoritative. Notification workers read a server-committed preference version or cancellation tombstone so successful unsubscribe operations supersede stale notification snapshots.

The `/alerts` demo route is not this production flow. It lets a visitor select a demo team, match, and event types and displays a page-session confirmation only. It does not authenticate, persist, subscribe, or send.

### 5.5 Current Demo Page Flow

1. The browser requests the Next.js route.
2. Static demo records are rendered into the page.
3. Profile search, ranking/news filters, and alert controls update local component state.
4. The shared demo notice identifies all sample content as simulated.
5. Unknown series slugs resolve to a not-found page.

## 6. Deployment View

```mermaid
flowchart TB
    dns["DNS"]
    waf["WAF / DDoS Protection"]
    cdn["CDN"]
    lb["Load Balancer"]

    subgraph app_cluster["Application Cluster"]
        web["Next.js Instances"]
        api["API Instances"]
    end

    subgraph live_cluster["Live Cluster"]
        ingest["Ingestion Workers"]
        delivery["SSE / WebSocket Instances"]
        notify["Notification Workers"]
    end

    bus["Managed Event Bus"]
    pg["PostgreSQL Primary and Replica"]
    redis["Redis Cluster"]
    search["Search Cluster"]
    storage["Object Storage"]
    monitor["Monitoring and Alerting"]

    dns --> waf --> cdn
    waf --> lb --> web
    lb --> api
    cdn --> web
    api --> pg
    api --> redis
    api --> search
    ingest --> bus
    bus --> delivery
    bus --> notify
    delivery --> redis
    delivery --> pg
    web --> storage
    api --> storage
    app_cluster --> monitor
    live_cluster --> monitor
```

Stateless web/API instances scale separately from ingestion and live delivery. Redis and PostgreSQL provide shared state. Live connection count and fan-out are monitored separately from ordinary API traffic.

The application tier, managed event bus, PostgreSQL, Redis, and search fallback should be configured across at least two availability zones. The MVP recovery objectives are RPO 5 minutes and RTO 30 minutes. Backups and restore procedures require scheduled verification.

## 7. Scalability and Performance

- Store and read the current live snapshot from Redis before querying PostgreSQL.
- Use PostgreSQL for durable event de-duplication and notification delivery state.
- Reject events older than the latest committed match event.
- Detect sequence gaps and enter reconciliation/delayed state instead of silently filling missing balls.
- Broadcast normalized events through Redis or the event bus.
- Reconnect clients with the latest match snapshot or a resumable `lastEventId`.
- Cache public schedule, profile, ranking, and editorial responses.
- Paginate scorecards, news feeds, rankings, and records.
- Compress text responses and use adaptive media delivery.
- Scale ingestion separately from normal API traffic.
- Pre-load static assets and critical live-score content.

## 8. Reliability and Data Integrity

- Use stable provider and normalized identifiers as event keys.
- Reject provider events older than the latest valid event for a match.
- Store de-duplication keys for live events and notification deliveries.
- Detect sequence gaps and expose a delayed or reconciliation state.
- Preserve the last valid snapshot with a timestamp and stale indicator.
- Use idempotent consumers and transactional updates where possible.
- Retry provider and push failures with bounded exponential backoff.
- Reconcile standings and match state at match completion and on scheduled intervals.
- Verify provider replay and stale-event behavior in contract and replay tests.
- Test notification subscribe/unsubscribe races with the delivery worker.
- Test Redis, provider, event-bus, and database failure scenarios before production.
- Back up PostgreSQL and object data according to agreed recovery objectives.

## 9. Security and Privacy

- Use HTTPS for edge, application, provider, and payment communication.
- Use short-lived access tokens and securely rotated refresh credentials.
- Authorize account preferences, subscription operations, and data deletion server-side.
- Validate payment webhooks using signatures and replay protection.
- Store credentials in a managed secrets system and encrypt sensitive values at rest.
- Collect only account, preference, entitlement, and notification data required for the product.
- Redact secrets and payment values from logs and traces.
- Apply rate limits and bot protection to public and account APIs.

## 10. Failure Modes

| Failure | Response |
|---|---|
| Provider unavailable | Keep the last valid snapshot, show "live data delayed," and alert operations. |
| Duplicate or stale event | Reject by stable event key or event order. |
| Event bus unavailable | Preserve provider health signals and retry bounded buffered events. |
| Redis unavailable | Rebuild live snapshots from PostgreSQL and bypass caches. |
| Database unavailable | Serve cached public reads and return a clear degraded response for writes. |
| Push provider unavailable | Retry bounded deliveries and reconcile failed notification jobs. |
| Payment provider unavailable | Preserve the last verified entitlement and fail safely to Free if verification cannot be completed safely. |
| CMS unavailable | Continue serving cached published content. |

## 11. API Boundaries

Versioned public API groups include:

- `/matches`, `/matches/{id}`, `/matches/{id}/commentary`, `/matches/{id}/scorecard`
- `/schedules`, `/series/{id}`, `/series/{id}/standings`
- `/players/{id}`, `/teams/{id}`, `/rankings`, `/records`
- `/news`, `/news/{id}`
- `/account`, `/preferences/alerts`, `/subscription`

Provider and payment events remain internal and are not exposed directly to browser clients.

These are recommended production API boundaries, not endpoints currently implemented for the demo routes. Current UR-05 through UR-09 prototypes are frontend-only, apart from the foundation health/liveness API.

## 12. Requirements Traceability

| Requirements | Architectural Support |
|---|---|
| FR-01 / FR-02 | Provider ingestion, normalizer, Redis snapshots, event bus, and SSE/WebSocket delivery |
| FR-03 / FR-04 / FR-05 | Target: Cricket domain API, PostgreSQL, Redis, CDN cache, and series aggregation. Demo: static series fixtures/squads/results and client pages with derived standings/NRR. |
| FR-06 / FR-07 | Target: PostgreSQL, search, stable identities, and provider metadata. Demo: local fictional profile/ranking arrays with browser-side filters. |
| FR-08 | Target: CMS, editorial service, object storage, CDN, and publication-state checks. Demo: fictional category-filtered article summaries. |
| FR-09 | Target: Identity, persistent alert preferences, notification worker, FCM, and APNs. Demo: session-only preference controls; no delivery. |
| FR-10 | Next.js, CDN, responsive UI, localization bundles, and caches |
| Subscription requirements | Identity, subscription service, payment webhooks, and server-side entitlements |
| NFR-01 / NFR-02 | Independent live cluster, caching, event buffering, and horizontal scaling |
| NFR-03 | Stable event identifiers, de-duplication, replay, reconciliation, and backups |
| NFR-04 / NFR-05 | API authorization, HTTPS, secure identity, and accessible UI |
| NFR-06 / NFR-07 | Localization and responsive browser-compatible components |
| NFR-08 / NFR-09 | OpenTelemetry, dashboards, adapter boundaries, and versioned provider mappings |