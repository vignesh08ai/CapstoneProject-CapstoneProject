# CricWorldz Functional and Non-Functional Requirements

## 1. Purpose

This document defines the functional and non-functional requirements for the CricWorldz cricket information platform based on the supplied user story document and subsequent stakeholder clarifications.

## 2. Scope

The MVP includes:

- Live Match Center
- Schedules and Series Hub
- Editorial and Multimedia
- Stats, Rankings, and Profiles
- User Engagement and Alerts

The selected MVP language scope is English, Tamil, and UK English. Additional Indian languages are deferred, despite the source document's broader "6+" language objective.

The current web prototype includes clearly labeled, fictional demo views for UR-05 through UR-09. These views demonstrate navigation and selected interactions only; they do not satisfy the provider-backed production requirements below. Provider-backed data, account persistence, official rankings, editorial CMS, and notification delivery remain unimplemented.

| Requirement | Current demo route | Prototype behavior | Not implemented in demo |
|---|---|---|---|
| UR-05 Series Hub | `/series`, `/series/{seriesId}` | Fictional fixtures, squads, completed results, standings, and calculated NRR | Provider-backed fixtures, competition-rule verification, live standings |
| UR-06 Profiles | `/profiles` | Client-side player/team search, fictional recent form and Test/ODI/T20I sample stats | Provider-backed career statistics, complete profile detail pages |
| UR-07 Rankings and records | `/rankings` | Client-side category/format filters, fictional team/player rankings and records | Official/current rankings and source attribution |
| UR-08 Editorial | `/news` | Client-side category filters and fictional article summaries | CMS, full article details, real reporting, media publishing |
| UR-09 Alerts | `/alerts` | Team/match/event controls and session-only confirmation | Authentication, saved preferences, push registration, actual delivery |

## 3. Terms

- **Live match:** A match whose state is currently being updated by an authorized cricket data feed.
- **Ball:** A legal or non-legal delivery for which a commentary record is available.
- **Registered user:** A user with an authenticated CricWorldz account.
- **Tier:** A subscription level that determines whether advertisements are displayed.
- **Authoritative feed:** An approved public or licensed provider supplying match, team, player, ranking, editorial, or series data.

## 4. Assumptions and Dependencies

1. Match, player, team, ranking, and series data will be obtained from public or licensed feeds.
2. The system will receive, transform, and display feed data under the terms of each applicable feed provider.
3. Editorial content will be managed through a CMS or supplied by an approved editorial system.
4. Subscription and payment behavior may require payment-provider configuration.
5. Live data availability and historical completeness depend on third-party provider coverage.
6. Local timezone and locale information will be available from the device or browser.

## 5. Functional Requirements

### FR-01: Real-Time Live Scoreboard

- The system shall display runs, wickets, overs, current run rate, required run rate, batting side, bowling side, and match status for a live match.
- The system shall update live match values automatically without a manual page refresh.
- The system shall display a clear live, completed, delayed, abandoned, or interrupted status.
- When an authoritative feed stops providing updates for a configured threshold, the system shall display a "live data delayed" state.
- The system shall retain the last known valid score when a temporary feed interruption occurs and shall not present stale data as current without indicating the delay.

**Acceptance criteria**

- A valid score event is displayed within 5 seconds under the normal supported network conditions.
- No manual refresh is required for scoreboard updates.
- Stale data is clearly identified during a provider interruption.

### FR-02: Ball-by-Ball Live Commentary

- The system shall present commentary in chronological order for the current innings.
- Each commentary record shall identify the over and ball, runs or wicket event, batter, bowler, and a plain-text description.
- The system shall tag milestones and key events, including 4, 6, wicket, 50, 100, fall of wicket, and other provider-supported milestones.
- The system shall permit users to navigate between innings and continue or pause automatic updates.
- The system shall preserve previous commentary during temporary feed interruptions.

**Acceptance criteria**

- A commentary entry for a completed ball appears in chronological order.
- Key event tags are applied consistently and are readable on mobile screens.

### FR-03: Comprehensive Match Scorecard

- The system shall provide separate batting and bowling scorecards for every available innings.
- Batting scorecards shall include player name, dismissal, runs, balls, fours, sixes, strike rate, and current/not-out state.
- Bowling scorecards shall include overs, maidens, runs conceded, wickets, economy, and applicable no-ball or wide indicators.
- The system shall display extras, fall of wickets, partnerships, and toss or match result information when provided.
- The system shall correctly identify innings number, innings status, and innings total.

**Acceptance criteria**

- All currently available innings are selectable and show a complete scorecard.
- N/A or unavailable values are differentiated from a valid zero value.

### FR-04: Categorized Match Schedule and Fixtures

- The system shall display upcoming, live, and completed matches in the visitor's local timezone.
- The system shall classify fixtures as International, Franchise League, Domestic, or Women's Cricket.
- The system shall allow filtering by match state and category.
- The system shall display venue, date, start time, participating teams, format, and match status.
- The system shall allow a user to open the corresponding match detail page.

**Acceptance criteria**

- Time values are converted to the browser or device timezone.
- Applying filters returns only fixtures that match all selected categories and states.

### FR-05: Series Hub and Points Tables

- The system shall provide a dedicated page for each series.
- A series page shall display fixtures, participating teams or squads, standings, match phase, and series status.
- Where applicable, the system shall display points, matches played, wins, losses, ties or no-results, and Net Run Rate.
- NRR calculations shall be based on the provider or governing competition rules.
- The system shall identify missing or not-yet-available standings data.

**Acceptance criteria**

- A team fixture or squad can be selected from the series page.
- Points and NRR values reconcile with the underlying match results.
- NRR is calculated as the aggregate runs-per-over scored minus aggregate runs-per-over conceded for eligible completed matches.
- Live and upcoming fixtures do not affect standings until a result is final.
- For an innings all out before the quota, the competition rule for overs faced/bowled is applied; provider or governing-body rules take precedence.
- Missing or incomplete innings data is not treated as a valid zero.

**Demo prototype criteria**

- `/series` lists the available demo series and links to a dedicated detail page.
- Each demo detail page displays fixtures, participating squads, and a points table.
- Demo standings are derived from completed demo fixture results; the live demo fixture is excluded.
- The displayed NRR values are computed from the sample innings data, and an all-out sample innings uses the configured innings quota.
- Unknown demo series identifiers return a not-found page.
- All fixture, squad, table, and NRR content is visibly identified as simulated and is not represented as official or current.

### FR-06: Player and Team Profiles

- The system shall provide searchable team and player profiles.
- Player profiles shall display career statistics, recent form, and format-wise statistics for Test, ODI, and T20I.
- Team profiles shall display recent matches, squad or roster data, format-wise records, and team ranking where available.
- The system shall show provider attribution and a last-updated time for externally sourced data.

**Acceptance criteria**

- Search results lead to a profile with no broken or placeholder-only identity fields.
- Format tabs show only data for the selected format.

**Demo prototype criteria**

- `/profiles` supports case-insensitive search over the demo profile name, role, and team/region.
- Users can filter results to players or teams; an unmatched query shows a clear empty state.
- Demo player cards show sample averages and recent form for Test, ODI, and T20I.
- Sample profiles are fictional and are not represented as verified career records.

### FR-07: Official Rankings and Records Explorer

- The system shall display team and player rankings for batting, bowling, and all-rounder categories across supported formats.
- The system shall allow ranking and record results to be filtered by format, gender, category, country, and relevant period.
- The system shall display ranking movement and last-updated information when supplied.
- The system shall provide an historical tournament records explorer.
- The system shall label provider data as official or non-official where provider metadata makes that distinction available.

**Acceptance criteria**

- Filters produce the correct supported ranking category and format.
- Historical records identify the match, series, player or team, and value.

**Demo prototype criteria**

- `/rankings` filters sample player rankings by format and batting, bowling, or all-rounder category.
- The page shows a separate sample team ranking table and sample historical records.
- All ratings, rank movements, and records are explicitly described as simulated rather than official/current ICC data.

### FR-08: Cricket News and Editorial Feed

- The system shall provide categorized news, previews, pitch reports, interviews, match reports, and expert analysis.
- Article pages shall display headline, author, publication time, category, body, and media attribution.
- The system shall support pagination or an equivalent incremental loading mechanism.
- The system shall display breaking-news or latest items first, subject to editorial priority.
- Media playback shall require visible consent or user initiation where required by the hosting policy.

**Acceptance criteria**

- Articles open from the feed and retain the selected category and article metadata.
- Invalid, unpublished, or removed articles do not appear in public feeds.

**Demo prototype criteria**

- `/news` filters fictional article summaries by News, Match Preview, Pitch Report, and Analysis categories.
- The page labels the content as fictional; it does not imply real reporting or provide a production CMS/article workflow.

### FR-09: Granular Match Alerts and Notifications

- Registered users shall be able to subscribe and unsubscribe from toss, start, wickets, 50, 100, result, and match-end notifications.
- Users shall be able to define preferences by team, match, and notification category.
- The system shall prevent duplicate delivery for the same event and preference.
- The system shall allow users to disable all cricket alerts without deleting their account.
- Alert delivery shall respect user notification consent and applicable platform settings.
- The system shall use secure account authentication and shall not send alerts for unsubscribed matches or teams.

**Acceptance criteria**

- A subscribed event produces no more than one notification for the associated event.
- An unsubscribed or deleted preference immediately suppresses future matching alerts.

**Demo prototype criteria**

- `/alerts` exposes team, match, and event-type controls for match start, toss, wickets, 50s, 100s, and result.
- Users can change selections and receive a session-only confirmation after saving.
- The UI explicitly states that no account is authenticated, no preference is persisted, and no notification is sent.

### FR-10: Lightweight, Low-Latency Mobile-First UI

- The system shall provide a responsive mobile-first layout for supported mobile and desktop viewport sizes.
- The system shall support a user-selectable light and dark mode.
- The system shall retain a clean, non-intrusive layout during live matches.
- The system shall provide readable fallback content where images or video are unavailable.
- The system shall support English, Tamil, and UK English localization for the MVP.

**Acceptance criteria**

- Core live score and commentary content is usable on a typical 4G/5G mobile connection.
- Dark mode, text, and controls remain readable and usable across supported breakpoints.

## 6. Account and Subscription Requirements

- The system shall support account creation and authentication for registered users.
- The system shall provide at least Free and Paid subscription tiers.
- Paid users shall not receive advertising when the active entitlement is valid.
- Free users shall receive advertising only in locations that do not cover score or commentary controls.
- The system shall verify tier entitlement on the server for protected behavior.
- The system shall record subscription status, renewal state, and cancellation state.
- The system shall fail safely by restoring the Free tier when a paid entitlement cannot be verified.
- The system shall support account deletion or account data removal consistent with the applicable privacy policy.

## 7. Non-Functional Requirements

### NFR-01 Performance

- Under normal operating conditions, 95 percent of live score updates shall reach the UI within 5 seconds of the provider event.
- The system shall achieve an initial page load under 3 seconds for the live-score landing view on a simulated 4G/5G mobile connection.
- The system shall support incremental loading for scorecards, news feeds, rankings, and historical records.

### NFR-02 Availability and Scalability

- The target availability for core live-score, schedules, and profile pages shall be 99.9 percent monthly, excluding planned maintenance.
- The architecture shall scale horizontally or through equivalent mechanisms during major-match traffic spikes.
- The system shall provide degraded read-only functionality if live updates are unavailable.

### NFR-03 Reliability and Data Integrity

- Stored live score events shall be ordered and de-duplicated by a stable match and event identifier.
- The system shall not overwrite a later valid match event with an older event.
- The system shall reconcile provider sequences and identify gaps or missing balls.
- Backups and recovery procedures shall preserve match data and registered-user data.

### NFR-04 Security and Privacy

- All external web communication shall use HTTPS.
- Authentication tokens shall be protected and must not be exposed in application logs or URLs.
- Personal data shall be limited to the purpose of account, preference, alert, and entitlement management.
- Authorization shall be enforced server-side for account and subscription operations.
- The system shall prevent unauthorized notification preference changes.

### NFR-05 Accessibility

- Core pages shall conform to WCAG 2.1 Level AA or an approved equivalent.
- Controls shall be keyboard accessible and have visible focus indicators.
- Status, score changes, alerts, and errors shall be exposed through appropriate accessible output.
- Text and controls shall maintain readable contrast in light and dark modes.

### NFR-06 Localization

- MVP strings shall be externalized for English, Tamil, and UK English.
- Language selection shall apply consistently to navigation, labels, notifications, and error messages.
- Data names that cannot be translated shall retain an approved English fallback.
- Expansion to at least six Indian languages remains a future requirement.

### NFR-07 Compatibility

- The system shall support the two latest stable desktop and mobile browser versions approved for release.
- The system shall support responsive layouts at common mobile, tablet, and desktop viewport widths.
- Unsupported browsers or features shall receive a clear compatibility fallback.

### NFR-08 Observability

- The system shall record structured logs and health metrics for data ingestion, live delivery, API latency, notification delivery, and subscription checks.
- Critical live-feed interruptions shall trigger operational alerts.
- The system shall not log passwords, notification credentials, or payment secrets.

### NFR-09 Maintainability

- Integrations with external providers shall be isolated behind adapters.
- Provider schemas, mapping rules, and sample fixtures shall be version-controlled.
- The system shall retain enough audit information to trace displayed values to their source record.

## 8. Data Quality and Error Handling

- Missing data shall be shown as unavailable, unknown, or not yet reported rather than fabricated.
- Provider timestamps shall be normalized to UTC internally and converted for display.
- Conflicting provider values shall be resolved by the configured provider priority or marked as conflicting.
- User-facing errors shall include a concise explanation and an available retry or fallback action.

## 9. Out of Scope for the Initial MVP

- Delivery of more than three MVP languages
- Native mobile applications, unless separately approved
- Advertising inventory optimization
- Advanced social features not listed in the user stories
- Predictive or sports-betting functionality

## 10. Requirements Validation Checklist

- A live score event is displayed within 5 seconds.
- A user can subscribe to and suppress each supported alert category.
- A paid user is not shown advertisements while entitlement is valid.
- Schedules, series, profiles, rankings, and editorial pages use the selected local timezone and locale.
- Provider failures display a clear delayed or unavailable state.
- Core views remain usable on mobile devices at 4G/5G network speeds.
- English, Tamil, and UK English strings are available from the localization framework.
