# AI Usage Disclosure (`AI_USE.md`)

In accordance with CodeChef VIT Club recruitment guidelines, this document honestly describes how AI tools were used during the development of **ORDER UP**.

---

## AI Tool Used
- **Antigravity** (agentic AI coding assistant)

---

## What AI Assisted With

### Initial Build (Phases 1–9)
1. **Setup & Architecture:** Inspecting the empty workspace, scaffolding Vite + React (JavaScript), installing `lucide-react` and `@dnd-kit/*`, and creating the modular folder structure.
2. **Visual Dashboard & Design System:** Generating the dark-charcoal kitchen theme (`global.css`, `dashboard.css`, `components.css`, `responsive.css`), custom favicon, collapsible sidebar, topbar, KPI summary cards, kitchen-ticket cards, chef summary view, settings view, and toast notifications.
3. **Order CRUD & Validation:** Creating `OrderForm.jsx`, `ConfirmModal.jsx`, `validation.js`, and date conversion helpers (`toDateTimeLocalValue`, `getMinDateTimeLocal`), plus resolving a React `set-state-in-effect` lint warning with keyed conditional mounting.
4. **Drag-and-Drop & Status Management:** Implementing `dnd-kit` drag-and-drop, droppable columns, `SortableOrderCard`, `DragOverlay` (later moved to `createPortal(..., document.body)` and fixed `.animate-in` fill mode so dragged cards do not jump upward while scrolled), and accessible quick-move buttons.
5. **LocalStorage Persistence:** Building `useLocalStorage.js` and `useOrders.js`.
6. **Weather Prototyping & Removal (First Session):** An initial dashboard Open-Meteo widget was prototyped and then removed at the author's direction during the first session.
7. **Search, Filters & Responsive Cleanup:** Adding `FilterBar.jsx`, `filterOrders` / `matchesDeadlineFilter` in `orderUtils.js`, empty search states, CSS cleanup, and responsive breakpoint adjustments.
8. **Performance & A11y Audit:** Fixing toast timer cleanup, adding cross-tab `storage` sync, memoising board columns/cards, scoping `Header` listeners, adding `Escape` key handling on the mobile drawer, and fixing `My Orders` filter state.
9. **Documentation & Automated Screenshots:** Writing `README.md`, `AI_USE.md`, and running a temporary headless Chrome CDP script to capture screenshots in `docs/`.

### Follow-Up Hardening & Polish Session
1. **Outdoor Event Rain Warning (Reintroduced Per Order):** Added `weatherService.js`, `useWeather.js`, optional **Outdoor event** checkbox and separate **Event Date** field in `OrderForm.jsx`, and a per-ticket weather strip in `OrderCard.jsx` (50% rain threshold, VIT Vellore coordinates `12.9692, 79.1559`, loading/error/Retry/out-of-range states). Fixed a React `StrictMode` bug where `hasFetchedRef` left the card stuck on *"Checking rain for [date]…"*.
2. **Live 1-Minute Updates:** Added a 60-second `now` tick (plus `visibilitychange` refresh) in `useOrders.js` and passed `now` through time helpers and memoised `OrderCard` components.
3. **Persist Sample Data on First Load:** Updated `useLocalStorage.js` to write initial/fallback data immediately when a key is missing or differs, preventing sample deadlines from resetting on refresh.
4. **Defensive Sanitization:** Added `sanitizeOrders` / `sanitizeChefs` and coerced string fields in `filterOrders` and `formatEventDateShort` so malformed or partial saved orders cannot crash the app.
5. **Mobile Layout & Touch Fixes:** Reordered mobile dashboard to show compact stats and the **Order Board before Kitchen Intelligence**; replaced `PointerSensor` with `MouseSensor` so `TouchSensor`'s 200ms hold delay works on touch screens; enforced `~44px` touch targets under `@media (pointer: coarse)`.
6. **Modal Focus Trap:** Created `useFocusTrap.js` and wired it into `OrderForm.jsx` and `ConfirmModal.jsx` (and later `ChefForm.jsx`).
7. **Bug & Contrast Fixes:** Fixed `"1 tickets"` pluralisation, sidebar tagline wrapping, hardcoded `"Head Chef"` role in `Header.jsx`, ties in the busiest-chef insight, deleted order ID reuse via monotonic `nextOrderNumber`, and low-contrast muted/secondary grey tokens.
8. **Add & Edit Chefs:** Created `ChefForm.jsx`, `validateChefForm`, `createChef`, and `updateChef` (preserving chef IDs, generating initials and avatar colours, syncing to `localStorage`).
9. **Targeted Visual Polish:** Custom dark checkbox for the outdoor event toggle, custom accessible `CustomSelect.jsx` dropdowns (for both `FilterBar` and `SettingsView` Active Chef), refined topbar title/greeting spacing and gradient `ORDER UP` / `Chef!` accents, lifted search/bell contrast, moved notification badge off the bell icon, polished profile chip padding, and recaptured `docs/` screenshots.

---

## Automated Checks Run by AI
- `npm run lint` (`oxlint`) — reported 0 warnings and 0 errors after the final edits.
- `npm run build` (`vite build`) — succeeded cleanly after the final edits.
- Headless Chrome screenshot captures saved to `docs/` and visually inspected by the AI assistant.

---

## Human Review, Decisions & Manual Testing
- The author reviewed progress task-by-task, directed design and feature decisions (including removing and later reintroducing weather as a per-order outdoor event warning, adding chef CRUD, and requesting targeted UI fixes), and managed Git commits/pushes (note: Tasks 1–3 were combined in commit `6213323`).
- **Manual tests personally performed by the author** (across the browser checks after each task):
  - Order CRUD, inline validation, delete confirmation, and drag-and-drop (including the scroll-position fix and quick-move buttons).
  - Outdoor event toggle, separate Event Date validation, live Open-Meteo rain forecast loading, out-of-range dates, and error/Retry fallback.
  - Live minute-by-minute overdue/due-soon updates, stats, and alerts.
  - First-load `LocalStorage` persistence (including default sample data reload behavior when clearing `order-up:orders:v1`) and resilience against invalid/malformed saved orders.
  - Mobile layout order (compact stats and board before insights) and touch target / hold-to-drag checks in responsive emulation.
  - Keyboard focus trap and return-focus behavior inside modals (`Tab`, `Shift+Tab`, `Escape`).
  - Task 8 fixes (pluralisation, sidebar tagline wrap, dynamic chef role in header, tied busiest-chef insight, non-reused deleted order IDs, and improved muted text contrast).
  - Adding and editing chefs (validation, duplicate-name rejection, initials/avatar colour, syncing across views, and persistence).
  - Visual checks on the custom dark checkbox, custom dark dropdown menus (`FilterBar` and `SettingsView` Active Chef), topbar heading/greeting, hero gradient, sidebar brand wordmark, search/bell badge positioning, and profile chip.
