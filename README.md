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

4. Generate the Prisma client:

   ```powershell
   npm exec -w apps/api prisma generate
   ```

5. Apply the database migration:

   ```powershell
   npm run prisma:migrate
   ```

6. Start the applications:

   ```powershell
   npm run dev
   ```

- Web: `http://localhost:3000`
- API health: `http://localhost:4000/api/health`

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

