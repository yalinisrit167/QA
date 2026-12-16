# StackIt – System Architecture

## 1. High-Level Architecture

StackIt is structured as a **modular monolith** backend (Node.js + Express + Prisma + PostgreSQL) paired with a **feature-sliced React SPA** (Vite + Plain CSS/CSS Modules).

```mermaid
flowchart LR
    Client["React SPA (Vite + CSS Modules)"] -->|REST JSON /api/v1| Gateway["Express App (Helmet, CORS, RateLimit)"]
    Gateway --> AuthMW["Auth Adapter (Mock / JWT)"]
    AuthMW --> DevA["Dev A Modules: Questions, Answers, Tags, Votes, Analytics, AI"]
    AuthMW --> DevB["Dev B Modules: Auth, Users, Notifications, Reputation, Admin"]
    DevA -->|emitDomainEvent| EventBus["Shared In-Process EventBus"]
    EventBus -->|Subscribe| DevB
    DevA --> Prisma["Prisma ORM"]
    DevB --> Prisma
    Prisma --> DB[("PostgreSQL")]
    DevA -->|Abstraction| AIService["AI Provider / Deterministic Fallback"]
```

---

## 2. Backend Request Lifecycle

Every API request follows the strict layered pipeline:

```text
HTTP Request
  → Security Middleware (Helmet, CORS, Rate Limiter, JSON Parser)
  → Route Definition (/api/v1/<module>)
  → Auth Middleware (Mock Adapter in Dev A mode | JWT Verify in Production)
  → Validation Middleware (Zod schema validation)
  → Controller (Extracts params/body, calls Service, sends apiResponse)
  → Service (Business logic, authorization checks, emits domain events)
  → Repository (Prisma queries only)
  → PostgreSQL
```

### Error Handling
All unhandled or operational errors pass to `server/src/middleware/errorHandler.js` via `next(err)` or `asyncHandler`, returning the standardized `{ success: false, message, errors }` JSON payload.

---

## 3. Frontend Architecture

```text
client/src/
├── app/
│   ├── App.jsx             # Root providers & router
│   ├── Layout.jsx          # Sidebar + Topbar + Outlet
│   └── router.jsx          # Route table (shared + Dev A + Dev B slots)
├── shared/
│   ├── api/                # Axios instance with auth & error interceptors
│   ├── auth/               # AuthContext (supports Mock Auth & JWT)
│   ├── components/         # Button, Card, Badge, Modal, RichTextEditor, etc.
│   └── utils/              # Date formatting, Tiptap JSON helpers
├── features/
│   ├── questions/          # [Dev A] Feed, Ask, Detail
│   ├── answers/            # [Dev A] Answer list, editor, accept
│   ├── tags/               # [Dev A] Tag explorer, badges
│   ├── votes/              # [Dev A] Upvote/downvote controls
│   ├── analytics/          # [Dev A] Knowledge Gap Radar
│   ├── knowledge-graph/    # [Dev A] Interactive Knowledge Contribution Graph
│   ├── ai-assistant/       # [Dev A] Smart Question Assistant panel
│   ├── auth/               # [Dev B] Login, Register
│   ├── profile/            # [Dev B] Profile, Edit Profile, Badges
│   ├── notifications/      # [Dev B] Notification center
│   ├── leaderboard/        # [Dev B] Reputation leaderboard
│   └── admin/              # [Dev B] Admin dashboard, moderation, reports
└── styles/
    ├── tokens.css          # Design system CSS variables
    └── global.css          # Reset, typography, utility layout classes
```

---

## 4. Event-Driven Module Decoupling

To guarantee that Developer A and Developer B never import each other's modules:
1. Developer A's `answers.service.js` and `votes.service.js` call `eventBus.emitDomainEvent(...)`.
2. In standalone Developer A mode, `eventBus` logs events safely.
3. During integration, Developer B registers subscribers in `server/src/modules/notifications/` and `server/src/modules/reputation/`.

---

## 5. AI Service Abstraction

The Smart Question Assistant (`server/src/modules/ai-assistant/ai.provider.js`) exposes a single interface:

```js
analyzeQuestionDraft({ title, bodyText, existingQuestions, availableTags })
```

- **When `AI_API_KEY` is configured** and `AI_PROVIDER` is enabled, it calls the external LLM provider with a structured JSON prompt.
- **When `AI_API_KEY` is empty (default/hackathon fallback)**, it runs a deterministic NLP/token-similarity analyzer against PostgreSQL questions and tags to detect potential duplicates, evaluate clarity/missing context (e.g., missing code snippet, version, error message, or short description), and suggest tags.
- All responses include a disclaimer: `"AI-assisted suggestions are advisory and may not always be complete or exact."`

---

## 6. Deployment Architecture

- **Frontend:** Static bundle (`npm run build`) served via CDN / Nginx / Vercel.
- **Backend:** Stateless Node.js Express server (`npm start`) behind reverse proxy.
- **Database:** Managed PostgreSQL with Prisma connection pooling (`npx prisma migrate deploy`).
