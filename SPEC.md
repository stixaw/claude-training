# PDE Service Health Monitor — Spec

## 1. Problem Statement

A dashboard for PDE engineers to monitor the health of real PDE services.
The app ships with a pre-configured list of PDE service health endpoints,
makes real HTTP requests to check their status, tracks check history over
time, and allows engineers to log incidents against services. All check
history and incident data lives in React state — no backend persistence.

## 2. Pre-Configured Services

The app loads with the following six services on initial render. Users can
also add additional services manually via the form.

| Name | URL |
|------|-----|
| PDE Documents Service | <https://pde-documents-service.dev.platform.aws.chgit.com/readiness> |
| PDE Providers Service Next | <https://pde-providers-service-next.stage.platform.aws.chgit.com/health> |
| PDE Identity Service Next | <https://pde-identity-service-next.stage.platform.aws.chgit.com/health> |
| PDE Job Recommendation Service | <https://pde-job-recommendation-service.prod.platform.aws.chgit.com/readiness> |
| CHG Work Schedule Service | <https://chg-work-schedule-service.prod.platform.aws.chgit.com/health/readiness> |
| PDE Availability Service | <https://pde-availability-service.prod.platform.aws.chgit.com/readiness> |

These six services are created in state during app initialization, in the
exact order listed above, each with status 'unknown' and lastCheckedAt null.
They are NOT hardcoded in a config file — they are initialized inline in
the root App component's initial state.

## 3. Data Model

Use these exact TypeScript interfaces in `src/types/index.ts`:

```typescript
export type ServiceStatus = 'healthy' | 'degraded' | 'down' | 'unknown';
export type IncidentSeverity = 'critical' | 'warning' | 'info';
export type IncidentStatus = 'open' | 'investigating' | 'resolved';

export interface Service {
  id: string;               // crypto.randomUUID()
  name: string;             // 1–100 characters
  url: string;              // valid URL
  status: ServiceStatus;
  lastCheckedAt: Date | null;
  createdAt: Date;
}

export interface HealthCheck {
  id: string;               // crypto.randomUUID()
  serviceId: string;
  status: ServiceStatus;    // excludes 'unknown'
  responseTime: number;     // milliseconds
  checkedAt: Date;
}

export interface Incident {
  id: string;               // crypto.randomUUID()
  serviceId: string;
  title: string;            // 1–200 characters
  severity: IncidentSeverity;
  status: IncidentStatus;
  createdAt: Date;
  resolvedAt: Date | null;
}
```

Do not add any fields beyond what is listed. Do not rename any fields.

## 4. Functional Requirements

### 4.1 Health Checks (Real HTTP)

Each service card has a button labeled exactly "Run Check".

**Check logic:**

1. Record the start time using `performance.now()`.
2. Make a `fetch()` request to the service URL with a 5000ms timeout
   using `AbortController`.
3. Record the end time using `performance.now()`.
4. Calculate `responseTime` as `Math.round(endTime - startTime)`.
5. Determine status:
   - HTTP 200 AND responseTime < 1000ms → `'healthy'`
   - HTTP 200 AND responseTime >= 1000ms → `'degraded'`
   - Any non-200 status code → `'down'`
   - Network error, CORS error, or timeout → `'down'`
6. Create a new `HealthCheck` record with the calculated status and
   responseTime.
7. Update the parent `Service` record's `status` and `lastCheckedAt`.

**CORS handling:** These internal service endpoints may not return CORS
headers. Use `fetch(url, { mode: 'no-cors' })` as a fallback strategy.
When using `no-cors` mode, the response is opaque (status 0, no body).
In this case:

- If the fetch completes without throwing (opaque response received),
  treat as `'healthy'` with the measured responseTime.
- If the fetch throws (network error, DNS failure, timeout), treat
  as `'down'` with responseTime of 5000.

**"Check All" button** in the header, labeled exactly "Check All":

- Runs checks for all services sequentially (not in parallel).
- 500ms delay between each service check.
- Disabled while any check is in progress.

**Loading state:** While a check is running on a service:

- Show a spinning SVG animation (CSS `animate-spin` on a circular arrow
  icon) replacing the status dot on that card.
- Disable the "Run Check" button for that service, change its text to
  "Checking..." and set opacity to 50%.

### 4.2 Service Management

**Add Service form** — always visible at the top of the page, below the
status summary bar. Two input fields side by side on desktop, stacked
on mobile (below 640px):

- **Name field:** placeholder "Service name", `maxLength={100}`
- **URL field:** placeholder "Health endpoint URL", `type="url"`
- **Submit button:** labeled exactly "Add Service"

**Validation (on submit only, not on change):**

- Name empty → show "Name is required" in red (#EF4444) text, 12px,
  directly below the name input.
- URL empty → show "URL is required" in red (#EF4444) text, 12px,
  directly below the URL input.
- URL not valid (doesn't start with http:// or https://) → show
  "Must be a valid URL" in red (#EF4444) text, 12px, below the URL input.
- Clear errors when the user starts typing in the errored field.

**After successful add:** Clear both fields, add the new service to the
END of the services list with status 'unknown' and lastCheckedAt null.

**Delete service:** At the bottom of the expanded card view, a button
labeled exactly "Delete Service" in red (#EF4444) text. On click, show
a browser-native `window.confirm()` dialog with the text:
`Delete ${serviceName}? This will remove all health check history and incidents.`
If confirmed, remove the service and all associated HealthCheck and
Incident records from state.

### 4.3 Incident Management

**"Add Incident" button** on each expanded service card, labeled exactly
"Add Incident". On click, toggles an inline form (not a modal) directly
below the button with:

- **Title input:** placeholder "Incident title", `maxLength={200}`
- **Severity select:** dropdown with options "critical", "warning", "info".
  Default selection: "warning".
- **Submit button:** labeled exactly "Create Incident"
- **Cancel button:** labeled exactly "Cancel", closes the form.

**Validation (on submit):**

- Title empty → show "Title is required" in red (#EF4444), 12px,
  below the title input.

**After successful create:** Close the form, add incident to state with
status 'open' and resolvedAt null. New incidents appear at the TOP of
the incident list (newest first).

**Incident list** displays inside the expanded card, below the chart.
Each incident shows:

- Severity badge: colored pill with text. critical = red (#EF4444) bg
  with white text, warning = yellow (#EAB308) bg with black text,
  info = blue (#3B82F6) bg with white text. Badge text is the severity
  value capitalized ("Critical", "Warning", "Info").
- Title text. If resolved, apply `line-through` text decoration.
- Status badge: 'open' = gray (#9CA3AF) bg, 'investigating' = yellow
  (#EAB308) bg, 'resolved' = green (#22C55E) bg with white text.
  Badge text is the status value capitalized.
- **"Resolve" button** — only shown when status is NOT 'resolved'.
  Labeled exactly "Resolve". On click, sets status to 'resolved' and
  resolvedAt to `new Date()`.

## 5. UI Specification

### 5.1 Page Structure (top to bottom)

1. **Header** — fixed to top, full width, 64px height, white (#FFFFFF)
   background, bottom border 1px solid #E5E7EB. Contains:
   - Left: app title "PDE Service Monitor" in 20px bold, color #111827.
   - Right: service count badge (gray pill showing "{n} services") and
     "Check All" button (blue #3B82F6 bg, white text, 14px, 8px 16px
     padding, rounded 6px).

2. **Status Summary Bar** — full width, 48px height, #F9FAFB background,
   bottom border 1px solid #E5E7EB. See section 7b.

3. **Add Service Form** — full width, 16px padding, #FFFFFF background,
   bottom border 1px solid #E5E7EB.

4. **Service Cards Grid** — 16px padding on all sides. CSS Grid with
   `grid-template-columns: repeat(auto-fill, minmax(380px, 1fr))` and
   gap of 16px.

### 5.2 Service Cards

Each card: white (#FFFFFF) background, 1px solid #E5E7EB border,
rounded 8px, 16px padding, `box-shadow: 0 1px 3px rgba(0,0,0,0.1)`.

**Collapsed card shows (top to bottom):**

- **Row 1:** Service name (16px, bold, #111827) on the left. Status
  indicator on the right: a 10px diameter circle (border-radius 50%)
  filled with the status color, followed by 4px gap, then status text
  (14px, same color as dot). Status colors:
  - healthy: #22C55E
  - degraded: #EAB308
  - down: #EF4444
  - unknown: #9CA3AF
- **Row 2:** URL in 13px, color #6B7280, `text-overflow: ellipsis`,
  `overflow: hidden`, `white-space: nowrap`, max-width 100%.
- **Row 3:** Two items separated by a middle dot (·):
  - Last checked: "Checked {relative time}" or "Never checked" if null.
    Relative time format: "<1 min" = "just now", 1-59 min = "{n}m ago",
    1-23 hr = "{n}h ago", 1+ days = "{n}d ago". Color #9CA3AF, 13px.
  - Response time: "{n}ms" from most recent HealthCheck, or omit entirely
    if no checks exist. Color #9CA3AF, 13px.
- **Row 4:** "Run Check" button. Blue outline style: 1px solid #3B82F6,
  color #3B82F6, bg transparent, 13px, 6px 12px padding, rounded 6px.
  On hover: bg #3B82F6, color white.

**Clicking anywhere on the card (except buttons)** toggles the expanded
view. Use a chevron icon (▶ collapsed, ▼ expanded) to the right of the
service name to indicate state.

**Expanded card shows (below the collapsed content):**

- 1px solid #E5E7EB top border as separator, 16px top margin.
- **Health Check Timeline:** heading "Recent Checks" (14px, bold,
  #374151), followed by the last 10 HealthCheck records for this
  service, sorted newest first. Each entry shows:
  - Status dot (8px, same colors as above)
  - Status text (13px)
  - Response time "{n}ms" (13px, #6B7280)
  - Timestamp in HH:MM:SS format (13px, #9CA3AF)
  - Displayed as a vertical list with 8px gap between entries.
  - If no checks: show "No health checks yet — run your first check"
    in #9CA3AF, 13px, italic.
- **Response Time Chart** — see section 7a. 16px top margin.
- **Incidents section:** heading "Incidents" (14px, bold, #374151),
  16px top margin. "Add Incident" button (same outline style as
  Run Check but green: 1px solid #22C55E, color #22C55E). Incident
  list below. If no incidents: show "No incidents recorded" in
  #9CA3AF, 13px, italic.
- **Delete Service button** — 16px top margin, full width, text
  centered. Red text #EF4444, bg transparent, 1px solid #EF4444,
  rounded 6px, 8px 16px padding, 13px. On hover: bg #EF4444,
  color white.

### 5.3 Empty State

When no services exist (user has deleted all including the pre-configured
ones), show centered vertically and horizontally in the card grid area:

- Text: "No services monitored" in 18px, #9CA3AF.
- Below it: "Add a service above to get started" in 14px, #9CA3AF.

## 6. Technical Constraints

- React 18 + TypeScript, bootstrapped with Vite.
- Tailwind CSS only. No component libraries (no MUI, Chakra, Ant, shadcn).
- State management: `useReducer` in App.tsx with a single reducer
  managing all state (services, healthChecks, incidents). Action types:
  `ADD_SERVICE`, `DELETE_SERVICE`, `ADD_HEALTH_CHECK`, `UPDATE_SERVICE_STATUS`,
  `ADD_INCIDENT`, `RESOLVE_INCIDENT`. No Redux, Zustand, Jotai, or
  Context API.
- Recharts for the response time chart. No other charting libraries.
- No localStorage, no IndexedDB, no database. State resets on refresh.
- No authentication, no user accounts.
- Must work with: `npm install && npm run dev`
- Use Vite proxy to handle CORS — configure `vite.config.ts` to proxy
  requests through the dev server:

  ```
  server: {
    proxy: {
      '/api/health': {
        target: 'https://placeholder.com',
        changeOrigin: true,
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            // Dynamic target based on query param
            const url = new URL(req.url!, 'http://localhost');
            const target = url.searchParams.get('url');
            if (target) {
              const targetUrl = new URL(target);
              proxyReq.setHeader('host', targetUrl.host);
              (options as any).target = targetUrl.origin;
            }
          });
        }
      }
    }
  }
  ```

  The app should call `/api/health?url=<encoded-service-url>` for each
  health check, letting the Vite dev server proxy the request to avoid
  CORS issues. If this proxy approach proves too complex, fall back to
  the `no-cors` fetch strategy described in section 4.1.

### File Structure

```
src/
├── App.tsx                         # Root component, useReducer, renders layout
├── main.tsx                        # Entry point, renders App
├── index.css                       # Tailwind imports
├── types/
│   └── index.ts                    # All TypeScript interfaces and type aliases
├── utils/
│   ├── healthCheck.ts              # performHealthCheck(url): Promise<{status, responseTime}>
│   └── timeFormat.ts               # formatRelativeTime(date): string, formatTime(date): string
├── components/
│   ├── Header.tsx                  # App header with title, count badge, Check All
│   ├── StatusSummaryBar.tsx        # Global status counters
│   ├── AddServiceForm.tsx          # Name + URL form with validation
│   ├── ServiceCard.tsx             # Collapsed/expanded card, receives service + checks + incidents as props
│   ├── HealthCheckTimeline.tsx     # List of recent checks for a service
│   ├── ResponseTimeChart.tsx       # Recharts line chart
│   ├── IncidentList.tsx            # List of incidents + Add Incident form
│   └── EmptyState.tsx              # Shown when no services exist
```

One component per file. No additional files. No additional directories.

## 7. Feature Extensions

These are part of the main build, not separate phases. Implement them
as part of the initial application.

### 7a. Response Time Chart

**File:** `src/components/ResponseTimeChart.tsx`

- Uses Recharts `LineChart`, `Line`, `XAxis`, `YAxis`, `Tooltip`,
  `ReferenceLine`, `ResponsiveContainer`.
- Only renders when the service has >= 2 health checks.
- Shows the most recent 20 HealthCheck records (or fewer if less exist),
  sorted oldest-to-newest (left-to-right on X axis).
- X axis: `checkedAt` formatted as HH:MM:SS. Font size 11px, color #9CA3AF.
- Y axis: `responseTime` in ms. Font size 11px, color #9CA3AF.
  Label: "ms" at the top of the axis.
- Line: stroke color matches the MOST RECENT check's status color
  (healthy=#22C55E, degraded=#EAB308, down=#EF4444). Stroke width 2.
  `dot` prop set to `false`. `type="monotone"`.
- Reference line: horizontal at y=1000, stroke #9CA3AF, strokeDasharray
  "5 5", label "1s threshold" positioned at right, fill #9CA3AF,
  font size 11px.
- Tooltip: white background, 1px solid #E5E7EB border, rounded 4px.
  Shows "Response Time: {n}ms" and "Time: HH:MM:SS".
- `ResponsiveContainer` with width="100%" and height={200}.
- 16px top margin, 16px bottom margin.

### 7b. Global Status Summary Bar

**File:** `src/components/StatusSummaryBar.tsx`

- Renders between Header and AddServiceForm.
- If no services exist: do not render at all (return null).
- If all services have status 'healthy': render a single bar with
  green (#22C55E) background, white text, centered:
  "✓ All systems operational" (14px).
- Otherwise: render four counter pills in a horizontal row, centered
  with 8px gap between each:
  - "Healthy: {n}" — bg #22C55E, white text
  - "Degraded: {n}" — bg #EAB308, black text
  - "Down: {n}" — bg #EF4444, white text
  - "Unknown: {n}" — bg #9CA3AF, white text
  - Each pill: 13px font, 4px 12px padding, rounded 9999px (full pill).
  - Only show pills where count > 0.
- Height: 48px. Vertically center content. Background #F9FAFB.
  Bottom border 1px solid #E5E7EB.

## 8. Out of Scope

Do not implement any of the following:

- Persistent storage of any kind
- Authentication or user accounts
- Notifications, alerts, or sound effects
- Service grouping, tagging, or categorization
- Dark mode or theme switching
- Export/import functionality
- Automated or scheduled health checks (manual trigger only)
- Drag-and-drop reordering of services
- Pagination of health checks or incidents
- Any routes or pages beyond the single page
- WebSocket or Server-Sent Events connections
