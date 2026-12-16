# Developer B – Identity, Community and Administration Work Allocation

> **Independence Guarantee:** Developer B can build, run, and test 100% of assigned features immediately using the shared Prisma schema, fixture IDs, and mock Q&A domain events, without waiting for Developer A's Q&A modules.

---

## 1. Owned Folders

### Backend (`server/src/modules/`)
- `auth/` (Register, login, JWT issue/verify, `/auth/me`, logout)
- `users/` (Public profile, edit own profile, avatar support)
- `notifications/` (List notifications, mark read, mark all read, event subscribers)
- `reputation/` (Reputation transaction ledger, contributor levels, leaderboard, event subscribers)
- `badges/` (Topic-based badge awarding & queries)
- `admin/` (Dashboard stats, user search, user status suspension/banning)
- `moderation/` (Report submission, report resolution, content removal, moderation audit log)

### Frontend (`client/src/features/`)
- `auth/` (LoginPage, RegisterPage)
- `profile/` (ProfilePage, EditProfilePage, BadgeList, ReputationCard)
- `notifications/` (NotificationsPage, NotificationBell, NotificationItem)
- `leaderboard/` (LeaderboardPage)
- `admin/` (AdminDashboardPage, UserManagementPage)
- `moderation/` (ContentModerationPage, ModerationHistoryPage, ReportModal)

---

## 2. API Contracts Implemented by Developer B
- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, `POST /api/v1/auth/logout`
- `GET /api/v1/users/:id`, `PATCH /api/v1/users/me`, `GET /api/v1/users/:id/reputation`, `GET /api/v1/users/:id/badges`, `GET /api/v1/leaderboard`
- `GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`, `PATCH /api/v1/notifications/read-all`
- `GET /api/v1/admin/dashboard`, `GET /api/v1/admin/users`, `PATCH /api/v1/admin/users/:id/status`, `GET /api/v1/admin/reports`, `POST /api/v1/admin/reports/:id/action`, `GET /api/v1/admin/moderation-history`, `POST /api/v1/reports`

---

## 3. Mock Event Fixtures for Independent Testing
Developer B triggers `emitDomainEvent` in unit/integration tests using the shared fixture UUIDs (`11111111-...`, `22222222-...`, `bbbb1111-...`, `cccc1111-...`) to verify:
- Notification creation on `ANSWER_CREATED`, `ANSWER_ACCEPTED`, `ANSWER_VOTED`, `MODERATION_ACTION`.
- Idempotent reputation calculation on `ANSWER_VOTED` (+10/-2) and `ANSWER_ACCEPTED` (+15).

---

## 4. Independent Run & Test Commands
```bash
# Backend tests (Dev B)
cd server
npm test -- tests/auth.devB.test.js

# Start backend + frontend
cd server && npm run dev
cd client && npm run dev
```

## 5. Git Branch
`git checkout -b feat/dev-b-identity-admin`

## 6. Completion Checklist
- [ ] Register, login, JWT middleware, bcrypt hashing
- [ ] Profile & Edit Profile with avatar URL support
- [ ] Notifications center with unread count & mark-all-read
- [ ] Idempotent reputation ledger & topic badges
- [ ] Leaderboard page
- [ ] Admin dashboard, user management, report moderation & audit history
- [ ] Unit & integration tests passing independently
