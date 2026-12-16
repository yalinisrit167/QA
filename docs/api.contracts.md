# StackIt – REST API Contracts

**Base URL:** `/api/v1`  
**Content-Type:** `application/json`  
**Standard Envelope:**
- Success: `{ "success": true, "message": "...", "data": ..., "meta"?: { page, limit, total, totalPages } }`
- Error: `{ "success": false, "message": "...", "errors": [] }`

---

## 1. Authentication (Owner: Developer B)

| Method | Path | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | - | Register new user (`name`, `email`, `password`). Returns `201` + `{ user, token }`. |
| `POST` | `/auth/login` | Public | - | Authenticate user (`email`, `password`). Returns `200` + `{ user, token }`. |
| `GET` | `/auth/me` | Required | Any | Get current authenticated user profile. Returns `200`. |
| `POST` | `/auth/logout` | Required | Any | Logout current session. Returns `200`. |

---

## 2. Users & Reputation (Owner: Developer B)

| Method | Path | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/users/:id` | Public | - | Get public user profile, stats, and badges. `404` if not found. |
| `PATCH` | `/users/me` | Required | Any | Update own `name`, `bio`, `avatarUrl`. `200`. |
| `GET` | `/users/:id/reputation` | Public | - | Get user reputation score, contributor level, and transaction history. |
| `GET` | `/users/:id/badges` | Public | - | Get user topic-based badges. |
| `GET` | `/leaderboard` | Public | - | Top contributors ranked by reputation. |

---

## 3. Questions (Owner: Developer A)

### `GET /questions`
- **Auth:** Public (optional auth)
- **Query Params:** `page` (default 1), `limit` (default 10), `sort` (`newest` | `oldest` | `votes` | `unanswered`), `tag` (tag slug or id), `q` (search text)
- **Response `200`:** Array of questions with author summary, tags, `answerCount`, `totalVotes`, `hasAcceptedAnswer`.

### `GET /questions/search`
- **Auth:** Public
- **Query Params:** `q`, `tag`, `sort`, `page`, `limit`
- **Response `200`:** Paginated matching questions.

### `POST /questions`
- **Auth:** Required (`ACTIVE` user)
- **Body:** `{ title: string (min 10), content: object (Tiptap JSON), tags: string[] (1..5 tag names) }`
- **Response `201`:** Created question with tags and author. Emits `QUESTION_CREATED`.
- **Errors:** `400` validation error, `401` unauthorized.

### `GET /questions/:id`
- **Auth:** Public
- **Response `200`:** Full question details, tags, author, answers summary, related questions by shared tags. `404` if missing or removed.

### `PATCH /questions/:id`
- **Auth:** Required (Author or `ADMIN`)
- **Body:** `{ title?, content?, tags? }`
- **Response `200`:** Updated question. `403` if not owner.

### `DELETE /questions/:id`
- **Auth:** Required (Author or `ADMIN`)
- **Response `200`:** Soft-deletes/removes question. `403` if not owner.

---

## 4. Answers (Owner: Developer A)

### `GET /questions/:questionId/answers`
- **Auth:** Public
- **Query Params:** `sort` (`votes` | `newest`)
- **Response `200`:** List of answers with author trust signals (author reputation, topic answer count), `voteScore`, `userVote`, `isAccepted`, `references`.

### `POST /questions/:questionId/answers`
- **Auth:** Required
- **Body:** `{ content: object (Tiptap JSON), references?: string[] }`
- **Response `201`:** Created answer. Emits `ANSWER_CREATED`.

### `PATCH /answers/:id`
- **Auth:** Required (Author or `ADMIN`)
- **Body:** `{ content?, references? }`
- **Response `200`:** Updated answer. `403` if not owner.

### `DELETE /answers/:id`
- **Auth:** Required (Author or `ADMIN`)
- **Response `200`:** Deletes answer. `403` if not owner.

### `POST /answers/:id/accept`
- **Auth:** Required (Question Author only)
- **Response `200`:** Marks this answer as accepted (and unmarks any previously accepted answer on the same question). Emits `ANSWER_ACCEPTED`. `403` if caller is not the question author.

---

## 5. Votes (Owner: Developer A)

### `POST /answers/:id/vote`
- **Auth:** Required
- **Body:** `{ value: 1 | -1 }`
- **Behavior:** Upserts vote for `(answerId, userId)`. Prevents self-voting (`400`) and duplicate identical votes; updates `Answer.voteScore` atomically. Emits `ANSWER_VOTED`.
- **Response `200`:** `{ answerId, voteScore, userVote }`.

### `DELETE /answers/:id/vote`
- **Auth:** Required
- **Response `200`:** Removes user's vote and updates `Answer.voteScore`.

---

## 6. Tags (Owner: Developer A)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/tags` | Public | List tags with question counts (`?q=` filter, `?popular=true`). |
| `GET` | `/tags/:id/questions` | Public | List questions associated with tag ID or slug. |
| `POST` | `/tags` | Required | Create a new tag (`{ name, description? }`). |
| `POST` | `/tags/:id/follow` | Required | Toggle follow/unfollow on a tag. |

---

## 7. Analytics, AI Assistant & Discovery (Owner: Developer A)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/analytics/knowledge-gaps` | Public | Real DB-computed gap metrics per tag (total, unanswered, unanswered ratio, avg wait time, gap severity). |
| `GET` | `/analytics/contributions` | Public | Contribution trends & tag activity breakdown. |
| `GET` | `/recommendations` | Public/Auth | Personalized question & contributor recommendations based on followed tags and unanswered priorities. |
| `POST` | `/ai/question-assistance` | Required | Analyzes `{ title, bodyText, tags }` for similar questions, clarity, missing context, and suggested tags. |
| `GET` | `/knowledge-graph` | Public | Graph nodes & edges (`tags`, `questions`, `contributors`) from live DB data. |

---

## 8. Notifications (Owner: Developer B)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/notifications` | Required | List current user's notifications (`?unreadOnly=true`). |
| `PATCH` | `/notifications/:id/read` | Required | Mark notification as read. |
| `PATCH` | `/notifications/read-all` | Required | Mark all user notifications as read. |

---

## 9. Administration & Moderation (Owner: Developer B)

| Method | Path | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/admin/dashboard` | Required | `ADMIN` | Platform stats (users, questions, answers, pending reports). |
| `GET` | `/admin/users` | Required | `ADMIN` | Search and list users with status & role filters. |
| `PATCH` | `/admin/users/:id/status` | Required | `ADMIN` | Update user status (`ACTIVE`, `SUSPENDED`, `BANNED`). |
| `GET` | `/admin/reports` | Required | `ADMIN` | List reported questions/answers/users. |
| `POST` | `/admin/reports/:id/action` | Required | `ADMIN` | Resolve/dismiss report or remove content. |
| `GET` | `/admin/moderation-history` | Required | `ADMIN` | Audit log of moderation actions. |
| `POST` | `/reports` | Required | `USER`/`ADMIN` | Submit a content/user report. |
