# StackIt – Agent & Developer Collaboration Guide

## 1. Architecture & Coding Conventions
- **Backend Pattern:** `Route -> Middleware -> Controller -> Service -> Repository -> Prisma -> PostgreSQL`
- **Frontend Pattern:** Feature-sliced React (`client/src/features/<module>`) consuming shared primitives (`client/src/shared/components`) and centralized CSS tokens (`client/src/styles/tokens.css`).
- **CSS Rule:** Plain CSS and CSS Modules (`.module.css`) only. **Never install or use Tailwind CSS.**
- **Validation:** Use `zod` schemas on all `POST`/`PATCH` endpoints.
- **Error Handling:** Throw `AppError(message, statusCode, errors)` in services; catch via `asyncHandler` and format via `errorHandler`.

---

## 2. Strict Folder Ownership

| Developer | Backend (`server/src/modules/`) | Frontend (`client/src/features/`) |
| :--- | :--- | :--- |
| **Developer A** | `questions/`, `answers/`, `tags/`, `votes/`, `analytics/`, `recommendations/`, `ai-assistant/` | `questions/`, `answers/`, `tags/`, `votes/`, `analytics/`, `knowledge-graph/`, `ai-assistant/` |
| **Developer B** | `auth/`, `users/`, `notifications/`, `reputation/`, `badges/`, `admin/`, `moderation/` | `auth/`, `profile/`, `notifications/`, `leaderboard/`, `admin/`, `moderation/` |
| **Shared (Frozen)** | `config/`, `middleware/`, `shared/`, `prisma/schema.prisma`, `app.js`, `server.js` | `app/`, `shared/`, `styles/` |

---

## 3. Independence & Integration Rules
1. **Zero Cross-Developer Imports:** Developer A MUST NOT import anything from Developer B's folders, and vice versa.
2. **Mock Auth Adapter:** Developer A runs with `USE_MOCK_AUTH=true` and `VITE_USE_MOCK_AUTH=true`, using fixture user `11111111-1111-4111-8111-111111111111` (Alice Chen).
3. **Mock Event Bus:** Developer A emits domain events via `server/src/shared/eventBus.js`. Developer B tests notification/reputation handlers using mock event payloads.
4. **Git Workflow:**
   - `main`: Shared foundation (frozen during parallel sprints)
   - `feat/dev-a-qa-core`: Developer A branch
   - `feat/dev-b-identity-admin`: Developer B branch
5. **Testing:** Each developer writes and runs independent Vitest unit & Supertest integration tests in `server/tests/` (`*.devA.test.js` and `*.devB.test.js`).
