# ORDER UP

> **Your team. Your kitchen. Your orders.**

A kitchen-inspired smart project management web application built for student clubs, event-organising teams, and collaborative groups. Developed for **CodeChef VIT Club's Core Member Recruitment** (Frontend Development domain).

---

## Live Demo

- **Deployment Link:** `https://order-up-omega-seven.vercel.app` *(update if your Vercel URL differs)*

---

## Overview & Problem Statement

College clubs and student organising teams often coordinate dozens of overlapping tasks—posters, venue bookings, sponsor decks, reels, coding problems, and registration desks—across chaotic chat threads. Important deadlines slip through the cracks, team leads lack a quick visual picture of who is overloaded, and outdoor events can be caught off guard by unexpected rain.

**ORDER UP** turns that workflow into a high-contrast **digital kitchen pass**:
- Tasks are **Order Tickets** with priority stripes, deadlines, and assigned **Chefs**.
- Work flows through three clear stations: **To Do → In Progress → Served**.
- Dynamic KPIs, live overdue alerts, workload bars, and rule-based **Kitchen Intelligence** keep the entire team aligned at a glance.

### Problem the Weather Feature Solves
Student clubs frequently run outdoor stalls, registration desks, and promo shoots. Checking weather separately for each event date is easy to forget until the last minute. **ORDER UP** lets any active order be marked as an **Outdoor event** with its own **Event Date** (separate from the task deadline), fetches the live 16-day **Open-Meteo** forecast for **VIT Vellore (`12.9692, 79.1559`)**, and flags a **rain warning at 50% probability or higher** directly on the ticket so organisers can arrange an indoor backup early. If the API is unreachable or a date is beyond the forecast range, the ticket shows a clear fallback state and the rest of the board continues working normally.

---

## Key Features

- **Kitchen Dashboard & Live KPIs:** Time-aware greeting, dynamic kitchen status pill (*Kitchen Running Smoothly*, *Orders Need Attention*, *Critical Deadlines Approaching*), and four live stat cards (**Total Orders**, **Pending Orders**, **In Progress**, **Served Orders**).
- **Live 1-Minute Updates:** Overdue states, due-soon indicators, KPI counts, kitchen status, alerts, and memoised order cards refresh automatically every minute (and immediately when returning to the tab).
- **Outdoor Event Rain Warning (`Open-Meteo`):** Optional per-order toggle with a separate event date, VIT Vellore forecast (no API key required), warning at ≥ 50% rain probability, loading state, error state with **Retry**, and *"forecast not available yet"* for dates beyond the 16-day range.
- **Drag-and-Drop Order Board (`dnd-kit`):** Smooth desktop dragging (`MouseSensor`, 6px threshold), true mobile hold-to-drag (`TouchSensor`, 200ms delay so scrolling stays smooth), keyboard accessibility (`KeyboardSensor`), column drop highlights, and a viewport-safe `DragOverlay` portal.
- **Accessible Status Controls:** Quick **Back / Start / Serve** buttons on every ticket so moving orders never relies solely on drag-and-drop.
- **Full Order CRUD & Inline Validation:** Create/edit modal with real-time validation (rejects empty/whitespace titles, missing chefs, invalid dates, past deadlines on new orders, and missing event dates for outdoor events), monotonic non-reusing order IDs, duplicate-submission guards, and delete confirmation dialogs.
- **Chef Management (Add & Edit):** Add new team members or edit existing chefs' names and roles in a shared modal form (duplicate-name check, auto-generated initials & avatar colours). Editing keeps the same chef ID so all assigned orders remain linked across cards, table, filters, form, insights, header, and search.
- **Focus-Trapped Modals:** `useFocusTrap` keeps `Tab` / `Shift+Tab` inside open modals and returns focus to the button that opened them on close.
- **Chef Performance & Workload Analytics:** Dynamic per-chef breakdown (*Total*, *To Do*, *Active*, *Served*), progress bars, workload indicators (*Balanced*, *Busy*, *Overloaded*), tie-aware busiest-chef insights, and one-click filtering by chef.
- **Real-Time Search & Custom Dark Filters:** Search across order title, description, ticket ID, and chef name. Filter with custom accessible dark dropdowns (**Priority**, **Chef**, **Deadline**, **Status**), active orange styling, live result counter, and empty search state.
- **Resilient LocalStorage Persistence:** Saves orders, chefs, and preferences (including monotonic `nextOrderNumber`) automatically—including sample data on first load so deadlines do not reset on refresh—with cross-tab `storage` sync and item-level sanitization so malformed saved entries cannot crash the app.
- **Mobile-First Responsive Design:** On mobile, shows compact stats and the **Order Board before Kitchen Intelligence**, with `~44px` touch targets on coarse-pointer devices and zero horizontal page overflow (`1440px` to `375px`).

---

## Technology Stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + Vite 8 (JavaScript ES6+) |
| Styling | Custom CSS3 (design tokens, responsive Grid/Flexbox, dark theme) |
| Icons | `lucide-react` |
| Drag & Drop | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` |
| Weather API | [Open-Meteo](https://open-meteo.com/en/docs) (public, no API key) |
| Persistence | Browser `LocalStorage` API |
| Linting | `oxlint` |

Typography: **Space Grotesk** (headings, ticket IDs, metrics) and **Inter** (UI & body text).

---

## Screenshots

### Kitchen Dashboard & Order Board (Desktop)
<p align="center">
  <img src="./docs/dashboard-desktop.png" alt="ORDER UP Kitchen Dashboard and Order Board" width="680" />
</p>

### Create / Edit Order Modal
<p align="center">
  <img src="./docs/order-modal.png" alt="Create New Order Modal with Validation" width="640" />
</p>

### Chef Performance & Workload
<p align="center">
  <img src="./docs/chefs-view.png" alt="Chef Performance and Workload Analytics" width="640" />
</p>

### All Orders Ledger
<p align="center">
  <img src="./docs/all-orders.png" alt="All Orders Ledger Table View" width="640" />
</p>

### Mobile Responsive View
<p align="center">
  <img src="./docs/mobile-view.png" alt="ORDER UP Mobile Responsive Layout" width="240" />
</p>

### Optional Additional Screenshot Placeholders
- `docs/outdoor-rain-warning.png` — *(placeholder: ticket showing a live ≥ 50% rain warning or "forecast not available yet" state)*
- `docs/add-chef-modal.png` — *(placeholder: Add / Edit Chef modal)*

---

## Project Structure

```text
src/
├── components/
│   ├── AllOrdersView.jsx   # Tabular ledger view of all orders
│   ├── ChefForm.jsx        # Add & edit chef modal with validation and focus trap
│   ├── ChefSummary.jsx     # Dynamic chef workload cards, Add/Edit controls & progress bars
│   ├── ConfirmModal.jsx    # Delete / reset confirmation dialog with focus trap
│   ├── CustomSelect.jsx    # Accessible dark-theme dropdown select
│   ├── FilterBar.jsx       # Multi-criteria priority, chef, deadline & status filters
│   ├── Header.jsx          # Topbar with greeting, search, alerts popover & Add Order CTA
│   ├── KitchenInsights.jsx # Rule-based live insights panel (tie-aware)
│   ├── OrderBoard.jsx      # dnd-kit DndContext, Mouse/Touch/Keyboard sensors & DragOverlay portal
│   ├── OrderCard.jsx       # Kitchen-ticket card with rain strip, drag handle & quick controls
│   ├── OrderColumn.jsx     # Droppable/sortable status column + station empty state
│   ├── OrderForm.jsx       # Create & edit order modal with outdoor toggle & focus trap
│   ├── SettingsView.jsx    # Active chef selector (CustomSelect) & LocalStorage controls
│   ├── Sidebar.jsx         # Collapsible desktop sidebar + mobile drawer
│   ├── SummaryCards.jsx    # Dynamic KPI cards & kitchen status indicator
│   └── Toast.jsx           # Lightweight toast notification stack
├── data/
│   └── initialData.js      # Seed chefs, sample orders & column definitions
├── hooks/
│   ├── useFocusTrap.js     # Keyboard focus trap & return-focus hook for modals
│   ├── useLocalStorage.js  # Safe JSON persistence, first-load save, sanitize & cross-tab sync
│   ├── useOrders.js        # Centralised order/chef CRUD, monotonic IDs & 1-minute live clock
│   └── useWeather.js       # Open-Meteo fetch lifecycle, StrictMode-safe abort & retry
├── services/
│   └── weatherService.js   # Open-Meteo API client for VIT Vellore (12.9692, 79.1559)
├── styles/
│   ├── global.css          # Colour palette, typography & WCAG-friendly contrast tokens
│   ├── dashboard.css       # App shell, sidebar, topbar & grid layouts
│   ├── components.css      # Ticket cards, modals, custom selects, filters, checkbox & toasts
│   └── responsive.css      # Breakpoints (1440px → 375px), mobile reordering & 44px touch targets
├── utils/
│   ├── dateUtils.js        # Greeting, formatting, live overdue & deadline helpers
│   ├── orderUtils.js       # Stats, chef workload, tie-aware insights & filter helpers
│   └── validation.js       # Order & chef form validation rules
├── App.jsx
└── main.jsx
```

---

## Getting Started

### Prerequisites
- Node.js 18+ (tested on Node `v26.13.0`)
- npm 9+

### Installation
```bash
git clone https://github.com/Barnan2008/order-up.git
cd order-up
npm install
```

### Development Commands
```bash
npm run dev      # Start Vite dev server (http://localhost:5173)
npm run lint     # Run oxlint across the project
npm run build    # Create optimised production bundle in dist/
npm run preview  # Preview the production build locally
```

---

## LocalStorage Persistence

All workspace data is stored locally in the browser under three versioned keys:
- `order-up:orders:v1` — list of order tickets (sanitized on load so malformed entries cannot crash the app)
- `order-up:chefs:v1` — chef roster (falls back to the default five chefs if invalid)
- `order-up:preferences:v1` — active chef selection, sidebar collapse state & monotonic `nextOrderNumber`

> **Note:** `LocalStorage` is browser- and device-specific. It persists data across refreshes and syncs across tabs in the same browser, and does not provide multi-user real-time synchronisation.

---

## Future Improvements

- **Turn Chat Into Orders:** Rule-based parser allowing teams to paste WhatsApp/Discord messages and review extracted task suggestions before adding them to the board.
- **Chef Deletion & Reassignment:** Safely remove a chef with reassignment of their existing orders.
- **Cloud Sync & Auth:** Optional backend (e.g., Supabase / Firebase) for real-time multi-user collaboration across devices.
- **Export / Import:** JSON/CSV backup and restore for club event retrospectives.

---

## AI Usage Disclosure

See [AI_USE.md](./AI_USE.md) for an honest breakdown of AI tools used during development.
