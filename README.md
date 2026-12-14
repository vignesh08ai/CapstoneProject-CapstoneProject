# CricWorldz Foundation

## Prerequisites

- Node.js 22 or later
- Docker Desktop or a compatible Docker Compose environment

## Local Setup

1. Copy `.env.example` to `.env`.
2. Start infrastructure:

   ```powershell
   docker compose up -d
   ```

3. Install dependencies:

   ```powershell
   npm install
   ```

4. Apply the database migration:

   ```powershell
   npm run prisma:migrate
   ```

5. Start the applications:

   ```powershell
   npm run dev
   ```

- Web: `http://localhost:3000`
- API health: `http://localhost:4000/api/health`

The home page currently displays fictional demo match data. It is explicitly labeled as simulated and is not connected to a live cricket provider.

The demo also includes `/series`, `/profiles`, `/rankings`, `/news`, and `/alerts`. Series pages calculate standings and Net Run Rate from fictional completed results. Profile search and page filters run locally in the browser. Alert preferences are session-only and do not send notifications or require an account.

## Validation

```powershell
npm test
npm run build
```

Run the complete local verification suite:

```powershell
npm run verify
```

The provider, identity, payment, notification, and live-match implementations remain blocked until their external contracts and vendor approvals are complete.

