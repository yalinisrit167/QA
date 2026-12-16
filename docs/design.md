# StackIt – Design System

> **Design direction:** Adapted from the Odoo-inspired enterprise visual specification for **StackIt**, an intelligent collaborative knowledge-sharing and Q&A platform.
>
> **Visual reference:** Purple/plum brand accents (`#714B67`), restrained neutral surfaces, crisp `1px` borders, clear typography hierarchy (`Outfit`, `Inter`, `DM Sans`, `Space Grotesk`), compact data layouts, and purposeful status colors.
>
> **CSS Implementation Rule:** Use **plain CSS and CSS Modules** with centralized CSS custom properties in `client/src/styles/tokens.css` and `client/src/styles/global.css`. **Do not use Tailwind CSS.**

---

## 1. Visual Character

StackIt must feel:

- **Precise:** High information density without clutter, scannable question lists, readable code blocks, and crisp borders.
- **Trustworthy:** Clear distinction between unverified answers, community-voted answers, accepted answers, and author topic expertise signals.
- **Collaborative & Intelligent:** Purposeful surfaces for the AI Smart Question Assistant, Knowledge Gap Radar, and Knowledge Contribution Graph.
- **Calm and Focused:** Restrained purple/plum accents (`#714B67`), neutral surfaces (`#F8F9FA`), balanced whitespace, and an 8px spacing rhythm.

### Visual Principles

1. Prefer structured enterprise layouts over decorative, flashy dashboard cards.
2. Use purple/plum (`#714B67`) for brand identity, active navigation, and primary actions—not as a background for every section.
3. Use white (`#FFFFFF`) and soft neutral surfaces (`#F8F9FA`) to keep questions, answers, and rich-text code blocks readable.
4. Use borders (`1px solid #E5E7EB`) and spacing before shadows to separate content.
5. Use status colors consistently and always pair them with text labels (e.g., `Accepted`, `Unanswered`, `Active`, `Suspended`).
6. Keep page titles, question headings, metrics, tag badges, and body text visually distinct.
7. Avoid excessive gradients, glassmorphism, oversized rounded cards, unnecessary animations, and generic AI-generated dashboard patterns.
8. Use charts (Recharts) and graphs only when they communicate meaningful knowledge gaps or contribution relationships.

---

## 2. Color Tokens

### 2.1 Primary Brand — Odoo-Inspired Enterprise Purple/Plum

| Token | CSS Variable | Hex Value | Usage |
| :--- | :--- | :--- | :--- |
| Primary | `--color-primary` | `#714B67` | Main brand color, primary buttons, active navigation, focus rings |
| Primary hover | `--color-primary-hover` | `#5F3D56` | Hover state for primary actions |
| Primary light | `--color-primary-light` | `#F3E9F1` | Selected rows, active tabs, tag highlights, subtle brand surfaces |
| Primary dark | `--color-primary-dark` | `#374151` | Dark accents and high-contrast headers |

### 2.2 Secondary Palette

| Token | CSS Variable | Hex Value | Usage |
| :--- | :--- | :--- | :--- |
| Secondary | `--color-secondary` | `#6C757D` | Secondary text, subtle icons, metadata |
| Secondary light | `--color-secondary-light` | `#F8F9FA` | Table headers, neutral surfaces, code block headers |
| Secondary dark | `--color-secondary-dark` | `#374151` | Dark text emphasis and card headers |

### 2.3 Status and Feedback Colors

Status and trust signals must always be communicated with a text label and, where useful, a numeric value. Never rely on color alone.

| Token | Foreground | Soft Background | StackIt Usage |
| :--- | :--- | :--- | :--- |
| Success | `#28A745` | `#DCFCE7` / `#F0FDF4` | Accepted answer badge, active user status, upvote confirmation, healthy topic coverage |
| Warning | `#F59E0B` | `#FEF3C7` / `#FFFBEB` | Unanswered question alert, AI clarity suggestion, moderate knowledge gap, pending report |
| Danger | `#DC3545` | `#FEE2E2` / `#FEF2F2` | Critical knowledge gap, downvote/error state, suspended/banned user, removed content |
| Info | `#17A2B8` | `#E0F2FE` / `#F0F9FF` | AI assistant recommendation, new notification, informational banner |

### 2.4 Backgrounds and Surfaces

| Token | CSS Variable | Hex Value | Usage |
| :--- | :--- | :--- | :--- |
| Page background | `--color-bg-page` | `#FFFFFF` | Main application viewport |
| Surface | `--color-surface` | `#F8F9FA` | Cards, modal content, assistant panels, editor toolbars |
| Muted background | `--color-bg-muted` | `#F1F3F5` | Secondary fills, disabled controls, tag pills |
| Sidebar background | `--color-sidebar` | `#1E293B` | Application navigation sidebar |

### 2.5 Text Colors

| Token | CSS Variable | Hex Value | Usage |
| :--- | :--- | :--- | :--- |
| Primary text | `--color-text-primary` | `#212529` | Page titles, question titles, body text, answers |
| Secondary text | `--color-text-secondary` | `#6C757D` | Subtitles, timestamps, author metadata, labels |
| Muted text | `--color-text-muted` | `#ADB5BD` | Disabled text, placeholders, captions |
| Inverse text | `--color-text-inverse` | `#FFFFFF` | Text on primary buttons and dark sidebar |

### 2.6 Data Visualization Colors

| Token | CSS Variable | Hex Value | StackIt Usage |
| :--- | :--- | :--- | :--- |
| Chart blue | `--color-chart-blue` | `#3B82F6` | Total questions, topic volume |
| Chart green | `--color-chart-green` | `#22C55E` | Answered questions, accepted solutions |
| Chart orange | `--color-chart-orange` | `#F97316` | Unanswered questions, knowledge gaps |
| Chart purple | `--color-chart-purple` | `#8B5CF6` | Active contributors, reputation growth |
| Chart pink | `--color-chart-pink` | `#EC4899` | Declining topics, flagged content |

---

## 3. Elevation and Shadows

Use shadows sparingly. Prefer `1px solid #E5E7EB` borders and surface contrast for ordinary cards and question lists.

| Token | Box Shadow | Application |
| :--- | :--- | :--- |
| `--shadow-none` | `none` | Flat inputs, table rows, inline tag badges |
| `--shadow-sm` | `0 1px 2px 0 rgba(0, 0, 0, 0.05)` | Subtle button and input elevation |
| `--shadow-default` | `0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)` | Standard cards and section containers |
| `--shadow-md` | `0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)` | Dropdowns, popovers, autocomplete menus |
| `--shadow-lg` | `0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)` | Modals, confirmation dialogs, mobile drawer |

---

## 4. Typography System

### 4.1 Font Families

Load fonts centrally in `client/index.html` (via Google Fonts) with system fallbacks. Feature modules must not introduce their own font imports.

```css
--font-heading: "Outfit", system-ui, -apple-system, sans-serif;
--font-body: "Inter", system-ui, -apple-system, sans-serif;
--font-ui: "DM Sans", system-ui, -apple-system, sans-serif;
--font-metric: "Space Grotesk", system-ui, -apple-system, sans-serif;
--font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
```

| Role | Font | Usage |
| :--- | :--- | :--- |
| Display and page headings | `Outfit` | Brand heading, page titles, question detail titles |
| Body and rich text | `Inter` | Question/answer body, form inputs, descriptions |
| Navigation and labels | `DM Sans` | Sidebar navigation, tabs, tag badges, buttons |
| Metrics and counts | `Space Grotesk` | Vote counts, answer counts, reputation scores, KPIs |
| Code blocks | `JetBrains Mono` | Tiptap inline code and fenced code blocks |

### 4.2 Size and Line-Height Scale

| Token | Size | Line Height | Recommended Use |
| :--- | :--- | :--- | :--- |
| `--text-4xl` | `36px` | `44px` | Landing hero heading |
| `--text-3xl` | `30px` | `38px` | Page title / major dashboard heading |
| `--text-2xl` | `24px` | `32px` | Question detail title, section heading |
| `--text-xl` | `20px` | `28px` | Card title, modal title |
| `--text-lg` | `18px` | `26px` | Question card title, subsection title |
| `--text-base` | `16px` | `24px` | Standard body and rich-text content |
| `--text-sm` | `14px` | `20px` | Form labels, table content, secondary metadata |
| `--text-xs` | `12px` | `16px` | Captions, tag badges, timestamps |

---

## 5. Spacing System — 8px Grid

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--space-1` | `4px` | Micro gaps, badge padding |
| `--space-2` | `8px` | Small gaps, compact button spacing, tag gaps |
| `--space-3` | `12px` | Form field padding, compact card gaps |
| `--space-4` | `16px` | Standard container padding, form spacing |
| `--space-6` | `24px` | Card padding, section gaps |
| `--space-8` | `32px` | Major panel padding, grid spacing |
| `--space-12` | `48px` | Page section margins |

---

## 6. Border Radius & Borders

| Token | Value | Applied Elements |
| :--- | :--- | :--- |
| `--radius-sm` | `4px` | Tag badges, status pills, inline code |
| `--radius-default` | `6px` | Buttons, inputs, select boxes |
| `--radius-md` | `8px` | Question cards, alert boxes, editor container |
| `--radius-lg` | `12px` | Modals and major summary containers |
| `--radius-full` | `9999px` | User avatars and notification dots |

- **Default border:** `1px solid #E5E7EB`
- **Hover border:** `1px solid #D1D5DB`
- **Focus border:** `2px solid #714B67`
- **Error border:** `1px solid #DC3545`

---

## 7. Core Reusable Components

All shared UI primitives live in `client/src/shared/components/`:

1. **Button** (`primary`, `secondary`, `success`, `warning`, `danger`, `outline`, `ghost`) with loading spinner and disabled states.
2. **Input / Textarea / Select** with visible labels, required indicators, and inline validation errors.
3. **Badge / TagBadge** (`neutral`, `primary`, `success`, `warning`, `danger`, `info`) with text labels.
4. **Card** (`padding`, `bordered`, `hoverable`).
5. **StatCard** using `Space Grotesk` for numeric KPIs (e.g., Total Questions, Unanswered Rate, Reputation).
6. **Alert** (`success`, `warning`, `error`, `info`) with clear icon + message.
7. **Modal / ConfirmModal** accessible dialog for delete/accept/moderation confirmations.
8. **Pagination** accessible prev/next + page numbers.
9. **LoadingState / EmptyState / ErrorState** consistent feedback across every page.
10. **RichTextEditor / RichTextRenderer** (Tiptap-based) with clean toolbar and safe JSON rendering.

---

## 8. Page Layouts

### 8.1 Public Auth & Landing Layout
- Centered focused panel for Login & Register, no sidebar.
- Clean landing page with top navbar, hero value proposition, live stats/preview, and CTA buttons.

### 8.2 Main Authenticated Workspace Layout
- **Left Sidebar (`240px`, `#1E293B`):** Brand logo, primary navigation (`Feed`, `Ask Question`, `Tags`, `Knowledge Gaps`, `Knowledge Graph`, `Recommendations`, `Leaderboard`), and `Admin` section (visible to `ADMIN` role only). Collapses to a slide-over drawer on mobile/tablet (`< 1024px`).
- **Top Header (`64px`, `#FFFFFF`):** Global search bar, Ask Question quick button, notification bell with unread badge, and user profile menu.
- **Main Content Area:** Max width `1200px`, `--color-bg-page`, `24px`–`32px` padding.

---

## 9. Responsive Behavior & Accessibility

- **Desktop (`>= 1024px`):** Persistent `#1E293B` sidebar + 2-column detail/assistant layouts where helpful.
- **Tablet (`768px – 1023px`):** Collapsible sidebar drawer, stacked secondary sidebars.
- **Mobile (`< 768px`):** Compact top bar with hamburger menu, single-column stacked cards, horizontally scrollable tables.
- **Accessibility:** Visible `:focus-visible` outlines (`2px solid #714B67`), semantic HTML (`<main>`, `<nav>`, `<article>`), `aria-label` on icon-only vote/toolbar buttons, `prefers-reduced-motion` respected.

---

## 10. Design Acceptance Checklist

- [ ] Purple/plum brand colors match `#714B67` / `#5F3D56` / `#F3E9F1`.
- [ ] Dark sidebar `#1E293B` and neutral `#F8F9FA` / `#FFFFFF` surfaces are consistent.
- [ ] Typography uses `Outfit`, `Inter`, `DM Sans`, and `Space Grotesk` centrally.
- [ ] Plain CSS / CSS Modules only (zero Tailwind CSS).
- [ ] Every page implements Loading, Empty, Error, and Success states.
- [ ] Status badges always include text labels alongside color.
- [ ] Responsive behavior verified on desktop, tablet, and mobile.
