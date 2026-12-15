# Anomaly Detection credit calculator

A small React + TypeScript app (Vite, Tailwind, shadcn/ui) that shows how many credits a monitor setup uses and what it costs.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## How it's organised

```
src/
  lib/pricing.ts            All pricing math, defaults, example monitors and scenarios
  App.tsx                   Page layout and tabs (Calculator, Scenarios, Assumptions)
  components/
    SummaryCards.tsx        Totals at the top of the Calculator tab
    MonitorTable.tsx        Editable list of monitors
    ScenariosTable.tsx      Read-only example setups
    AssumptionsForm.tsx     Pricing inputs and the included baseline
    NumberField.tsx         Number input helper
    OptionSelect.tsx        Select helper for short fixed lists
    ui/                     shadcn/ui components (button, card, input, label, select, table, tabs, badge)
```

To change a default price, example monitor or scenario, edit `src/lib/pricing.ts`.

## Pricing rules

- **Signals:** Independent monitor = 1 signal per entity (max 10). Combined monitor = 1 signal however many entities it pools.
- **Checks per month** = (60 / minutes between checks) x hours per day x days per month x (days per week / 7)
- **Credits per check** = (base credits + extra signals beyond the included 3 x add-on credits) x lookback multiplier (8 weeks = base 1x; 10, 12 and 16 weeks each have their own multiplier)
- **Cost** = credits x credit value ($0.50)
- **Included baseline:** 1 monitor every 15 min with 3 signals, 12 h x 7 days (144 credits/month at 0.1 credits per check).

Still open: base credits per check (0.1 vs ~0.07), add-on rate (0.025-0.03), lookback multipliers (placeholders: 10 wk 1.125x, 12 wk 1.25x, 16 wk 1.5x).

## Adding more shadcn components

`components.json` is set up, so `npx shadcn@latest add <component>` works in this project.
