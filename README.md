# ORDER UP

> **Your team. Your kitchen. Your orders.**

A kitchen-inspired smart project management web application built for student clubs, event-organising teams, and collaborative groups. Developed for **CodeChef VIT Club's Core Member Recruitment** (Frontend Development domain).

---

## Live Demo

- **Deployment Link:** `https://your-deployment-url.example.com` *(placeholder — add Vercel / Netlify link after deployment)*

---

## Overview & Problem Statement

College clubs and student organising teams often coordinate dozens of overlapping tasks—posters, venue bookings, sponsor decks, reels, coding problems, and registration desks—across chaotic chat threads. Important deadlines slip through the cracks, and team leads lack a quick visual picture of who is overloaded.

**ORDER UP** turns that workflow into a calm, high-contrast **digital kitchen pass**:
- Tasks are **Order Tickets** with clear priority stripes, deadlines, and assigned **Chefs**.
- Work flows through three clear stations: **To Do → In Progress → Served**.
- Dynamic KPIs, overdue alerts, workload bars, and rule-based **Kitchen Intelligence** keep the entire team aligned in one glance.

---

## Key Features

- **Kitchen Dashboard & Dynamic KPIs:** Time-aware greeting, dynamic kitchen status pill (*Kitchen Running Smoothly*, *Orders Need Attention*, *Critical Deadlines Approaching*), and four live stat cards (**Total Orders**, **Pending Orders**, **In Progress**, **Served Orders**).
- **Drag-and-Drop Order Board (`dnd-kit`):** Smooth desktop drag-and-drop, mobile touch dragging (hold-to-drag so scrolling stays smooth), keyboard accessibility, column drop highlights, and a floating ticket preview (`DragOverlay`).
- **Accessible Status Controls:** Quick **Back / Start / Serve** buttons on every ticket so moving orders never depends solely on drag-and-drop.
- **Full Order CRUD & Inline Validation:** Create and edit orders via a clean modal form with real-time validation (rejects empty/whitespace titles, missing chefs, invalid dates, and past deadlines on new orders), duplicate-submission guards, and delete confirmation dialogs.
- **Overdue Detection:** Automatically highlights past-deadline active tickets with a danger border and `OVERDUE` badge. **Served** orders are never marked overdue.
- **Chef Performance & Workload Analytics:** Dynamic per-chef breakdown (*Total*, *To Do*, *Active*, *Served*), animated progress bars, workload indicators (*Balanced*, *Busy*, *Overloaded*), and one-click filtering by chef.
- **Real-Time Search & Multi-Criteria Filters:** Search across order title, description, ticket ID, and chef name. Combine with **Priority**, **Chef**, **Deadline** (*Overdue Only*, *Due Today*, *Due in 48 Hours*, *Upcoming*), and **Status** filters, plus a live result counter and empty search state.
- **Kitchen Intelligence:** Lightweight rule-based insights calculated live from order data (overdue alerts, waiting high-priority tickets, busiest chef, and overall completion percentage).
- **LocalStorage Persistence:** Orders, chef roster, and workspace preferences (active chef, sidebar state) save automatically in the browser via centralised hooks, with safe fallbacks for malformed data and a **Reset to Sample Data** option.
- **Responsive Design:** Tested cleanly from `1440px` desktop down to `375px` mobile with a collapsible desktop sidebar, slide-over mobile drawer, stacked/scrollable columns, and zero horizontal page overflow.

---

## Technology Stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + Vite 8 (JavaScript ES6+) |
| Styling | Custom CSS3 (design tokens, responsive Grid/Flexbox, dark theme) |
| Icons | `lucide-react` |
| Drag & Drop | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` |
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

---

## Project Structure

```text
src/
├── components/
│   ├── AllOrdersView.jsx   # Tabular ledger view of all orders
│   ├── ChefSummary.jsx     # Dynamic chef workload cards & progress bars
│   ├── ConfirmModal.jsx    # Delete / reset confirmation dialog
│   ├── FilterBar.jsx       # Multi-criteria priority, chef, deadline & status filters
│   ├── Header.jsx          # Topbar with greeting, search, alerts popover & Add Order CTA
│   ├── KitchenInsights.jsx # Rule-based live insights panel
│   ├── OrderBoard.jsx      # dnd-kit DndContext, sensors & DragOverlay
│   ├── OrderCard.jsx       # Kitchen-ticket styled card + drag handle & quick controls
│   ├── OrderColumn.jsx     # Droppable/sortable status column + empty state
│   ├── OrderForm.jsx       # Create & edit modal with inline validation
│   ├── SettingsView.jsx    # Active chef selector & LocalStorage controls
│   ├── Sidebar.jsx         # Collapsible desktop sidebar + mobile drawer
│   ├── SummaryCards.jsx    # Dynamic KPI cards & kitchen status indicator
│   └── Toast.jsx           # Lightweight toast notification stack
├── data/
│   └── initialData.js      # Seed chefs, realistic sample orders & column definitions
├── hooks/
│   ├── useLocalStorage.js  # Safe JSON read/write with validation fallback
│   └── useOrders.js        # Centralised CRUD, reordering & derived stats/insights
├── styles/
│   ├── global.css          # Colour palette, typography & design tokens
│   ├── dashboard.css       # App shell, sidebar, topbar & grid layouts
│   ├── components.css      # Ticket cards, modals, filters, progress bars & toasts
│   └── responsive.css      # Breakpoints (1440px → 375px)
├── utils/
│   ├── dateUtils.js        # Greeting, formatting, overdue & deadline helpers
│   ├── orderUtils.js       # Stats, chef workload, insights & combined filter helpers
│   └── validation.js       # Order form validation rules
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
git clone <your-repo-url>
cd "CodeChef Project"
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
- `order-up:orders:v1` — list of order tickets
- `order-up:chefs:v1` — chef roster
- `order-up:preferences:v1` — active chef selection & sidebar collapse state

`useLocalStorage.js` wraps every read/write in `try/catch` and validates data shapes before loading, so malformed or corrupted entries safely fall back to the default sample dataset instead of crashing the app.

> **Note:** `LocalStorage` is browser- and device-specific. It preserves data across refreshes locally, and does not provide multi-user real-time synchronisation.

---

## Future Improvements

- **Turn Chat Into Orders:** Rule-based parser allowing teams to paste WhatsApp/Discord messages and review extracted task suggestions before adding them to the board.
- **Chef Management CRUD:** UI for adding, editing, and removing team members directly from the Chefs view.
- **Cloud Sync & Auth:** Optional backend (e.g., Supabase / Firebase) for real-time multi-user collaboration across devices.
- **Export / Import:** JSON/CSV backup and restore for club event retrospectives.
- **Optional Outdoor Weather Guard:** Re-introduce opt-in weather forecasting (e.g., Open-Meteo) if needed for outdoor club events.

---

## AI Usage Disclosure

See [AI_USE.md](./AI_USE.md) for an honest breakdown of AI tools used during development.
