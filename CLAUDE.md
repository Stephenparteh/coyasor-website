# COYASOR website

Website for COYASOR, a youth-led civic organization in Liberia (founded 2018) working on youth
empowerment, diplomacy, governance, democracy and climate change. This is a React rebuild of an
existing WordPress site. Screenshots of the old homepage are in `reference/current-site/`.

## Stack
- React + Vite in `/client`.
- A Node/Express backend in `/server` (SQLite via Knex) and an admin area at `/admin` (in `/client/src/admin`).
  Session 1 is built: see `docs/BACKEND_STATUS.md`. The form builder and applications come next.

## Content
- All page content (text, images, team, stats, events, partners, testimonials) lives in
  `client/src/data/*.js`. Never hardcode it in components, so a CMS can replace it later.
- Use real content where the owner has provided it. Mark missing content with a clear
  `// TODO` placeholder. Do not invent facts, quotes, names or numbers.

## Design
- Brand blue `#018FCF` (sampled from the logo) and orange `#F4A52B` (from the old site).
  Defined as CSS variables in `client/src/index.css`; use the variables, not raw hex.
- White and light-gray backgrounds, dark neutral footer, Poppins font.
- Clean modern NGO look, generous spacing, mobile-first, responsive, accessible.
- Accessibility: use dark text on orange (white on orange fails contrast). For small text on
  white, or white text on blue, use the darker blue variables.
- No neon grids, no red/pink, no stock cartoon illustrations. Use real photos.
- One consistent image aspect ratio per component type. No stretched images
  (`object-fit: cover`). Carousels have a fixed height and visible arrows.

## Out of scope (do not build)
- Online payments
- Drag-to-reorder form fields
- Conditional form logic
- Analytics dashboards

## Copy
- Keep the old site's typos fixed: "Thematic Area" (not "Theamatic"), "Partners" (not
  "Parterns"), "Love and care" (not "Love and cared").

## Commands (run inside `/client`)
- `npm run dev` - dev server
- `npm run build` - production build
- `npm run lint` - lint
