// All pricing math lives here, so the UI only displays results.

export type Mode = "Independent" | "Combined"
export type Frequency = 15 | 30 | 60
export type Lookback = 8 | 10 | 12 | 16

export interface Monitor {
  id: string
  name: string
  mode: Mode
  entities: number // 1–10. Independent: 1 signal each. Combined: 1 signal total.
  frequency: Frequency // minutes between checks
  hoursPerDay: number
  daysPerWeek: number
  lookbackWeeks: Lookback
}

export interface Scenario extends Omit<Monitor, "id"> {
  count: number // identical monitors in the scenario
}

export interface Assumptions {
  creditValue: number // $ per credit
  baseCreditsPerCheck: number // covers the included signals
  includedSignals: number // per monitor
  addonCreditsPerSignal: number // per extra signal, per check
  lookbackMultipliers: Record<Lookback, number> // 8 weeks is the base (1x)
  daysPerMonth: number
  baseline: {
    monitors: number
    frequency: Frequency
    signals: number
    hoursPerDay: number
    daysPerWeek: number
  }
}

export const MAX_ENTITIES = 10
export const FREQUENCIES: Frequency[] = [15, 30, 60]
export const LOOKBACKS: Lookback[] = [8, 10, 12, 16]
export const formatLookback = (w: Lookback) => (w === 8 ? "8 weeks (base)" : `${w} weeks`)
export const MODES: Mode[] = ["Independent", "Combined"]

export const DEFAULT_ASSUMPTIONS: Assumptions = {
  creditValue: 0.5,
  baseCreditsPerCheck: 0.1,
  includedSignals: 3,
  addonCreditsPerSignal: 0.025,
  // Placeholders, not decided yet. 8 weeks is always 1x.
  lookbackMultipliers: { 8: 1, 10: 1.125, 12: 1.25, 16: 1.5 },
  daysPerMonth: 30,
  baseline: { monitors: 1, frequency: 15, signals: 3, hoursPerDay: 12, daysPerWeek: 7 },
}

let nextId = 0
export const newId = () => `m${++nextId}`

export const newMonitor = (): Monitor => ({
  id: newId(),
  name: "New monitor",
  mode: "Independent",
  entities: 3,
  frequency: 15,
  hoursPerDay: 12,
  daysPerWeek: 7,
  lookbackWeeks: 8,
})

export const EXAMPLE_MONITORS: Monitor[] = [
  { id: newId(), name: "SIP trunks", mode: "Independent", entities: 10, frequency: 15, hoursPerDay: 12, daysPerWeek: 7, lookbackWeeks: 8 },
  { id: newId(), name: "Call queues", mode: "Independent", entities: 10, frequency: 15, hoursPerDay: 12, daysPerWeek: 7, lookbackWeeks: 8 },
  { id: newId(), name: "DIDs", mode: "Independent", entities: 10, frequency: 15, hoursPerDay: 12, daysPerWeek: 7, lookbackWeeks: 8 },
  { id: newId(), name: "All hunt groups (pooled)", mode: "Combined", entities: 10, frequency: 30, hoursPerDay: 12, daysPerWeek: 7, lookbackWeeks: 8 },
]

const base = { mode: "Independent" as Mode, hoursPerDay: 12, daysPerWeek: 7, lookbackWeeks: 8 as Lookback }
export const SCENARIOS: Scenario[] = [
  { ...base, name: "Included baseline: 1 monitor every 15 min", count: 1, entities: 3, frequency: 15 },
  { ...base, name: "Included baseline: 2 monitors every 30 min", count: 2, entities: 3, frequency: 30 },
  { ...base, name: "Included baseline: 4 monitors every 60 min", count: 4, entities: 3, frequency: 60 },
  { ...base, name: "Pricing example: 1 monitor every 15 min, 24/7", count: 1, entities: 3, frequency: 15, hoursPerDay: 24 },
  { ...base, name: "10 Combined monitors every 15 min", count: 10, mode: "Combined", entities: 10, frequency: 15 },
  { ...base, name: "10 Independent monitors every 30 min, 5 entities", count: 10, entities: 5, frequency: 30 },
  { ...base, name: "10 Independent monitors every 60 min, 10 entities", count: 10, entities: 10, frequency: 60 },
  { ...base, name: "Large: 3 Independent monitors every 15 min, 10 entities", count: 3, entities: 10, frequency: 15 },
  { ...base, name: "Large: same, 24/7", count: 3, entities: 10, frequency: 15, hoursPerDay: 24 },
  { ...base, name: "Large: same, 12-week lookback", count: 3, entities: 10, frequency: 15, lookbackWeeks: 12 },
]

// ---------- Calculations ----------

export const signalsFor = (mode: Mode, entities: number) => (mode === "Combined" ? 1 : entities)

export const checksPerMonth = (frequency: number, hoursPerDay: number, daysPerWeek: number, a: Assumptions) =>
  (60 / frequency) * hoursPerDay * a.daysPerMonth * (daysPerWeek / 7)

export const creditsPerCheck = (signals: number, lookbackWeeks: Lookback, a: Assumptions) =>
  (a.baseCreditsPerCheck + Math.max(0, signals - a.includedSignals) * a.addonCreditsPerSignal) *
  (lookbackWeeks === 8 ? 1 : (a.lookbackMultipliers[lookbackWeeks] ?? 1))

export interface Result {
  signals: number // per monitor
  checks: number // per month, all monitors
  creditsPerCheck: number
  creditsPerMonth: number
  costPerMonth: number
}

export function calculate(m: Omit<Monitor, "id" | "name">, a: Assumptions, count = 1): Result {
  const signals = signalsFor(m.mode, m.entities)
  const checks = count * checksPerMonth(m.frequency, m.hoursPerDay, m.daysPerWeek, a)
  const cpc = creditsPerCheck(signals, m.lookbackWeeks, a)
  const creditsPerMonth = checks * cpc
  return { signals, checks, creditsPerCheck: cpc, creditsPerMonth, costPerMonth: creditsPerMonth * a.creditValue }
}

export function includedCreditsPerMonth(a: Assumptions) {
  const b = a.baseline
  const checks = b.monitors * checksPerMonth(b.frequency, b.hoursPerDay, b.daysPerWeek, a)
  return checks * (a.baseCreditsPerCheck + Math.max(0, b.signals - a.includedSignals) * a.addonCreditsPerSignal)
}

export const billablePerYear = (creditsPerMonth: number, a: Assumptions) =>
  Math.max(0, creditsPerMonth - includedCreditsPerMonth(a)) * a.creditValue * 12

// ---------- Formatting ----------

export const fmtNumber = (n: number, digits = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })
export const fmtMoney = (n: number, digits = 0) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: digits, maximumFractionDigits: digits })
export const fmtPercent = (n: number) => `${fmtNumber(n * 100)}%`
export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : min))
