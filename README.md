# Pulse — Real-Time Analytics Dashboard Simulator
**4th-Year Frontend Engineering Academic Project**

---

## 🚀 How to Run

```bash
# 1. Enter the project folder
cd analytics-dashboard

# 2. Install dependencies (one-time)
npm install

# 3. Start the dev server
npm run dev

# 4. Open in browser
# http://localhost:5173
```

**Build for production:**
```bash
npm run build
npm run preview    # preview the production build locally
```

---

## 📁 Folder Structure

```
analytics-dashboard/
├── index.html                        ← App entry point (loads Google Fonts)
├── vite.config.js                    ← Vite + React plugin setup
├── package.json                      ← Dependencies
└── src/
    ├── main.jsx                      ← ReactDOM.render + BrowserRouter
    ├── App.jsx                       ← Route definitions
    │
    ├── components/
    │   ├── layout/
    │   │   ├── DashboardLayout.jsx   ← Shell: Sidebar + Header + <Outlet>
    │   │   ├── Sidebar.jsx           ← Fixed left nav with NavLink
    │   │   └── Header.jsx            ← Sticky top bar
    │   ├── metrics/
    │   │   ├── MetricCard.jsx        ← KPI card (value, trend, alert)
    │   │   └── MetricCardSkeleton.jsx← Loading placeholder
    │   └── common/
    │       └── Sparkline.jsx         ← Reusable mini bar chart
    │
    ├── hooks/
    │   ├── useInterval.js            ← Safe setInterval wrapper
    │   └── useMetrics.js             ← Core data hook (base + derived state)
    │
    ├── utils/
    │   ├── dataGenerator.js          ← Simulated data engine
    │   └── formatters.js             ← Pure display-format helpers
    │
    ├── pages/
    │   ├── Overview.jsx              ← Main dashboard with 4 KPI cards
    │   ├── Performance.jsx           ← Endpoint latency + CPU/Memory
    │   └── Errors.jsx                ← Live error log
    │
    └── styles/
        ├── global.css                ← Design tokens, reset, keyframes
        ├── layout.css                ← Sidebar, header, shell
        └── components.css            ← Cards, tables, charts, utilities
```

---

## 🏗️ Architecture

### Pattern: Feature-Layered Modular Architecture

The project is split into **4 layers**:

| Layer | What it does |
|-------|-------------|
| **Utils** | Pure functions — data generation, formatting. No React. |
| **Hooks** | React state + effects. Business logic lives here, not in components. |
| **Components** | Dumb UI pieces. Receive props, render JSX. No data fetching. |
| **Pages** | Smart containers. Pull data via `useOutletContext`, compose components. |

### Data flow (one-way):
```
dataGenerator.js
       ↓
   useMetrics (hook)
       ↓
 DashboardLayout (holds state)
       ↓ (via Outlet context)
  Overview / Performance / Errors (pages)
       ↓ (via props)
  MetricCard / Table / Sparkline (components)
```

---

## 🧠 State Management

### Base State (stored in useState):
```js
metrics      → { orders, revenue, deliveryTime, rating }
prevMetrics  → previous snapshot (for trend direction)
isLoading    → boolean (skeleton UI control)
lastUpdated  → formatted timestamp string
```

### Derived State (computed in useMemo):
```js
trends        → computed from metrics + prevMetrics
alerts        → computed from metrics vs thresholds
displayValues → formatted strings from metrics
```

**Key principle**: Derived state is never stored — it's always computed fresh.
Storing derived state creates duplication and risk of inconsistency.

---

## ⚡ Performance Techniques

| Technique | Where | Why |
|-----------|-------|-----|
| `React.memo` | MetricCard, Sidebar, Header | Skips re-render when props unchanged |
| `useMemo` | trends, alerts, displayValues | Avoids recomputing derived state |
| `useCallback` | refresh function | Stable identity prevents interval restart |
| `useRef` in useInterval | Callback ref pattern | Always calls latest callback without resetting interval |
| Skeleton UI | SkeletonGrid | Prevents layout shift, better perceived perf |
| Staggered animation | MetricCard `--delay` | Smooth cascade reveal, no JS needed |

---

## 🖥️ Features

- ✅ 3-second auto-refresh with simulated data
- ✅ Manual refresh (button + keyboard shortcut R)
- ✅ Skeleton loading UI on first boot
- ✅ Trend indicators (↑ up / ↓ down / → stable) with % change
- ✅ Alert badges when thresholds exceeded
- ✅ Value flip animation on every data update
- ✅ System status "ONLINE" with pulse dot
- ✅ React Router v6 with nested routes + shared layout
- ✅ Keyboard accessible (focus rings, ARIA labels, aria-live)
- ✅ Dark theme with grid texture, IBM Plex Mono data font
- ✅ Responsive layout

---

## 🎓 Viva Questions & Answers

### React & Hooks

**Q1: What is the difference between useState and useMemo?**
> `useState` stores state — React persists it between renders and updating it triggers a re-render.  
> `useMemo` computes and caches a value — it only recalculates when its dependencies change. It does NOT trigger re-renders.  
> Use `useState` for data you need to update. Use `useMemo` for expensive computations derived from that data.

**Q2: Why did you use useCallback for the refresh function?**
> Without `useCallback`, every render creates a NEW function object reference.  
> Since `refresh` is passed as a dependency to `useInterval`, a new reference would restart the interval on every render, causing infinite loops and performance issues.  
> `useCallback` gives the function a stable identity — it only changes when its own dependencies change.

**Q3: What is the useRef callback pattern in useInterval?**
> The problem: if we put `callback` directly in `setInterval`, it captures a stale closure — it always uses the callback from the first render.  
> The fix: store the latest callback in a `useRef`. The interval always calls `savedCallback.current`, which is always up-to-date. This is Dan Abramov's "Making setInterval Declarative" pattern.

**Q4: What is derived state? Give an example from your project.**
> Derived state is state computed FROM other state — not stored independently.  
> Example: `trends` and `alerts` in `useMetrics`. They're computed from `metrics` and `prevMetrics` using `useMemo`. We never store them in `useState`. They automatically update when their source data changes, with zero risk of going out of sync.

**Q5: Why use React.memo on MetricCard?**
> `useMetrics` fires every 3 seconds. Without `memo`, all 4 MetricCards re-render on every tick — even cards whose value didn't change.  
> With `React.memo`, React does a shallow prop comparison before rendering. Only the card(s) with changed props re-render. This is granular, efficient re-render control.

### Architecture

**Q6: Why call useMetrics in DashboardLayout instead of each page?**
> Lifting state up. If each page had its own `useMetrics`, each would have:
> - Independent timers (not in sync)
> - Independent data (different numbers across pages)
> - Wasted memory (3× intervals instead of 1)
> One shared hook in the layout means all pages see the same snapshot, same timing.

**Q7: How do pages receive data without prop drilling?**
> React Router v6's `useOutletContext`. In `DashboardLayout`, we pass `<Outlet context={metricsCtx} />`. Child pages call `const data = useOutletContext()` to receive it.  
> This avoids threading props through every component layer — the router acts as a scoped context provider.

**Q8: What is the difference between base state and derived state?**
> Base state = raw data you store (`metrics`, `isLoading`). Changing it triggers re-renders.  
> Derived state = values you compute from base state (`trends`, `alerts`, `displayValues`). Storing derived state = duplication = bugs. Computing it = single source of truth.

**Q9: Why use Vite instead of Create React App?**
> Vite uses native ES modules + esbuild. Dev server starts in ~200ms vs CRA's 10-15s.  
> HMR (Hot Module Replacement) is near-instant. Production builds are faster and smaller.  
> CRA is deprecated; Vite is the current industry standard for React + Vite projects.

**Q10: Explain your CSS architecture.**
> Three CSS files by concern:  
> - `global.css`: Design tokens (CSS variables), reset, keyframes. Everything imports this foundation.  
> - `layout.css`: Structural rules — sidebar, header, shell. Layout-only.  
> - `components.css`: UI component styles — cards, tables, charts.  
> CSS variables (e.g. `--cyan`, `--bg-2`) ensure visual consistency across all files from one source of truth.

**Q11: How does the skeleton UI work?**
> `isLoading` starts as `true`. The layout renders `<SkeletonGrid />` — 4 placeholder cards with a CSS shimmer animation.  
> After ~900ms, `useInterval` fires `refresh()` for the first time, which sets `isLoading = false`.  
> React re-renders, replaces skeletons with real `MetricCard` components. No layout shift because both use the same grid dimensions.

**Q12: How do you ensure keyboard accessibility?**
> - All interactive elements are `<button>` or `<a>` (natively focusable)
> - `:focus-visible` CSS rule shows a cyan outline ring for keyboard users
> - `aria-label` on cards, buttons, and status indicators for screen readers
> - `aria-live="polite"` on metric values — screen readers announce changes
> - `role="navigation"`, `role="banner"`, `role="main"` landmark roles
> - Global `keydown` listener for the R shortcut (ignored if focus is on an input)

---

## 🧰 Tech Stack

| Tool | Version | Role |
|------|---------|------|
| React | 18.2 | UI rendering |
| React Router DOM | 6.22 | Client-side routing |
| Vite | 5.1 | Dev server + bundler |
| IBM Plex Mono | Google Fonts | Data display font |
| Syne | Google Fonts | UI heading font |
| Plain CSS | — | All styling (no Tailwind) |
