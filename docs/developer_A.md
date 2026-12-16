# Developer A – Q&A and Knowledge Core Work Allocation

> **Independence Guarantee:** Developer A can build, run, and test 100% of assigned features immediately using `USE_MOCK_AUTH=true` and `server/src/shared/eventBus.js`, without waiting for Developer B's authentication, profile, or notification modules.

---

## 1. Owned Folders

### Backend (`server/src/modules/`)
- `questions/` (CRUD, search, tag filtering, sorting, related questions)
- `answers/` (CRUD, sorting, accept answer, trust indicators)
- `tags/` (CRUD, popular tags, follow/unfollow, tag questions)
- `votes/` (Upvote/downvote, toggle/change, atomic score update)
- `analytics/` (Knowledge Gap Radar, Contribution stats, Knowledge Graph, Personalized Recommendations)
- `ai-assistant/` (Smart Question Assistant service + deterministic fallback)

### Frontend (`client/src/features/`)
- `questions/` (FeedPage, AskQuestionPage, QuestionDetailPage, SearchPage, QuestionCard)
- `answers/` (AnswerList, AnswerCard, AnswerEditor, TrustIndicators)
- `tags/` (TagsPage, TagQuestionsPage, TagBadge, TagSelector)
- `votes/` (VoteControls)
- `analytics/` (KnowledgeGapRadarPage, RecommendationsPage)
- `knowledge-graph/` (KnowledgeGraphPage, Interactive SVG/Force Graph)
- `ai-assistant/` (SmartAssistantPanel)

---

## 2. API Contracts Implemented by Developer A
- `GET /api/v1/questions`, `GET /api/v1/questions/search`, `POST /api/v1/questions`, `GET /api/v1/questions/:id`, `PATCH /api/v1/questions/:id`, `DELETE /api/v1/questions/:id`
- `GET /api/v1/questions/:questionId/answers`, `POST /api/v1/questions/:questionId/answers`, `PATCH /api/v1/answers/:id`, `DELETE /api/v1/answers/:id`, `POST /api/v1/answers/:id/accept`
- `POST /api/v1/answers/:id/vote`, `DELETE /api/v1/answers/:id/vote`
- `GET /api/v1/tags`, `GET /api/v1/tags/:id/questions`, `POST /api/v1/tags`, `POST /api/v1/tags/:id/follow`
- `GET /api/v1/analytics/knowledge-gaps`, `GET /api/v1/analytics/contributions`, `GET /api/v1/recommendations`, `GET /api/v1/knowledge-graph`
- `POST /api/v1/ai/question-assistance`

---

## 3. Mock Authentication & Event Setup
- Ensure `USE_MOCK_AUTH=true` in `server/.env` and `VITE_USE_MOCK_AUTH=true` in `client/.env`.
- All protected routes receive `req.user` (`11111111-1111-4111-8111-111111111111`, Alice Chen).
- Emit domain events (`QUESTION_CREATED`, `ANSWER_CREATED`, `ANSWER_ACCEPTED`, `ANSWER_VOTED`) via `emitDomainEvent` in `server/src/shared/eventBus.js`.

---

## 4. Independent Run & Test Commands
```bash
# Backend tests (Dev A)
cd server
npm test -- tests/questions.devA.test.js

# Start backend + frontend
cd server && npm run dev
cd client && npm run dev
```

## 5. Git Branch
`git checkout -b feat/dev-a-qa-core`

## 6. Completion Checklist
- [ ] Question CRUD, search, tag filter, and sort (`newest`, `oldest`, `votes`, `unanswered`)
- [ ] Tiptap rich-text editor & safe JSON renderer
- [ ] Answer CRUD, sort, and single accepted-answer enforcement
- [ ] Voting with duplicate prevention & self-vote guard
- [ ] AI Smart Question Assistant with deterministic fallback
- [ ] Knowledge Gap Radar powered by live PostgreSQL queries
- [ ] Knowledge Contribution Graph with empty state
- [ ] Personalized Recommendations page
- [ ] Unit & integration tests passing independently
