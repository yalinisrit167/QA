# StackIt – Shared Foundation Contract

> **Purpose:** This document is the single source of truth for **Developer A** and **Developer B** to work **100% independently and in parallel** without waiting for each other's code, authentication, or modules.

---

## 1. Agreed Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, JavaScript (ESModules), HTML5, Plain CSS & CSS Modules (no Tailwind), React Router DOM v6, Axios, Lucide React, Tiptap (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-link`, `@tiptap/extension-image`), Recharts |
| **Backend** | Node.js (>= 18), Express.js, JavaScript, REST API (`/api/v1`), JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, `express-rate-limit`, `zod` validation |
| **Database** | PostgreSQL, Prisma ORM |
| **Testing** | Vitest + Supertest (backend), Vitest + React Testing Library (frontend) |

---

## 2. Project Folder Structure (Strict 3-Root Rule)

```text
StackIt/
├── client/                 # Frontend React + Vite application
│   ├── src/
│   │   ├── app/            # Router, App shell, Layout
│   │   ├── shared/         # Shared API client, CSS, UI components, mock auth
│   │   ├── features/       # Feature modules (strictly partitioned A vs B)
│   │   └── styles/         # Global CSS tokens & base styles
│   ├── .env.example
│   └── package.json
├── server/                 # Backend Node.js + Express + Prisma application
│   ├── prisma/             # schema.prisma, migrations/, seed.js
│   ├── src/
│   │   ├── config/         # env.js, db.js
│   │   ├── middleware/     # errorHandler, validate, rateLimiter, authAdapter
│   │   ├── shared/         # apiResponse, eventBus, fixtures, mockAuth
│   │   └── modules/        # Feature modules (strictly partitioned A vs B)
│   ├── tests/
│   ├── .env.example
│   └── package.json
└── docs/                   # 9 architecture & contract documents
```

---

## 3. Common API Response Format

All backend endpoints MUST use `server/src/shared/apiResponse.js`:

### Success Response
```json
{
  "success": true,
  "message": "Question created successfully",
  "data": {}
}
```

### Paginated Success Response
```json
{
  "success": true,
  "message": "Questions fetched successfully",
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "title", "message": "Title must be at least 10 characters" }
  ]
}
```

---

## 4. Shared Fixture IDs (Stable UUIDs)

Both Developer A and Developer B MUST use these exact UUIDs in seeds, mocks, and tests so integration is seamless.

### Users
| Entity | UUID | Details |
| :--- | :--- | :--- |
| **Alice Chen (Primary Dev A Mock User)** | `11111111-1111-4111-8111-111111111111` | `alice@stackit.dev`, role: `USER`, status: `ACTIVE`, reputation: `420` |
| **Bob Martinez** | `22222222-2222-4222-8222-222222222222` | `bob@stackit.dev`, role: `USER`, status: `ACTIVE`, reputation: `185` |
| **Carol Admin** | `33333333-3333-4333-8333-333333333333` | `carol@stackit.dev`, role: `ADMIN`, status: `ACTIVE`, reputation: `950` |

### Tags
| Tag | UUID |
| :--- | :--- |
| `react` | `aaaa1111-1111-4111-8111-111111111111` |
| `javascript` | `aaaa2222-2222-4222-8222-222222222222` |
| `postgresql` | `aaaa3333-3333-4333-8333-333333333333` |
| `nodejs` | `aaaa4444-4444-4444-8444-444444444444` |
| `prisma` | `aaaa5555-5555-4555-8555-555555555555` |

### Questions & Answers
| Entity | UUID | Summary |
| :--- | :--- | :--- |
| Question 1 | `bbbb1111-1111-4111-8111-111111111111` | "How to prevent infinite re-renders in React useEffect?" (Author: Alice) |
| Question 2 | `bbbb2222-2222-4222-8222-222222222222` | "Best practices for Prisma connection pooling in Express?" (Author: Bob) |
| Question 3 | `bbbb3333-3333-4333-8333-333333333333` | "How to index JSONB columns in PostgreSQL for Tiptap documents?" (Author: Alice, Unanswered) |
| Answer 1 | `cccc1111-1111-4111-8111-111111111111` | Answer to Q1 by Bob (`isAccepted: true`) |
| Answer 2 | `cccc2222-2222-4222-8222-222222222222` | Answer to Q2 by Alice (`isAccepted: false`) |

---

## 5. Mock Authentication Contract (For Developer A)

- Controlled by `USE_MOCK_AUTH=true` in `server/.env` and `VITE_USE_MOCK_AUTH=true` in `client/.env`.
- Middleware `server/src/middleware/authMiddleware.js` delegates to `mockAuthAdapter` when `USE_MOCK_AUTH=true`.
- Default mock `req.user`:
  ```js
  {
    id: '11111111-1111-4111-8111-111111111111',
    email: 'alice@stackit.dev',
    name: 'Alice Chen',
    role: 'USER',
    status: 'ACTIVE'
  }
  ```
- Optional override headers for testing different users: `x-mock-user-id` and `x-mock-user-role`.
- When Developer B's real JWT auth is integrated, `USE_MOCK_AUTH=false` switches the adapter seamlessly without changing any Developer A controller or service.

---

## 6. Mock Event Contract (Between Dev A and Dev B)

All cross-domain side effects (notifications, reputation updates) use `server/src/shared/eventBus.js`:

```js
emitDomainEvent(eventName, payload)
```

Standard events:
- `ANSWER_CREATED`: `{ questionId, answerId, questionAuthorId, answerAuthorId, questionTitle }`
- `ANSWER_ACCEPTED`: `{ questionId, answerId, questionAuthorId, answerAuthorId, tagIds }`
- `ANSWER_VOTED`: `{ answerId, voterId, answerAuthorId, value, previousValue }`
- `QUESTION_CREATED`: `{ questionId, authorId, title, tagIds }`
- `MODERATION_ACTION`: `{ targetUserId, actionType, reason, adminId }`

Developer A emits these events; Developer B subscribes handlers to them. In standalone mode, `eventBus.js` logs events to stdout.

---

## 7. Environment Variables

### `server/.env.example`
```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/stackit?schema=public"
JWT_SECRET="replace-with-strong-secret-in-production"
JWT_EXPIRES_IN="7d"
CLIENT_URL="http://localhost:5173"
USE_MOCK_AUTH=true
AI_API_KEY=""
AI_PROVIDER="fallback"
```

### `client/.env.example`
```env
VITE_API_BASE_URL="http://localhost:5000/api/v1"
VITE_USE_MOCK_AUTH=true
```

---

## 8. Local Setup Instructions

```bash
# 1. Backend setup
cd server
cp .env.example .env
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev          # Runs on http://localhost:5000

# 2. Frontend setup (in a new terminal)
cd client
cp .env.example .env
npm install
npm run dev          # Runs on http://localhost:5173
```

---

## 9. Integration Checklist (Post-Independent Completion)

- [ ] Set `USE_MOCK_AUTH=false` and `VITE_USE_MOCK_AUTH=false`
- [ ] Wire `authMiddleware` to Developer B's JWT verification service
- [ ] Register Developer B's notification & reputation listeners on `eventBus`
- [ ] Mount Developer B's routes (`/auth`, `/users`, `/notifications`, `/admin`) in `server/src/app.js`
- [ ] Mount Developer B's frontend pages in `client/src/app/router.jsx`
- [ ] Run end-to-end tests across all flows
