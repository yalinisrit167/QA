# StackIt – Database Schema Specification

> **ORM:** Prisma ORM  
> **Database:** PostgreSQL  
> **Primary Keys:** UUID (`@id @default(uuid())`)

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Question : asks
    User ||--o{ Answer : writes
    User ||--o{ Vote : casts
    User ||--o{ Notification : receives
    User ||--o{ FollowedTag : follows
    User ||--o{ ReputationTransaction : earns
    User ||--o{ UserBadge : holds
    User ||--o{ Report : submits
    User ||--o{ ModerationAction : performs

    Question ||--o{ Answer : has
    Question ||--o{ QuestionTag : tagged_with
    Tag ||--o{ QuestionTag : applied_to
    Tag ||--o{ FollowedTag : followed_by
    Answer ||--o{ Vote : receives
```

---

## 2. Core Models & Constraints

### 2.1 `User`
- `id` (UUID, PK)
- `email` (String, Unique)
- `passwordHash` (String)
- `name` (String)
- `bio` (String, Nullable)
- `avatarUrl` (String, Nullable)
- `role` (Enum `Role`: `USER`, `ADMIN`, default `USER`)
- `status` (Enum `AccountStatus`: `ACTIVE`, `SUSPENDED`, `BANNED`, default `ACTIVE`)
- `reputation` (Int, default `0`)
- `createdAt`, `updatedAt` (DateTime)

### 2.2 `Question`
- `id` (UUID, PK)
- `title` (String)
- `content` (Json — Tiptap JSON document)
- `plainText` (String — extracted plain text for full-text/ILIKE search & AI similarity)
- `authorId` (UUID, FK -> `User.id`)
- `acceptedAnswerId` (UUID, Nullable, Unique)
- `viewCount` (Int, default `0`)
- `isRemoved` (Boolean, default `false`)
- `createdAt`, `updatedAt` (DateTime)
- **Indexes:** `authorId`, `createdAt`, `isRemoved`

### 2.3 `Answer`
- `id` (UUID, PK)
- `questionId` (UUID, FK -> `Question.id`, Cascade delete)
- `authorId` (UUID, FK -> `User.id`)
- `content` (Json — Tiptap JSON document)
- `plainText` (String)
- `isAccepted` (Boolean, default `false`)
- `voteScore` (Int, default `0` — denormalized score updated atomically in vote transactions)
- `references` (String[], optional supporting links)
- `isRemoved` (Boolean, default `false`)
- `createdAt`, `updatedAt` (DateTime)
- **Indexes:** `questionId`, `authorId`, `voteScore`

### 2.4 `Tag` & `QuestionTag`
- `Tag`: `id` (UUID, PK), `name` (String, Unique, lowercase slug), `description` (String, Nullable), `createdAt`
- `QuestionTag`: `questionId` (UUID, FK), `tagId` (UUID, FK) — Composite PK `@@id([questionId, tagId])` prevents duplicate tag associations.

### 2.5 `Vote`
- `id` (UUID, PK)
- `answerId` (UUID, FK -> `Answer.id`, Cascade delete)
- `userId` (UUID, FK -> `User.id`, Cascade delete)
- `value` (Int: `+1` or `-1`)
- `createdAt`, `updatedAt`
- **Unique Constraint:** `@@unique([answerId, userId])` ensures a user cannot vote multiple times on the same answer.

### 2.6 `Notification`
- `id` (UUID, PK)
- `userId` (UUID, FK -> `User.id`, Cascade delete)
- `type` (Enum `NotificationType`: `ANSWER_RECEIVED`, `ANSWER_UPVOTED`, `ANSWER_ACCEPTED`, `RECOMMENDATION`, `MODERATION`)
- `title` (String)
- `message` (String)
- `link` (String, Nullable)
- `isRead` (Boolean, default `false`)
- `createdAt` (DateTime)
- **Indexes:** `[userId, isRead, createdAt]`

### 2.7 `FollowedTag`, `ReputationTransaction`, `UserBadge`
- `FollowedTag`: `userId`, `tagId` (`@@id([userId, tagId])`)
- `ReputationTransaction`: `id`, `userId`, `points` (Int), `reason` (String), `sourceType` (`ANSWER_UPVOTE`, `ANSWER_ACCEPTED`, `ANSWER_CREATED`), `sourceId` (String), `createdAt`. Unique constraint `@@unique([userId, sourceType, sourceId])` prevents awarding points repeatedly for the same event.
- `UserBadge`: `id`, `userId`, `name` (String), `topic` (String, Nullable), `tier` (`BRONZE`, `SILVER`, `GOLD`), `awardedAt`.

### 2.8 `Report` & `ModerationAction`
- `Report`: `id`, `reporterId`, `targetType` (`QUESTION`, `ANSWER`, `USER`), `targetId`, `reason`, `status` (`PENDING`, `RESOLVED`, `DISMISSED`), `createdAt`, `resolvedAt`
- `ModerationAction`: `id`, `adminId`, `targetUserId` (Nullable), `targetType`, `targetId`, `action` (`SUSPEND_USER`, `BAN_USER`, `RESTORE_USER`, `REMOVE_CONTENT`, `DISMISS_REPORT`), `reason`, `createdAt`

---

## 3. Migration Ownership Rules

1. The initial schema (`prisma/schema.prisma`) is frozen in Phase 3 before parallel development starts.
2. Neither Developer A nor Developer B should modify `schema.prisma` unilaterally during parallel sprints.
3. Any schema change requires agreement from both developers and a single coordinated Prisma migration.
