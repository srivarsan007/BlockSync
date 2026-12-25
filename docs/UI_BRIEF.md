# BlockSync UI/UX Redesign Brief

## User & 10-Second Grasp
Southern Railway Tiruchirappalli Division (TPJ) Chief Train Controllers and Engineering, S&T, and TRD planners. Within 10 seconds, users must see how CP-SAT joint bundling merges 9 requests into 5 closures, reclaiming 120 track minutes with zero 25kV conflicts.

## Top Three Visuals & Numbers
1. **Closures & Time Saved**: **5 vs 9 baseline blocks** (**44% reduction**, **120 min saved**).
2. **25kV Safety Guardrail**: **0 overlap violations** across **5 TRD conflicts** and **4 bundled pairs**.
3. **3D Corridor Time-Space Matrix**: WebGL matrix plotting `TPJ–SRGM`, `TPJ–GOC`, and `TPJ–KRR` against shift time (`06:00–12:00`).

## Visual Metaphor & Alternatives
- **Metaphor**: **Divisional Control-Room Interlocking Board** — ballasted track lanes, timetable window pads, emerald bundle bridges, and pulsing 25kV isolation walls.
- **Alternative 1 (Chosen)**: *Dual-Polarity Rail Telemetry Console* pairing an outcome KPI strip, lazy-loaded 3D Corridor Matrix with 2D fallback, and inspection drawers.
- **Alternative 2 (Rejected)**: *Spreadsheet-First Ledger* — flat rows obscure bundling geometry and slow conflict triage.

## Design Tokens
- **5-Color Palette (Light / Dark)**: Canvas `#F3F6FA`/`#0B111A`, Surface & Ink `#FFFFFF`+`#0F172A`/`#131D2E`+`#F1F5F9`, Engineering `#005A9C`/`#0284C7`, S&T `#245C20`/`#16803C`, TRD/Conflict `#B44309`+`#B91C1C`/`#C2410C`+`#DC2626`.
- **Fonts**: Self-hosted Latin `Inter` and `JetBrains Mono` only.
- **Motion**: `160–360ms` transitions (`cubic-bezier(0.22, 1, 0.36, 1)`), KPI count-ups, chart draw-ins, pulsing conflict beams, honoring `prefers-reduced-motion`.
- **3D Role**: Shows bundling geometry and baseline ghost savings with orbit/tilt, hover telemetry, click-to-focus rationale, FPS scaling, and 2D fallback.

## Untouched Boundaries
`optimizer/`, `backend/`, data models, CSV datasets, pytest suite, and passwordless offline demo contract.
