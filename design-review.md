# CricWorldz Architecture Design Review

## 1. Review Scope

Reviewed [architecture.md](./architecture.md) against [requirements.md](./requirements.md), with emphasis on:

- 5-second live-update latency
- 99.9% availability and horizontal scaling
- Event ordering and data correctness
- Notification subscription correctness
- Account and paid-entitlement security
- Mobile performance and localization
- Operational recovery and observability

## 2. Executive Summary

The architecture is directionally suitable for the MVP. It uses a CDN and responsive web application, PostgreSQL for durable data, Redis for live snapshots, an event bus for decoupling, and adapter-based provider ingestion.

Before implementation, complete the following decisions:

1. Define live-event ordering and replay behavior.
2. Use PostgreSQL for durable de-duplication; Redis is only a fast-path cache.
3. Make notification preference changes and delivery an atomic, server-authorized workflow.
4. Define SSE reconnection and snapshot recovery behavior.
5. Set quantitative capacity, latency, recovery, and availability targets.
6. Select one technology per subsystem instead of retaining broad alternatives.
7. Add multi-AZ deployment and backup/recovery objectives.

## 3. Findings

### DR-01 — Live Event Ordering Is Not Fully Defined

**Severity:** Critical

The architecture records event identifiers but does not define how out-of-order events, provider gaps, replayed events, or simultaneous updates are committed.

**Decision:** Use a provider sequence when available. Otherwise use provider event timestamp plus provider-specific sequence and a deterministic tie-breaker. Match consumers must reject events older than the committed state. Reconciliation must run after sequence gaps.

**Status:** Agreed

### DR-02 — Durable De-duplication Is Missing

**Severity:** High

Redis keys can expire or be lost during restart. Replayed events could update a match or create duplicate push notifications.

**Decision:** Store processed event and delivery identifiers in PostgreSQL or a durable ledger with retention longer than provider replay and notification retry windows. Redis may cache recent keys only.

**Status:** Agreed

### DR-03 — Event Delivery Semantics Are Underspecified

**Severity:** High

At-least-once delivery is implied but replay behavior is not complete.

**Decision:** Consumers will be idempotent. Match updates use conditional writes. Notification sends use a unique event/preference key and durable delivery state.

**Status:** Agreed

### DR-04 — SSE Reconnection and Catch-Up Need Detail

**Severity:** High

The architecture mentions `lastEventId` without defining replay retention or snapshot fallback.

**Decision:** SSE events carry match ID and monotonic match event ID. On reconnect, the server sends missing events from short-term replay or returns a complete snapshot and new baseline. A stale/delayed state appears after a bounded reconnection period.

**Status:** Agreed

### DR-05 — Notification Preference Races

**Severity:** High

The notification worker could read stale preferences and deliver after an unsubscribe succeeds.

**Decision:** Preference reads and delivery authorization must use the latest server state or a versioned cancellation record that supersedes older snapshots. Unsubscribe must suppress future matching alerts immediately after success.

**Status:** Agreed

### DR-06 — Capacity and SLO Targets Are Missing

**Severity:** High

The architecture names scaling mechanisms but no match volume, connection count, fan-out, event volume, or size target is defined.

**Proposed baseline:** 100 concurrent live matches, 50,000 concurrent connections, and 250 provider events per second sustained across all matches. Validate with load testing before treating this as production capacity.

**Decision:** Produce a baseline and peak load model and report P95 latency at provider, ingestion, persistence, delivery, and UI stages.

**Status:** Proposed

### DR-07 — Availability Needs Recovery Objectives

**Severity:** High

No RPO, RTO, availability budget, multi-AZ model, or database recovery procedure is specified.

**Decision:** Deploy application and critical data tiers across at least two availability zones. MVP objectives will be RPO 5 minutes and RTO 30 minutes. Backup restores must be tested.

**Status:** Agreed

### DR-08 — Event-Bus Cost May Exceed MVP Need

**Severity:** Medium

A managed event bus adds cost and operational complexity at early scale.

**Decision:** Use a managed Kafka-compatible service for MVP replay and fan-out. Keep adapter boundaries so an alternate managed queue can replace it later. The ordering/de-duplication contract cannot change.

**Status:** Agreed

### DR-09 — Live Fan-Out Scaling Is Not Fully Specified

**Severity:** Medium

The design does not explain routing across delivery instances or shared live state.

**Decision:** Use stateless delivery instances with Redis or managed pub/sub fan-out and shared live snapshots. Reconnections may route to any healthy instance.

**Status:** Agreed

### DR-10 — Search Reconciliation Is Missing

**Severity:** Medium

Search documents could remain stale after profile or ranking failures.

**Decision:** Use versioned, idempotent search writes and periodic source/search reconciliation. PostgreSQL fallback search should be available for essential profiles if search is unavailable.

**Status:** Agreed

### DR-11 — Identity and Payment Trust Boundaries Need Explicitness

**Severity:** Critical

Client-supplied tier or entitlement values must never alter paid behavior.

**Decision:** OIDC provides identity only. Payment webhooks update a server-owned normalized entitlement record. Every paid behavior is authorized server-side.

**Status:** Agreed

### DR-12 — Provider Licensing and Attribution Are Unresolved

**Severity:** High

Public or licensed providers may impose caching, redistribution, attribution, or retention restrictions.

**Decision:** Record provider license, refresh, caching, attribution, and retention terms. Attach provider metadata to ingested records and displayed responses.

**Status:** Blocker until a provider is selected

### DR-13 — 5-Second Latency Has No Stage Budget

**Severity:** High

Polling and network hops can make the 5-second target infeasible.

**Decision:** Prefer provider push or sufficiently frequent polling. Proposed P95 stage budget:

- Provider to ingestion: 1 second
- Ingestion to bus: 1 second
- Bus and persistence: 1 second
- Live fan-out to UI: 2 seconds

**Status:** Agreed

### DR-14 — Test Strategy Is Not Defined

**Severity:** Medium

Replay, stale events, notification races, provider failures, and latency need explicit verification.

**Decision:** Add provider contract tests, event replay tests, live-load tests, Redis/provider/bus failure tests, notification unsubscribe-race tests, and UI delivery latency tests.

**Status:** Agreed

### DR-15 — Demo Views Must Not Be Mistaken for Production Requirements

**Severity:** High

The web prototype now exposes routes for series, profiles, rankings, editorial content, and alerts, but uses fictional in-memory data. These routes demonstrate navigation and selected interactions; they do not satisfy the provider-backed data, official ranking, CMS, account persistence, or notification-delivery requirements.

**Decision:** Keep the simulated-data banner visible on every demo route. Document each route's simulated behavior and production gaps in requirements, architecture, code review, and verification documents. Do not describe the demo as fulfilling the production user stories.

**Status:** Agreed

### DR-16 — Demo Net Run Rate Rules Need Explicit Boundaries

**Severity:** Medium

NRR is competition-specific; using a generic formula or treating partial data as final could produce misleading standings.

**Decision:** The demo calculates NRR only from completed fixtures with supplied innings. It uses full quota overs for all-out innings and 2 points for wins, 1 for ties/no-results as illustrative demo rules. Production calculations must use the governing competition rules, authoritative result state, and provider data.

**Status:** Agreed for prototype; production rule configuration remains required

### DR-17 — Alert Preferences Are Not Persisted or Delivered

**Severity:** High

The new alert screen lets a visitor select preferences but has no identity, persistence, consent storage, queue, deduplication, or push integration.

**Decision:** Label the UI as demo-only; save confirmation is page-session state only and must explicitly say no notification was sent. Production UR-09 remains blocked on identity, preference persistence, provider events, delivery deduplication, and push provider decisions.

**Status:** Agreed

## 4. Agreed Design Decisions

| ID | Decision |
|---|---|
| DD-01 | Use Next.js/React/TypeScript for the web application and NestJS/TypeScript for the modular MVP API. |
| DD-02 | Use PostgreSQL for durable match, account, entitlement, alert, editorial, and audit data. |
| DD-03 | Redis is a cache and live snapshot store, not the source of truth or durable de-duplication store. |
| DD-04 | Use a managed event bus for live replay and decoupled fan-out. |
| DD-05 | Use SSE for MVP live delivery, plus HTTP polling fallback; reserve WebSocket for a future bidirectional requirement. |
| DD-06 | Use provider push or sufficiently frequent polling behind provider adapters. |
| DD-07 | Use at-least-once event delivery with durable de-duplication and idempotent consumers. |
| DD-08 | Never trust client-supplied tier or alert-preference authority. |
| DD-09 | Use OIDC for identity and a payment provider for billing webhooks. |
| DD-10 | Deploy application and critical data tiers across at least two availability zones. |
| DD-11 | Provider selection and licensing is an implementation blocker. |
| DD-12 | Do not provision OpenSearch for initial implementation unless PostgreSQL search fails the accepted load or quality threshold. |
| DD-13 | UR-05 through UR-09 demo routes use fictional frontend data and local state only; they are prototypes, not production requirement fulfillment. |
| DD-14 | Demo series standings include completed fixtures only and use illustrative win/tie points and all-out quota rules. Production NRR and points must follow each governing competition. |
| DD-15 | Demo alert controls never persist an account preference or send a notification. |

## 5. Remaining Open Questions

1. Which provider or providers are approved, and what are their licensing, SLA, replay, and caching terms?
2. Which OIDC and payment vendors are approved for the target geography?
3. What concurrent-match, connection, and event-volume targets should replace the proposed baseline?
4. What live-event audit and notification delivery retention periods apply?
5. Are refund, chargeback, grace-period, and paid-tier removal rules required?
6. Is web push required in addition to FCM/APNs?

## 6. Production Readiness Gate

Production feature implementation or deployment should not proceed until:

- DR-12 has an approved provider and license decision.
- Identity and payment providers are selected.
- Capacity and recovery objectives are accepted.
- Provider fixture and replay contracts exist.
- Notification unsubscribe-race tests pass.
- A load test demonstrates P95 live delivery within 5 seconds.
- Demo data has been replaced by approved provider/CMS data for any route claimed as production-ready.
- Official ranking sources and governing competition NRR/points rules are verified.
- UR-09 has real authenticated preference persistence, consent handling, deduplicated delivery, and push integration.