# Project memory

## Product intent & audience

- App is a service-management dashboard tracking maintenance services (ollas, bombas, equipos alternos), likely for internal operations users.
- User requested: a global year filter (selecting e.g. 2026 shows only services registered that year) and a new tab with monthly indicator calculations (tables from a provided image: programados, ejecutados, tolerancia, vencidos, porcentajes, aportación sobre 20 puntos).
- Scope discipline expected: only apply requested changes, nothing more.
- User expects changes to be "cargados al repositorio"; project currently has no repository configured (deploys limited to the current project).

## Brand personality & voice

- Assistant replies are expected in Spanish, concise and step-by-step.

## Visual design & UX direction

- Dashboard uses tabbed navigation; new tab added: **"Indicadores Mensuales"**.
- Existing filters: by month plus a monthly close ("cierre mensual"); year filter was added alongside them and applies to the whole dashboard.
- Monthly tab presents two tables per month with percentages and contribution metrics, mirroring the reference image layout.

## Decisions, constraints & rationale

- Year filter normalizes year inputs: accepts formats like `26` and `2026`.
- Monthly indicator logic reuses existing service data fields/formulas rather than duplicating calculations.
- Categories tracked: ollas, bombas, equipos alternos; metrics include scheduled vs executed counts, tolerance, overdue, percentages, and contribution over 20 points.
- Validation approach: syntax checks plus verifying calculations against counts from the reference image.

## Open questions & assumptions

- "Año" refers to the service registration year (assumed field basis for the filter).
- No git repository is connected; clarify with user how/where they want code pushed.
- Exact tolerance and scoring rules for the monthly indicators are inferred from the image; confirm if formulas match their official methodology.