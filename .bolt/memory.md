# Project memory

## Product intent & audience

- Service-management dashboard tracking maintenance services (ollas, bombas, equipos alternos), likely for internal operations users.
- Global year filter exists; selecting a year shows only services registered that year.
- "Indicadores Mensuales" tab shows monthly indicator calculations (programados, ejecutados, tolerancia, vencidos, porcentajes, aportación sobre 20 puntos).
- Scope discipline expected: only apply requested changes, nothing more.
- User expects changes "cargados al repositorio"; no repository currently configured.

## Brand personality & voice

- Assistant replies in Spanish, concise and step-by-step.

## Visual design & UX direction

- Tabbed navigation; tabs include "Indicadores Mensuales".
- Global filters: month + monthly close ("cierre mensual") + year (applies dashboard-wide).
- Monthly indicators tab now has its **own month filter**: on entry shows a "Selecciona un mes" placeholder instead of deploying all months; only the selected month's tables render (e.g. "Enero/2026").
- Empty state: if selected month has no services, show a notice instead of empty tables.
- Month list in the tab filter adjusts to the globally selected year.
- Tables mirror the reference image layout with percentages and contribution metrics.

## Decisions, constraints & rationale

- Year filter normalizes year inputs (accepts `26` and `2026`).
- Monthly indicator logic reuses existing service data fields/formulas rather than duplicating calculations.
- Monthly tab deliberately avoids rendering all months at once — per user request, queried month-only view replaces the general deployment.
- Cache-busting via version bumps in HTML when updating JS files.
- Validation: syntax checks plus verifying calculations against counts from the reference image.

## Open questions & assumptions

- "Año" assumed to refer to service registration year.
- No git repository connected; clarify how/where user wants code pushed.
- Tolerance and scoring rules inferred from the image; confirm formulas match official methodology.