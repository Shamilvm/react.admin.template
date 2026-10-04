# AdminKit — React Admin Template

A production-grade, fully responsive admin dashboard template built with **React 18**, **TypeScript**, **Vite**, **Tailwind CSS**, **TanStack Query/Table**, and **Zustand**. It ships with a bilingual UI (**English** and **Arabic** with full RTL), 19 colour palettes with light/dark modes, 14 interface fonts + 10 Arabic fonts with adjustable text size, an advanced data table, a complete custom-fields UI kit, and a rich analytics dashboard.

> All data is mocked in `src/lib/mock/*` behind TanStack Query hooks, so you can swap in a real API without touching the pages.

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Routing & access control](#routing--access-control)
- [Internationalisation (i18n) & RTL](#internationalisation-i18n--rtl)
- [Theming](#theming)
- [Dashboard widgets](#dashboard-widgets)
- [Data table](#data-table)
- [Custom fields (UI kit)](#custom-fields-ui-kit)
- [UI components](#ui-components)
- [Data layer & connecting a real API](#data-layer--connecting-a-real-api)
- [State & persistence](#state--persistence)
- [Responsive design](#responsive-design)
- [Accessibility](#accessibility)
- [Code quality](#code-quality)
- [Browser support](#browser-support)

---

## Features

- **Dashboard** — welcome banner, KPI cards with sparklines, revenue overview, monthly target gauge, orders-by-status donut, traffic sources, sales by region, recent orders, top products, hourly order heatmap, conversion funnel, top performers, activity timeline and upcoming events.
- **Analytics** — 8 KPI cards plus 20 widgets: 30-day traffic overview, live real-time visitors, hourly traffic, session duration, channel radar, acquisition/retention, growth velocity, channels and devices, top pages, referrers, countries, browsers/OS, demographics, cohort retention, goals, campaigns (CTR/CPA/ROAS), search keywords, NPS/CSAT and Core Web Vitals. Includes range tabs and CSV export.
- **Management** — Users, Products and Orders with list, detail and create/edit pages.
- **Workspace** — Calendar (month view + event form), Chat, Mail and Tasks (drag-and-drop Kanban).
- **Chat** (`/chat`) — three-pane messenger:
  - Conversation list with pinned/unread/group/archived filters and a new-chat picker.
  - Grouped bubbles with read ticks, replies, reactions, edits and forwards.
  - Rich messages: image grid with lightbox, files, voice notes with waveform playback, link previews, contacts, locations, polls and system messages.
  - Typing indicator with simulated auto-replies, in-thread search, voice/video call screen, emoji picker, attachment menu and voice recording.
  - Contact/group info panel with shared media and members.
- **Mail** (`/mail`) — Gmail-style inbox:
  - Folders, labels, category tabs, search and filter chips.
  - Bulk selection and actions; snooze, archive, spam, trash, star and labels, with undo.
  - Threaded reading pane with attachments, calendar invite RSVP and smart replies.
  - Inline reply and a docked compose window with recipient chips, uploads, scheduled send and draft autosave.
  - Keyboard shortcuts (`?`).
- **Custom Fields** — every common form control (text, number, select, combobox, multi-select, tags, radio/checkbox groups, segmented control, rating, sliders, date/time, file & image upload, OTP, phone, colour picker, password strength…) wired to React Hook Form + Zod with a live JSON preview.
- **Settings** — Profile, Appearance (language, theme mode, palettes), Notifications and Billing.
- **Advanced data table** — global search, per-column filters (text / multi-select / number range / date range), filter row under the header, faceted toolbar filters, sorting, pinning, reordering, visibility, density, pagination, row selection with bulk actions, CSV export, and persisted per-table preferences.
- **Bilingual** — English and Arabic, typed dictionaries, pluralisation, locale-aware dates/numbers/currency, full RTL layout.
- **Theming** — 5 design packs (Classic, Minimal, Soft, Glass, Bold) with a first-run picker, 19 palettes × light/dark mode, CSS-variable driven (charts recolour automatically).
- **Auth & roles** — mock login, route guards, role-based routes (admin / manager / viewer), 403 and 404 pages.
- **Command palette** (`⌘K` / `Ctrl K`), notifications menu, toasts, modals, off-canvas panels, confirm dialogs.
- **Fully responsive** — mobile drawer navigation, collapsible desktop sidebar, touch-friendly controls.

## Tech stack

| Area | Library |
| --- | --- |
| Framework | React 18, TypeScript (strict) |
| Build | Vite 6 |
| Styling | Tailwind CSS 3, `tailwindcss-animate`, `class-variance-authority`, `tailwind-merge` |
| Routing | React Router 6 (lazy-loaded routes) |
| Server state | TanStack Query 5 |
| Tables | TanStack Table 8 |
| Client state | Zustand 5 (with `persist`) |
| Forms | React Hook Form + Zod |
| Charts | Recharts 2 |
| Drag & drop | dnd-kit |
| Icons | lucide-react |
| i18n | Custom, typed, dependency-free (`src/i18n`) |

## Getting started

**Requirements:** Node.js 18+ (20+ recommended) and npm.

```bash
# install dependencies
npm install

# start the dev server (http://localhost:5173)
npm run dev
```

**Demo credentials**

| Email | Password |
| --- | --- |
| `admin@example.com` | `admin` |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Type-check (`tsc -b`) and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run format` | Format the codebase with Prettier (+ Tailwind class sorting) |

## Project structure

```
src/
├── app/                    # Router, providers, auth/role guards, route error boundary
├── components/
│   ├── chat/               # Chat components (sidebar, bubbles, attachments, voice, composer, emoji picker, info panel…)
│   ├── mail/               # Mail components (folders, list, reader, compose window, store, shortcuts…)
│   ├── analytics/          # Analytics widgets (traffic, realtime, cohorts, campaigns, web vitals…)
│   ├── charts/             # Recharts wrappers: trend, comparison, donut, sparkline, chart card/tooltip
│   ├── dashboard/          # Dashboard widgets (WidgetCard, WelcomeBanner, GoalCard, heatmap, funnel…)
│   ├── data-table/         # DataTable, column header menu, filters, toolbar, inline filter row
│   ├── fields/             # Custom field components (text, choice, range, select, upload)
│   ├── layout/             # App shell, sidebar, navbar, command palette, notifications, nav config
│   └── ui/                 # Base UI primitives (button, input, modal, popover, toast, tabs…)
├── hooks/                  # Data hooks (TanStack Query), media query, persistent state
├── i18n/
│   ├── config.ts           # Supported locales (label, native label, dir, Intl locale, flag)
│   ├── index.ts            # translate(), t, useT(), useI18n(), document lang/dir sync
│   ├── types.ts            # plural(), typed key helpers
│   └── locales/{en,ar}/    # Namespaced dictionaries
├── lib/
│   ├── api/                # TanStack Query client
│   ├── mock/               # Mock data + async fetchers (users, products, orders, analytics, web analytics)
│   ├── theme/              # Palettes + theme provider
│   ├── csv.ts              # CSV export helper
│   └── utils.ts            # cn(), locale-aware formatters (currency, number, compact, date, relative time)
├── pages/                  # Route pages (dashboard, users, products, orders, calendar, chat, mail, tasks, fields, settings, login, errors)
├── store/                  # Zustand stores (auth, ui)
└── styles/globals.css      # Tailwind layers, CSS variables, palettes, RTL helpers, print styles
```

Path alias: `@/` → `src/`.

## Routing & access control

Routes are defined in `src/app/router.tsx` and lazy-loaded.

| Path | Page | Access |
| --- | --- | --- |
| `/login` | Login | Guests only |
| `/dashboard` | Dashboard | Authenticated |
| `/dashboard/analytics` | Analytics | Authenticated |
| `/users`, `/users/:id` | Users list / detail | Authenticated |
| `/users/new`, `/users/:id/edit` | User form | `admin`, `manager` |
| `/products`, `/products/:id` | Products list / detail | Authenticated |
| `/products/new`, `/products/:id/edit` | Product form | `admin`, `manager` |
| `/orders`, `/orders/:id` | Orders list / detail | Authenticated |
| `/calendar`, `/chat`, `/mail`, `/tasks` | Workspace (`/messages` redirects to `/chat`) | Authenticated |
| `/fields` | Custom fields UI kit | Authenticated |
| `/settings/profile` · `appearance` · `notifications` · `billing` | Settings | Authenticated |
| `/403` | Forbidden | Public |
| `*` | Not found | — |

- `AuthGuard` redirects unauthenticated users to `/login` (and back after sign-in).
- `GuestGuard` keeps signed-in users away from `/login`.
- `RoleGuard` sends users without the required role to `/403`.
- Sidebar entries live in `src/components/layout/nav-config.ts` (they also feed the command palette).

## Internationalisation (i18n) & RTL

A small, **type-safe** i18n layer with no external dependency.

### Supported languages

| Code | Language | Direction | Intl locale |
| --- | --- | --- | --- |
| `en` | English | LTR | `en-US` |
| `ar` | العربية (Arabic) | RTL | `ar-u-nu-latn` (Arabic with Latin digits) |

Users switch language from the **navbar language menu**, the **login page**, or **Settings → Appearance → Language & direction**. The choice is persisted, applied before first paint (no flash) by an inline script in `index.html`, and sets `<html lang dir>`.

### Dictionaries

Messages are split into namespaces under `src/i18n/locales/<locale>/`:

`common` · `layout` · `table` · `auth` · `errors` · `dashboard` · `analytics` · `users` · `products` · `orders` · `workspace` · `settings` · `fields` · `chat` · `mail`

- **English is the source of truth.** Keys are inferred from the English objects, so `t("dashboard.kpis.revenue")` is autocompleted and typo-checked.
- **Arabic dictionaries are typed** as `Messages["<namespace>"]` — a missing key is a compile error.
- Missing translations fall back to English, then to the key itself.

### Usage

```tsx
import { useT, useI18n, t } from "@/i18n";

function Example({ count }: { count: number }) {
  const t = useT();                                   // reactive, inside components
  return <p>{t("users.list.count", { count })}</p>;   // {param} interpolation
}

const { locale, dir, setLocale } = useI18n();         // current locale + switcher
toast({ title: t("common.toast.success") });          // non-reactive `t` for handlers/utilities
```

**Pluralisation** uses `Intl.PluralRules` (including Arabic’s six forms):

```ts
import { plural } from "@/i18n/types";

export const users = {
  list: {
    count: plural({ one: "{count} user", other: "{count} users" }),
  },
};
// ar: plural({ zero: "…", one: "…", two: "…", few: "{count} …", many: "{count} …", other: "{count} …" })
```

**Formatting** — always use the locale-aware helpers in `src/lib/utils.ts`: `formatCurrency`, `formatNumber`, `formatCompact`, `formatDate`, `formatRelativeTime`. Dashboard helpers (`monthLabel`, `formatDelta`, `formatPercent`, `weekdayNames`, `hourLabel`) live in `src/components/dashboard/format.ts`.

> Pages remount when the language changes, so values formatted during render always refresh. Never call `t()` at module top level — build option arrays, column definitions and Zod schemas inside components or functions.

### RTL guidelines

- Use **logical** Tailwind utilities: `ms-*/me-*`, `ps-*/pe-*`, `start-*/end-*`, `text-start/text-end`, `border-s/border-e`, `rounded-s/rounded-e`. Avoid `ml/mr/pl/pr/left/right/text-left/text-right`.
- Use the `rtl:` variant for transforms (e.g. `-translate-x-full rtl:translate-x-full`).
- Directional icons (arrows, chevrons) are mirrored automatically in RTL via CSS; add `data-no-flip` to opt out.
- Charts keep a left-to-right axis; OTP, phone, URLs and codes are forced `dir="ltr"`.
- Arabic uses **IBM Plex Sans Arabic**; letter-spacing is disabled for Arabic text.

### Adding a new language

1. Add the locale to `LOCALES` in `src/i18n/config.ts` (label, native label, `dir`, Intl locale, flag).
2. Create `src/i18n/locales/<code>/` with every namespace, typed as `Messages["<namespace>"]`, and an `index.ts` exporting the full `Messages` object.
3. Register it in the `dictionaries` map in `src/i18n/index.ts`.
4. (Optional) Add a font rule for `html[lang="<code>"]` in `globals.css`.

## Theming

### Design packs

A **design pack** is a complete visual style, so each project built from this template can have its own look. There are five packs (`src/lib/theme/packs.ts`):

| Pack | Look | Palette · font |
|---|---|---|
| **Classic** (default) | Gradient sidebar, balanced corners, soft shadows | Emerald Green · System UI |
| **Minimal** | Light bordered sidebar, flat, no shadows | Clean Minimal · Inter |
| **Soft** | Floating sidebar and navbar, large radius, airy shadows | Lavender Dream · Plus Jakarta Sans |
| **Glass** | Frosted translucent surfaces over a colourful canvas | Ocean Blue · Outfit |
| **Bold** | Brutalist: square corners, 2px outlines, hard offset shadows | Sunset Coral · Space Grotesk |

- **First run:** `/welcome` walks through an introduction, a pack picker and palette/mode fine-tuning. `OnboardingGate` sends visitors there until they finish or skip.
- **Switching:** the layers icon in the navbar, Settings → Appearance → Design Pack, or "Show introduction" in the pack menu. Picking a pack also applies its palette and font; both can still be changed afterwards.
- **How it works:** `ThemeProvider` sets `data-pack` on `<html>`. The `[data-pack]` blocks in `globals.css` override `--radius` and `--shadow-card/raised/overlay` (Tailwind's `rounded-*` and `shadow-card/raised/overlay` read these), and restyle surfaces: `Card` (`.pack-surface`) and any `border bg-card shadow-card` panel. Sidebar variant, sidebar rounding and navbar classes come from each pack's `layout`.
- **Per project:** set `DEFAULT_PACK` in `src/store/ui.store.ts`.
- **Adding a pack:** add an entry to `PACKS` and its id to `PackId`, add a `[data-pack="…"]` block to `globals.css`, then add its name and description under `settings.appearance.packs.items` in both locales.

### Palettes, mode and fonts

- **19 palettes** (`src/lib/theme/palettes.ts`): Sapphire Indigo, Ocean Blue, Royal Violet, **Emerald Green (default)**, Midnight Navy, Graphite Gold, Burgundy Wine, Lagoon Teal, Electric Fuchsia, Sunset Coral, Citrus Lime, Blush Rose, Lavender Dream, Mint Frost, Cornflower Blue, Aqua Mist, Onyx Black, Deep Navy, Clean Minimal.
- **Light / dark mode** (default: light), toggled from the navbar or Settings → Appearance.
- Colours are HSL CSS variables (`--primary`, `--background`, `--chart-1…8`, `--sidebar-from/to`, …) consumed by Tailwind (`bg-primary`, `text-muted-foreground`, …) and charts.
- **Typography** (Settings → Appearance): 14 Latin interface fonts (System UI, Inter, Plus Jakarta Sans, DM Sans, Manrope, Poppins, Outfit, Figtree, Lexend, Nunito, Work Sans, Space Grotesk, IBM Plex Sans, Source Sans 3), 10 Arabic fonts (IBM Plex Sans Arabic, Cairo, Tajawal, Almarai, Noto Kufi Arabic, Readex Pro, Rubik, Changa, Noto Naskh Arabic, Amiri) and 4 text sizes (14–17px, scaling the whole rem-based UI). Fonts are defined in `src/lib/theme/fonts.ts` and loaded from Google Fonts only when selected. `ThemeProvider` sets `--font-latin`, `--font-arabic` and `--app-font-size`; the Arabic font comes first in the stack when the UI is in Arabic.
- Change the defaults in `src/store/ui.store.ts` (`DEFAULT_PACK`, `palette`, `mode`, `font`, `arabicFont`, `fontSize`, `locale`) and the `:root` fallback variables in `src/styles/globals.css`.

## Dashboard widgets

All widgets live in `src/components/dashboard/` and share the `WidgetCard` shell.

| Widget | Description |
| --- | --- |
| `WelcomeBanner` | Greeting by time of day, date, today’s revenue / orders / visitors with deltas, quick actions |
| `StatCard` (`components/ui`) | KPI card with tone colour, delta pill, caption and area sparkline |
| `RevenueOverview` | Revenue / expenses / profit trend with toggleable series and profit margin |
| `GoalCard` | Semicircle gauge for the monthly target with achieved / target / remaining |
| `OrdersStatusCard` | Donut chart with legend, counts and percentages |
| `TrafficSourcesCard` | Stacked share bar + per-source visits and change |
| `SalesByRegionCard` | Country list with flags, revenue, orders and relative bars |
| `RecentOrdersCard` | Compact orders table with status badges |
| `TopProductsCard` | Ranked best sellers with revenue, units sold and trend |
| `OrderHeatmapCard` | Day × hour order heatmap with peak indicator |
| `ConversionFunnelCard` | Visit → purchase funnel with drop-off rates |
| `TopPerformersCard` | Sales leaderboard with target progress |
| `ActivityTimelineCard` | Live activity feed with typed events |
| `UpcomingEventsCard` | Upcoming events with date tiles, relative day and attendees |

Mock data for every widget is in `src/lib/mock/analytics.ts` (stored as keys, ISO dates and raw numbers so it can be localised).

## Analytics widgets

The Analytics page (`/dashboard/analytics`) uses widgets from `src/components/analytics/`, also built on `WidgetCard`. Data comes from `src/lib/mock/web-analytics.ts` via `useWebAnalytics()`.

| Widget | Description |
| --- | --- |
| `TrafficOverviewCard` | 30-day chart with metric tabs (visitors, sessions, page views, bounce rate) and totals |
| `RealtimeCard` | Live active-user count, per-minute bars, top active pages and device split (simulated updates) |
| `HourlyTrafficCard` | Today vs. yesterday by hour with peak badge |
| `SessionDurationCard` | Session-length histogram and engaged-session share |
| `ChannelRadarCard` | Radar comparison of six performance dimensions, this vs. previous period |
| `TopPagesCard` | Pages with views, unique views, average time and colour-coded bounce rate |
| `ReferrersCard` | Referring domains with visits, relative bars and change |
| `CountriesCard` | Visitors by country with localised names (`Intl.DisplayNames`), flags, share and change |
| `TechnologyCard` | Browser / operating system tabs with share bar |
| `DemographicsCard` | Gender split and male/female bars per age group |
| `CohortRetentionCard` | Weekly cohort retention heat grid with week-4 average |
| `GoalsCard` | Goal completions vs. target, conversion rate and change |
| `CampaignsCard` | Campaign table with spend, clicks, CTR, conversions, CPA, ROAS and totals |
| `SearchKeywordsCard` | Organic keywords with clicks, impressions, CTR and position change |
| `SatisfactionCard` | NPS with promoter/passive/detractor split, trend, CSAT and response count |
| `WebVitalsCard` | LCP, INP, CLS, FCP and TTFB with status and good / needs-improvement / poor distribution |

`StatCard` deltas accept `favorable` for metrics where a decrease is good (e.g. bounce rate).

## Data table

`src/components/data-table` provides a generic `DataTable<TData>` on top of TanStack Table.

```tsx
<DataTable
  columns={columns}
  data={data}
  isLoading={isLoading}
  storageKey="users"                                   // persists visibility, order, pinning, density, page size, filter row
  searchPlaceholder={t("users.list.searchPlaceholder")}
  resultLabel={(count) => t("users.list.count", { count })}
  enableRowSelection
  bulkActions={(rows, clear) => <Button onClick={clear}>…</Button>}
  exportFilename="users"
/>
```

Column options via `meta`:

| Option | Purpose |
| --- | --- |
| `label` | Display name in menus, chips and CSV |
| `filter` | `{ type: "text" }`, `{ type: "select", options, toolbar? }`, `{ type: "number", step?, format? }`, `{ type: "date" }` |
| `align` | `"right"` aligns header/cell to the end |
| `hideBelow` | Auto-hide below a breakpoint (`sm`/`md`/`lg`/`xl`) |
| `defaultHidden` | Hidden until the user shows it |
| `headerClassName` / `cellClassName` | Extra classes |
| `exportValue` | Custom CSV value |

Column menu (⋯): sort, filter, pin start/end, move, hide. Toolbar: search, faceted filters, filter-row toggle, view options (density, columns, reset), export.

## Custom fields (UI kit)

`src/components/fields` (demoed on `/fields`):

- **Text** — `AffixInput`, `NumberInput`, `CopyInput`, `PasswordStrength`, `OtpInput`, `PhoneInput`, `ColorPicker`
- **Choice** — `RadioGroup`, `RadioCards`, `CheckboxGroup`, `SegmentedControl`, `Rating`
- **Range** — `Slider`, `RangeSlider`
- **Select** — `Combobox`, `MultiSelect`, `TagsInput`
- **Upload** — `FileDropzone`, `ImageUpload`

All controls are controlled components designed to work with React Hook Form’s `Controller`.

## UI components

`src/components/ui` includes: Alert, Avatar / AvatarStack, Badge, Breadcrumb, Button, Card, Checkbox, ConfirmDialog, DescriptionList, DropdownMenu, EmptyState, FormField, FormSection, Input, Label, Modal, Offcanvas, PageHeader, Pagination, PasswordInput, Popover, Progress / ProgressCircle, RowActions, SearchInput, Select, Separator, Skeleton, Spinner, StatCard, StatusBadge, Stepper, Switch, Table, Tabs, Textarea, Timeline, Toast, Tooltip, TransferList.

**TransferList** is a general-purpose dual-list picker for choosing a subset of anything (members, permissions, recipients, products, countries…). It wraps [`@veeyem/react-transfer-list`](https://www.npmjs.com/package/@veeyem/react-transfer-list) with a theme layer (`transfer-list.css`) so it follows the palette, dark mode, design pack and RTL. `createLocalFetch(rows, { toItem, filters })` gives in-memory data the same search and filter panel as an API, and `inValues` matches select/checkbox/radio filter values. See UI kit → Transfer list (`/ui/transfer-list`) for static, filtered, async and copy/paste examples. Keep `remoteUrl`, `fetchFn`, `filters` and `onChange` referentially stable — the list refetches when they change. Its built-in labels ("excluded", "Move all", "Copy", …) are English only.

Popovers and row menus are portalled with fixed positioning, flip upward near the viewport edge and respect RTL alignment.

## Data layer & connecting a real API

- Fetchers in `src/lib/mock/*.ts` simulate latency and return typed data.
- Hooks in `src/hooks/use-data.ts` and `src/hooks/use-users.ts` wrap them with TanStack Query (query keys, mutations, cache invalidation).
- The query client is configured in `src/lib/api/query-client.ts`.

To use a real backend, replace the mock fetchers with HTTP calls (e.g. `axios`, already a dependency) returning the same shapes — pages and hooks stay unchanged. Replace the mock sign-in in `src/pages/login/LoginPage.tsx` with your auth endpoint and store the token via `useAuthStore().signIn(user, token)`.

## State & persistence

| Store | Key (localStorage) | Contents |
| --- | --- | --- |
| `useAuthStore` | `admin-auth` | User, token, auth flag |
| `useUIStore` | `admin-ui` | Palette, mode, fonts, text size, locale, sidebar collapsed |
| `usePersistentState` | `table:<storageKey>` | Per-table preferences |

Clear these keys to reset the app to its defaults.

## Responsive design

- Mobile-first layouts; breakpoints from 390px phones to wide desktops (content max-width 1600px).
- Mobile: off-canvas navigation drawer, stacked toolbars, horizontally scrollable tables, 16px inputs (no iOS zoom), safe-area padding.
- Desktop: collapsible icon rail sidebar with tooltips.
- Print styles hide navigation chrome.

## Accessibility

- Skip-to-content link, semantic landmarks, `aria-*` labels (translated), `aria-sort` on sortable headers, `aria-live` regions for results and toasts.
- Keyboard support: command palette navigation, Escape to close overlays, focus rings, keyboard-accessible menus and drag-and-drop with translated announcements.

## Code quality

- TypeScript `strict`, ESLint (typescript-eslint, react-hooks, react-refresh) and Prettier with Tailwind class sorting.
- Before committing: `npm run lint && npm run build`.

## Browser support

Latest versions of Chrome, Edge, Firefox and Safari (including iOS Safari and Android Chrome).
