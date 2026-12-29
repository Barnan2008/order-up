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
- Dynamic KPIs, live overdue alerts, workload bars, rule-based **Kitchen Intelligence**, and **Turn Chat Into Orders** keep the entire team aligned at a glance.

### Problem the Weather Feature Solves
Student clubs frequently run outdoor stalls, registration desks, and promo shoots. Checking weather separately for each event date is easy to forget until the last minute. **ORDER UP** lets any active order be marked as an **Outdoor event** with its own **Event Date** (separate from the task deadline), fetches the live 16-day **Open-Meteo** forecast for **VIT Vellore (`12.9692, 79.1559`)**, and flags a **rain warning at 50% probability or higher** directly on the ticket so organisers can arrange an indoor backup early. Past dates show *"event date has passed"*, dates beyond the 16-day forecast show *"forecast not available yet"*, and if the API is unreachable the board continues working normally.

---

## Key Features

- **Clean Start & Sample Data Controls:** New users start with **0 orders and 0 chefs**—invalid saved data never restores sample data automatically. Use **Load Sample Data** (on the empty board or in **Settings**) to explore with deadlines calculated relative to loading time, or **Clear All Data** in **Settings** (both ask for confirmation when replacing/removing existing data). Existing users' valid saved data is never wiped.
- **Kitchen Dashboard & Live KPIs:** Time-aware greeting, dynamic kitchen status pill (*Kitchen Running Smoothly*, *Orders Need Attention*, *Critical Deadlines Approaching*), and four live stat cards (**Total Orders**, **Pending Orders**, **In Progress**, **Served Orders**).
- **Live 1-Minute Updates:** Overdue states, due-soon indicators, KPI counts, kitchen status, alerts, and memoised order cards refresh automatically every minute (and immediately when returning to the tab).
- **Outdoor Event Rain Warning (`Open-Meteo`):** Optional per-order toggle with a separate event date, VIT Vellore forecast (no API key required), warning at ≥ 50% rain probability, loading state, error state with **Retry**, past-date notice (*"event date has passed"*), and *"forecast not available yet"* for out-of-range dates.
- **Turn Chat Into Orders (Rule-Based):** Paste WhatsApp or Discord messages (with a **Try an example** button using your real chef names) to extract editable order suggestions with checkboxes—**no AI API**. Handles timestamps, strips sender names, ignores greetings/small talk, resolves `today`/`tonight`/`tomorrow`/`kal tak`/`aaj tak`/weekdays from the message timestamp (defaulting to `11:59 PM`), assigns only explicitly named chefs (never the sender), leaves priority blank for manual selection, flags likely duplicates, and blocks adding invalid or past-deadline suggestions with inline errors.
- **Drag-and-Drop Order Board (`dnd-kit`):** Smooth desktop dragging (`MouseSensor`, 6px threshold), true mobile hold-to-drag (`TouchSensor`, 200ms delay so scrolling stays smooth), keyboard accessibility (`KeyboardSensor`), column drop highlights, and a viewport-safe `DragOverlay` portal.
- **Accessible Status Controls:** Quick **Back / Start / Serve** buttons on every ticket so moving orders never relies solely on drag-and-drop.
- **Full Order CRUD & Inline Validation:** Create/edit modal with real-time validation, monotonic non-reusing order IDs, duplicate-submission guards, and delete confirmation dialogs.
- **Chef Management (Add, Edit & Delete with Reassignment):** Add new chefs, edit names/roles while keeping their ID and assigned orders linked, and safely delete chefs. Deleting a chef with orders (including served orders) requires reassigning them to another chef; deleting the only chef with orders is blocked with a clear explanation. Active chef and board filters update automatically.
- **Chef Performance Cards:** Equal-height cards with subtle workload top accent hairlines (*Balanced*, *Busy*, *Overloaded*), clean single-line roles, live counts, progress bars, tie-aware busiest-chef insights, and one-click chef filtering.
- **Focus-Trapped Modals:** `useFocusTrap` keeps `Tab` / `Shift+Tab` inside open modals and returns focus to the opening button on close.
- **Real-Time Search & Custom Dark Filters:** Search across order title, description, ticket ID, and chef name. Filter with accessible custom dark dropdowns (`CustomSelect` with auto-scroll inside modals) across **Priority**, **Chef**, **Deadline**, and **Status**.
- **Resilient LocalStorage Persistence:** Saves orders, chefs, and preferences automatically with cross-tab `storage` sync and item-level sanitization so malformed entries cannot crash the app.
- **Mobile-First Responsive Design:** On mobile, shows compact stats and the **Order Board before Kitchen Intelligence**, wraps the topbar greeting/date cleanly so nothing clips, provides `~44px` touch targets on coarse-pointer devices, and avoids horizontal page overflow (`1440px` to `375px`).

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

### Welcome Screen (Desktop & Mobile)
<p align="center">
  <img src="./docs/welcome-screen.png" alt="ORDER UP Welcome Screen on Desktop" width="680" />
</p>
<p align="center">
  <img src="./docs/welcome-mobile.png" alt="ORDER UP Welcome Screen on Mobile" width="240" />
</p>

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
│   ├── AllOrdersView.jsx       # Tabular ledger view of all orders
│   ├── ChatToOrdersModal.jsx   # Rule-based WhatsApp/Discord chat parser modal
│   ├── ChefForm.jsx            # Add & edit chef modal with validation and focus trap
│   ├── ChefSummary.jsx         # Equal-height chef workload cards, Add/Edit/Delete controls
│   ├── ConfirmModal.jsx        # Delete / load-sample / clear-all confirmation dialog
│   ├── CustomSelect.jsx        # Accessible dark-theme dropdown select with auto-scroll
│   ├── DeleteChefModal.jsx     # Chef deletion dialog with order reassignment & safety guard
│   ├── FilterBar.jsx           # Multi-criteria priority, chef, deadline & status filters
│   ├── Header.jsx              # Topbar with greeting, search, alerts popover & Add Order CTA
│   ├── KitchenInsights.jsx     # Rule-based live insights panel (tie-aware)
│   ├── OrderBoard.jsx          # dnd-kit DndContext, sensors, DragOverlay portal & clean start
│   ├── OrderCard.jsx           # Kitchen-ticket card with rain strip, drag handle & quick controls
│   ├── OrderColumn.jsx         # Droppable/sortable status column + station empty state
│   ├── OrderForm.jsx           # Create & edit order modal with outdoor toggle & focus trap
│   ├── SettingsView.jsx        # Active chef selector, Load Sample Data & Clear All Data
│   ├── Sidebar.jsx             # Collapsible desktop sidebar + mobile drawer
│   ├── SummaryCards.jsx        # Dynamic KPI cards & kitchen status indicator
│   ├── Toast.jsx               # Lightweight toast notification stack
│   └── WelcomeScreen.jsx       # Full-screen kitchen pass welcome screen & flame CTA
├── data/
│   └── initialData.js          # Sample chefs, createSampleOrders() & column definitions
├── hooks/
│   ├── useFocusTrap.js         # Keyboard focus trap & return-focus hook for modals
│   ├── useLocalStorage.js      # Safe JSON persistence, sanitize & cross-tab sync
│   ├── useOrders.js            # Centralised CRUD, chef delete/reassign, monotonic IDs & clock
│   └── useWeather.js           # Open-Meteo fetch lifecycle, StrictMode-safe abort & retry
├── services/
│   └── weatherService.js       # Open-Meteo API client for VIT Vellore (12.9692, 79.1559)
├── styles/
│   ├── global.css              # Colour palette, typography & WCAG-friendly contrast tokens
│   ├── dashboard.css           # App shell, sidebar, topbar & grid layouts
│   ├── components.css          # Ticket cards, modals, custom selects, filters, checkbox & toasts
│   └── responsive.css          # Breakpoints (1440px → 375px), mobile reordering & 44px touch targets
├── utils/
│   ├── chatParser.js           # Rule-based chat parser, Hinglish dates & duplicate detector
│   ├── dateUtils.js            # Greeting, formatting, live overdue & deadline helpers
│   ├── orderUtils.js           # Stats, chef workload, tie-aware insights & filter helpers
│   └── validation.js           # Order & chef form validation rules
├── App.jsx
└── main.jsx
```

---

## Getting Started

### Prerequisites
- Node.js 20.19+ or 22.12+ (tested on Node `v26.13.0`)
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
- `order-up:orders:v1` — list of order tickets (sanitized on load; defaults to `[]` for new users)
- `order-up:chefs:v1` — chef roster (sanitized on load; defaults to `[]` for new users)
- `order-up:preferences:v1` — active chef selection, sidebar collapse state & monotonic `nextOrderNumber`

> **Note:** `LocalStorage` is browser- and device-specific. It persists data across refreshes and syncs across tabs in the same browser, and does not provide multi-user real-time synchronisation.

---

## Future Improvements

- **Cloud Sync & Auth:** Optional backend (e.g., Supabase / Firebase) for real-time multi-user collaboration across devices.
- **Export / Import:** JSON/CSV backup and restore for club event retrospectives.
- **Optional Status Picker in Chat Import:** Manual `To Do` / `In Progress` / `Served` dropdown per parsed chat suggestion.

---

## AI Usage Disclosure

See [AI_USE.md](./AI_USE.md) for an honest breakdown of AI tools used during development.
