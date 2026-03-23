# PDE Service Health Monitor — Playwright E2E Spec

## Testing Rules

1. **Data attributes** — every interactive or assertable element has a unique
   `data-test` attribute following the pattern `data-test="pde-<feature>-<type>-<action>"`.
2. **Happy-path only** — no negative or error-case tests.
3. **Page Object Model** — all locators and reusable actions live in POM classes
   under `ui-tests/pages/`. Tests import POMs; they do not use raw locators.
4. **Parallel execution** — every test is fully independent (no shared state,
   no ordering dependencies) so the suite can run with `fullyParallel: true`.

---

## Data-Test Attribute Convention

| Pattern | Example |
|---------|---------|
| `pde-<feature>-button-<action>` | `pde-header-button-check-all` |
| `pde-<feature>-input-<field>` | `pde-add-service-input-name` |
| `pde-<feature>-text-<label>` | `pde-header-text-title` |
| `pde-<feature>-badge-<label>` | `pde-header-badge-service-count` |
| `pde-<feature>-card-<label>` | `pde-service-card-container` |
| `pde-<feature>-select-<field>` | `pde-incident-select-severity` |

---

## File Structure

```
ui-tests/
├── SPEC.md
├── pages/
│   ├── AppPage.ts          # Root page — navigation, header, summary bar
│   ├── AddServiceForm.ts   # Add Service form locators + submit action
│   ├── ServiceCard.ts      # Card locators, expand/collapse, Run Check, Delete
│   └── IncidentPanel.ts    # Add Incident form, resolve action
└── tests/
    ├── header.spec.ts      # Header and status summary bar
    ├── add-service.spec.ts # Adding a new service
    ├── health-check.spec.ts# Run Check and Check All flows
    ├── service-card.spec.ts# Expand/collapse card interactions
    ├── incidents.spec.ts   # Add and resolve incidents
    └── delete-service.spec.ts # Delete a service
```

---

## Page Objects

### `AppPage`
Wraps top-level page navigation and shared elements.

**Locators**
- `titleText` — `data-test="pde-header-text-title"`
- `serviceCountBadge` — `data-test="pde-header-badge-service-count"`
- `checkAllButton` — `data-test="pde-header-button-check-all"`
- `statusSummaryBar` — `data-test="pde-status-summary-bar"`

**Actions**
- `goto()` — navigate to `/`
- `clickCheckAll()` — click the Check All button

---

### `AddServiceForm`
Wraps the always-visible Add Service form.

**Locators**
- `nameInput` — `data-test="pde-add-service-input-name"`
- `urlInput` — `data-test="pde-add-service-input-url"`
- `submitButton` — `data-test="pde-add-service-button-submit"`

**Actions**
- `addService(name, url)` — fills both fields and clicks submit

---

### `ServiceCard`
Wraps a single service card identified by service name.

**Locators** (scoped to the card matching the given name)
- `container(name)` — `data-test="pde-service-card-container"`
- `statusBadge(name)` — `data-test="pde-service-card-badge-status"`
- `runCheckButton(name)` — `data-test="pde-service-card-button-run-check"`
- `expandToggle(name)` — `data-test="pde-service-card-button-expand"`
- `deleteButton(name)` — `data-test="pde-service-card-button-delete"`
- `recentChecksSection(name)` — `data-test="pde-service-card-section-recent-checks"`
- `addIncidentButton(name)` — `data-test="pde-service-card-button-add-incident"`

**Actions**
- `expand(name)` — click the card to open expanded view
- `collapse(name)` — click the card again to close
- `runCheck(name)` — click Run Check and wait for status to update
- `deleteService(name)` — click Delete Service (accepts confirm dialog)

---

### `IncidentPanel`
Wraps the inline incident form and incident list within an expanded card.

**Locators**
- `titleInput` — `data-test="pde-incident-input-title"`
- `severitySelect` — `data-test="pde-incident-select-severity"`
- `createButton` — `data-test="pde-incident-button-create"`
- `cancelButton` — `data-test="pde-incident-button-cancel"`
- `resolveButton(title)` — `data-test="pde-incident-button-resolve"` scoped by incident title
- `incidentItem(title)` — `data-test="pde-incident-item"` scoped by title text

**Actions**
- `openForm(serviceCard)` — click Add Incident on the given card
- `createIncident(title, severity)` — fills form and clicks Create Incident
- `resolveIncident(title)` — click Resolve for the given incident title

---

## Test Scenarios

### `header.spec.ts`

| # | Name | Steps | Assert |
|---|------|-------|--------|
| 1 | Shows app title | `goto()` | `titleText` = "PDE Service Monitor" |
| 2 | Shows correct service count | `goto()` | `serviceCountBadge` = "6 services" |
| 3 | Shows status summary bar | `goto()` | `statusSummaryBar` is visible |
| 4 | Check All button is visible | `goto()` | `checkAllButton` is visible |

---

### `add-service.spec.ts`

| # | Name | Steps | Assert |
|---|------|-------|--------|
| 1 | Adds a new service | `goto()`, `addService("My API", "https://example.com")` | card with "My API" is visible |
| 2 | Service count increments after add | `goto()`, `addService(...)` | `serviceCountBadge` = "7 services" |
| 3 | New service has unknown status | `goto()`, `addService(...)` | status badge shows "unknown" |

---

### `health-check.spec.ts`

| # | Name | Steps | Assert |
|---|------|-------|--------|
| 1 | Run Check updates status | `goto()`, `runCheck("PDE Documents Service")` | status badge is no longer "unknown" |
| 2 | Run Check shows last checked time | `goto()`, `runCheck(...)` | card shows "Checked just now" or time |
| 3 | Check All runs checks for all services | `goto()`, `clickCheckAll()`, wait | all 6 service cards have updated status |

---

### `service-card.spec.ts`

| # | Name | Steps | Assert |
|---|------|-------|--------|
| 1 | Card expands on click | `goto()`, `expand("PDE Documents Service")` | "Recent Checks" section is visible |
| 2 | Card collapses on second click | `goto()`, `expand(...)`, `collapse(...)` | "Recent Checks" section is hidden |
| 3 | Expanded card shows Incidents section | `goto()`, `expand(...)` | "Incidents" heading is visible |
| 4 | Expanded card shows Delete Service button | `goto()`, `expand(...)` | `deleteButton` is visible |

---

### `incidents.spec.ts`

| # | Name | Steps | Assert |
|---|------|-------|--------|
| 1 | Can add an incident | `goto()`, `expand(...)`, `createIncident("DB down", "critical")` | incident "DB down" appears in list |
| 2 | Incident shows correct severity badge | after add | "Critical" badge is visible |
| 3 | Can resolve an incident | after add, `resolveIncident("DB down")` | "Resolved" badge visible, Resolve button gone |
| 4 | Resolved incident has line-through title | after resolve | title has `text-decoration: line-through` |

---

### `delete-service.spec.ts`

| # | Name | Steps | Assert |
|---|------|-------|--------|
| 1 | Can delete a service | `goto()`, `expand(...)`, `deleteService(...)` | card is no longer in the DOM |
| 2 | Service count decrements after delete | after delete | `serviceCountBadge` = "5 services" |
