# BlockSync UI/UX Design Notes

## Visual System & Polarity
- **Theme Tokens (`frontend/src/styles/tokens.css`)**: CSS custom properties define surface hierarchy, typography, spacing, border radii, elevation shadows, motion curves, and focus rings for both **Daylight (`light`)** and **Night Cabin (`dark`)** themes.
- **Contrast Discipline**: Every text/surface pair was audited with `axe-core` to hold >= 4.5:1 contrast (`#0F172A`/`#475569` on light surfaces, `#F1F5F9`/`#CBD5E1` on dark surfaces, `#0369A1`/`#1F6124`/`#B8420A` paired with `#FFFFFF` on schedule slabs and primary controls).
- **Offline Typography**: Self-hosted Latin subsets (`Inter` and `JetBrains Mono`, OFL 1.1) served from `frontend/public/fonts/` with zero external requests.

## Signature 3D Corridor Time-Space Matrix
- **File**: `frontend/src/components/CorridorTimeSpace3D.jsx` (lazy-loaded via `React.lazy`, isolated into `three-vendor` bundle chunk).
- **Visual Encoding**:
  - **Z-Axis**: Three TPJ Division track lanes (`TPJ–SRGM`, `TPJ–GOC`, `TPJ–KRR`) with ballasted beds, dual rails, sleepers, and translucent timetable window pads.
  - **X-Axis**: Shift time (`06:00–12:00`).
  - **Y-Axis & Connectors**: Stacked maintenance slabs coupled by emerald synergy bridges and separated by pulsing amber 25kV isolation walls; dashed wireframes show the sequential baseline footprint.
- **Interactions & Resilience**: `OrbitControls` with damping, camera presets (`Isometric`, `Top Plan`, `Elevation`), zoom/reset buttons, `Raycaster` hover telemetry, and click-to-focus CP-SAT rationale drawer.
- **Performance & Fallback**: Rolling FPS watchdog drops pixel ratio/sleeper density first and switches automatically to `CorridorTimeSpace2D` (`2D Plan`) if frame rate remains low, WebGL fails, or `prefers-reduced-motion` is enabled.

## Motion & Accessibility
- Transitions stay within `160–360ms` on a single `cubic-bezier(0.22, 1, 0.36, 1)` curve (`bsRevealUp`, `bsScaleIn`, `AnimatedNumber` KPI count-ups, SVG downtime comparison bars), all suspended under `@media (prefers-reduced-motion: reduce)`.
- Landmarks (`header`, `section`, `main`, `nav`, `footer`), sequential headings, focusable scroll regions (`tabIndex={0}`), `Escape`-dismissible dialogs, and responsive layouts (`390px` to `1920px`) are verified with `axe-core` (0 violations) and Lighthouse (Performance 100, Accessibility 100).
