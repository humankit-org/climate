# climateboard

A clear, sourced overview of what actually drives climate change: greenhouse
gas emissions by country, sector, fuel and gas, plus warming attribution and
emulated live estimates.

The interface is a full-screen slide deck: vertical tabs, horizontal graphs,
a slim minimap rail, and a side panel with the numbers and sources.

## Develop

```sh
npm install
npm run dev        # local preview
npm run build      # static output to dist/
npm run fetch-data # regenerate data/*.json (run roughly yearly)
```

## Docs

- `SPEC-v2.md` — product vision, chart specifications, and the v2 technical
  rationale.
- `PLAN.md` — current status and roadmap.
- `AGENTS.md` — project rules, deployment notes, and performance gotchas.
- `data/README.md` — dataset documentation and sourcing rules.
