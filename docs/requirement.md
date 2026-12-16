# StackIt – Software Requirements Specification

## 1. Problem Statement
Traditional Q&A platforms struggle with duplicate questions, unanswered discussions, poor knowledge discovery, and difficulty identifying contributors with real topic expertise. StackIt combines structured community Q&A with intelligent pre-posting assistance, knowledge gap analytics, trust-aware answer evaluation, and a visual knowledge contribution graph.

## 2. Project Objectives
- Enable users to ask structured technical questions with rich-text formatting (Tiptap JSON).
- Provide formatted answers, voting, and single accepted-answer resolution.
- Reduce duplicate questions via an AI-powered Smart Question Assistant with deterministic fallback.
- Surface unanswered and underserved topics via the Knowledge Gap Radar.
- Visualize topic-question-contributor relationships via the Knowledge Contribution Graph.
- Reward meaningful contributions via a traceable Skill-Based Reputation System.

## 3. User Roles
- **Guest (Unauthenticated):** Browse questions, search, view tags, view Knowledge Gap Radar, Knowledge Graph, and Leaderboard.
- **User (`USER`):** Ask/edit/delete own questions, post/edit/delete own answers, vote, accept answers on own questions, follow tags, receive notifications & recommendations, report content.
- **Administrator (`ADMIN`):** All User capabilities plus platform statistics, user suspension/banning, report review, content removal, and moderation audit history.

## 4. Functional Requirements

### 4.1 Core Modules
1. **Authentication & Users:** Registration, login, bcrypt password hashing, JWT auth, profile viewing/editing, role & status enforcement.
2. **Questions & Rich Text:** CRUD, Tiptap JSON storage (bold, italic, strikethrough, headings, lists, blockquotes, code blocks, inline code, links, validated images), search, tag filtering, sorting (`newest`, `oldest`, `votes`, `unanswered`).
3. **Answers & Voting:** Answer CRUD, sorting (`votes`, `newest`), single accepted answer per question, upvote/downvote with duplicate-vote prevention and vote changing.
4. **Tags:** Multi-tag association, popular tags, tag search, related questions.
5. **Notifications:** Event-driven notifications for answers, upvotes, accepted answers, recommendations, and moderation actions.
6. **Admin Dashboard:** Stats, user search & status management, report resolution, moderation history.

### 4.2 Novelty Features
1. **AI-Powered Smart Question Assistant:** Pre-submit duplicate/similar question detection, clarity check, missing technical context detection, tag suggestions, and title/description tips. Includes advisory disclaimer and deterministic fallback when no API key is configured.
2. **Knowledge Gap Radar:** Live PostgreSQL analytics identifying unanswered questions, long-unanswered discussions, high-volume/low-answer tags, and gap severity.
3. **Skill-Based Reputation System:** Traceable reputation transactions (`+10` answer upvote, `-2` answer downvote, `+15` accepted answer, `+2` answer posted), contributor levels, topic badges, and leaderboard.
4. **Trust-Aware Answer Evaluation:** Displays vote score, accepted status, author's topic contribution history, and supporting reference links as advisory signals.
5. **Personalized Knowledge Discovery:** Rule-based recommendations using followed tags, unanswered priorities, and active topic contributors.
6. **Knowledge Contribution Graph:** Interactive node-link graph connecting Tags → Questions → Contributors from live database records, with an informative empty state.

## 5. Non-Functional Requirements & Security
- **Security:** Helmet headers, CORS restriction, rate limiting, Zod input validation, parameterized Prisma queries, no exposed secrets, backend RBAC enforcement.
- **Usability & Design:** Odoo-inspired enterprise design system (`#714B67` primary, `#1E293B` sidebar, plain CSS / CSS Modules), responsive desktop/tablet/mobile layouts, loading/empty/error/success states on all pages.
