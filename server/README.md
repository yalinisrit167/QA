# StackIt Backend (`server/`)

Modular Express + Prisma + PostgreSQL REST API for StackIt.

## Setup

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

## Independent Development Modes

- **Developer A:** Set `USE_MOCK_AUTH=true` in `.env`. Protected routes automatically authenticate as fixture user Alice Chen (`11111111-1111-4111-8111-111111111111`).
- **Developer B:** Uses `server/src/shared/eventBus.js` and `server/src/shared/fixtures.js` to test notifications, reputation, and moderation independently.

## Testing

```bash
npm test
```
