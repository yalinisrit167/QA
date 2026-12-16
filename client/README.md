# StackIt Frontend (`client/`)

React + Vite + Plain CSS / CSS Modules frontend for StackIt.

## Setup

```bash
cp .env.example .env
npm install
npm run dev
```

Runs on `http://localhost:5173`.

## Design System
All CSS custom properties are defined centrally in `src/styles/tokens.css` (Odoo-inspired `#714B67` primary, `#1E293B` sidebar, `Outfit` / `Inter` / `DM Sans` / `Space Grotesk`). Do not use Tailwind CSS.
