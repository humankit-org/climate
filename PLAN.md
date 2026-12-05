# PLAN — Climateboard

Living roadmap. For architecture rules and data sourcing, see AGENTS.md;
for dataset documentation, see data/README.md. The v2 redesign rationale and
full specification live in SPEC-v2.md.

## Done

### v1 (archived in git history)

- Full-screen slide shell with nested scroll-snap, dots-minimap, arrows.
- Country donut with EU bundling, Rest-of-world zoom, per-country panels.
- Sector, source/gas, warming, stats, and cumulative slides.
- Data pipeline (`scripts/fetch-data.mjs`) from OWID, NOAA, HadCRUT5.

### v2 — clean-sheet chart layer (current worktree)

- **Kept the full-screen deck**, but removed the whole-SVG zoom and glow
  filters that caused the group-click freeze.
- **New Countries slide**
  - Nested ring: outer emissions, inner population; no on-arc label clutter.
  - Produced ↔ Consumed lens toggle.
  - EU and Rest of world split **in place**, with breadcrumb, group totals,
    member lists, and no "100% of the world" illusion.
  - Country detail panel: share, absolute, population share, ratio,
    per-capita, cumulative share, produced-vs-consumed bars, sector mix,
    fuel mix.
  - **All-countries table** (213 rows): searchable, sortable, with share,
    absolute, population share, per-person, ratio and cumulative where
    available. The EU is un-bundled; Rest of world is not shown as a country.
  - Selection dims context; Escape/back returns one level.
- **New minimap** — slim rail, active pill, labels only on hover.
- **Warming slide** — temperature line instead of 176 bars; horizontal
  driver waterfall that includes cooling and a net marker; driver rows update
  a detail note with range.
- **Sources & gases** — larger bars, explicit total reconciliation notes.
- **Stats** — 2×2 dashboard, 2-decimal warming, no 9-decimal odometer.
- **Cumulative** — clean ring + legend.
- **Performance** — group click ~4 ms handler, no frame >50 ms under 6× CPU
  throttle (v1 measured 300–433 ms frames / 3–14 fps).
- **Keyboard** — ring segments focusable, Enter/Space selects, Escape backs
  out; panel scrolling is not hijacked by the deck arrows.

## Next

- **Actions / Perspective** (phase 2): sourced personal-action comparisons and
  system-vs-individual levers. Do not ship unsourced numbers. Reserve the nav
  item until the data is ready.
- **Sector/fuel drill-downs** only with verified sources (transport
  sub-sectors, agriculture, etc.).
- **Company-level accountability** (Carbon Majors) as a separate optional lens.
- **CSV download** for the all-countries table.
- **Historical trend** for selected countries (absolute / per-capita / share).
- **Trade lens** (net carbon imports) and fair-share dumbbell.
- **Light theme** (tokens already centralised).
- **About/data page** — restore the caveats list and make the methodology
  explicit; currently it lists sources but the caveats are commented out.

## Working agreements

- UI iterations happen via todo.md notes → implement → screenshot-verify
  with Playwright + Chromium (`node scripts/screenshot.mjs`).
- Numbers ship only with a visible source; caveats live on /about and in the
  data file's `notes`.
- Do not reintroduce whole-SVG scale transforms, drop-shadow filters during
  animation, or implicit DOM-class state machines. The chart state must be a
  single typed object and the render must be cheap.
- todo.md is the user's scratch list — clear or archive it after each batch.
