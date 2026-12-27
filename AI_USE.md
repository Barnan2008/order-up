# AI Usage Disclosure (`AI_USE.md`)

In accordance with CodeChef VIT Club recruitment guidelines, this document honestly describes how AI tools were used during the development of **ORDER UP**.

---

## AI Tool Used
- **Antigravity** (agentic AI coding assistant)

---

## How AI Assisted Development

The project was built incrementally across 9 reviewed phases using AI assistance for:

1. **Phase 1 — Setup & Architecture:** Inspecting the empty workspace, scaffolding Vite + React (JavaScript), installing `lucide-react` and `@dnd-kit/*`, and proposing the modular folder structure.
2. **Phase 2 — Visual Dashboard & Design System:** Generating the dark-charcoal kitchen theme (`global.css`, `dashboard.css`, `components.css`, `responsive.css`), custom favicon, responsive sidebar/topbar shell, dynamic KPI summary cards, kitchen-ticket cards, chef summary view, settings view, and toast notifications.
3. **Phase 3 — Order CRUD & Validation:** Building `OrderForm.jsx`, `ConfirmModal.jsx`, `validation.js`, and date conversion utilities (`toDateTimeLocalValue`, `getMinDateTimeLocal`), plus fixing a React `set-state-in-effect` lint warning using keyed conditional mounting.
4. **Phase 4 — Drag-and-Drop & Status Management:** Implementing `DndContext`, pointer/touch/keyboard sensors, droppable columns, `SortableOrderCard`, `DragOverlay`, and accessible quick-move buttons.
5. **Phase 5 — LocalStorage Persistence:** Implementing `useLocalStorage.js` (with safe JSON parsing and shape validation) and `useOrders.js` centralised state hook.
6. **Phase 6 — Feature Review & Removal:** An optional Open-Meteo weather integration was prototyped and then **completely removed** at the author's direction to keep the app focused on core kitchen workflow requirements.
7. **Phase 7 — Search & Multi-Criteria Filters:** Adding `FilterBar.jsx`, `filterOrders` / `matchesDeadlineFilter` in `orderUtils.js`, and search/filter empty states.
8. **Phase 8 — Responsive Audit & Cleanup:** Pruning unused CSS rules, fixing mobile button scoping without `!important`, and tightening topbar/card wrapping for `375px–1440px` viewports.
9. **Phase 9 — Documentation:** Drafting `README.md` and `AI_USE.md`.

---

## Human Review, Decisions & Testing

- All phases were explicitly reviewed and approved step-by-step before moving to the next phase.
- The author directed key product decisions (such as removing the Open-Meteo weather widget).
- Every phase was verified locally via:
  - `npm run lint` (`oxlint` — 0 warnings, 0 errors)
  - `npm run build` (`vite build` — clean production bundle)
  - Live visual/interactive checks in the browser at `http://localhost:5173/`.
- Before final submission, the author should perform a final manual walkthrough of all user flows (create/edit/delete/drag/filter/refresh) on desktop and mobile and add real screenshots + deployment URL to `README.md`.
