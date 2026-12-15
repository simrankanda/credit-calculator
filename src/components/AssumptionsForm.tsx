import { RotateCcw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { NumberField } from "@/components/NumberField"
import { OptionSelect } from "@/components/OptionSelect"
import {
  type Assumptions, type Lookback, DEFAULT_ASSUMPTIONS, FREQUENCIES, LOOKBACKS, fmtMoney, fmtNumber, includedCreditsPerMonth,
} from "@/lib/pricing"

interface FieldProps {
  id: string
  label: string
  hint?: string
  open?: boolean
  children: React.ReactNode
}

function Field({ id, label, hint, open, children }: FieldProps) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>
        {label}
        {open && <Badge variant="outline">Open</Badge>}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

interface Props {
  value: Assumptions
  onChange: (value: Assumptions) => void
}

export function AssumptionsForm({ value: a, onChange }: Props) {
  const set = <K extends keyof Assumptions>(key: K, v: Assumptions[K]) => onChange({ ...a, [key]: v })
  const setBaseline = <K extends keyof Assumptions["baseline"]>(key: K, v: Assumptions["baseline"][K]) =>
    onChange({ ...a, baseline: { ...a.baseline, [key]: v } })
  const setMultiplier = (weeks: Lookback, v: number) =>
    onChange({ ...a, lookbackMultipliers: { ...a.lookbackMultipliers, [weeks]: v } })
  const included = includedCreditsPerMonth(a)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div className="space-y-1.5">
            <CardTitle>Pricing</CardTitle>
            <CardDescription>Credits per check = (base + extra signals × add-on) × lookback multiplier.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => onChange(DEFAULT_ASSUMPTIONS)}>
            <RotateCcw /> Defaults
          </Button>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field id="creditValue" label="Credit value ($)" hint="$ per credit. From the Dec 10 meeting.">
            <NumberField id="creditValue" value={a.creditValue} step={0.05} min={0} onChange={(v) => set("creditValue", v)} />
          </Field>
          <Field id="base" label="Base credits per check" hint="Covers the included signals. ~0.07 keeps 24/7 at $100/mo." open>
            <NumberField id="base" value={a.baseCreditsPerCheck} step={0.01} min={0} onChange={(v) => set("baseCreditsPerCheck", v)} />
          </Field>
          <Field id="included" label="Signals included per monitor" hint="Extra signals are charged as add-ons.">
            <NumberField id="included" value={a.includedSignals} min={0} onChange={(v) => set("includedSignals", v)} />
          </Field>
          <Field id="addon" label="Add-on credits per extra signal" hint="Per check. Working range 0.025–0.03." open>
            <NumberField id="addon" value={a.addonCreditsPerSignal} step={0.005} min={0} onChange={(v) => set("addonCreditsPerSignal", v)} />
          </Field>
          <Field id="dpm" label="Days per month" hint="Used to turn checks per day into checks per month.">
            <NumberField id="dpm" value={a.daysPerMonth} min={28} max={31} onChange={(v) => set("daysPerMonth", v)} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Included baseline</CardTitle>
          <CardDescription>
            What every customer gets. The same credits also cover 2 monitors every 30 min or 4 every 60 min.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field id="bm" label="Monitors">
            <NumberField id="bm" value={a.baseline.monitors} min={1} onChange={(v) => setBaseline("monitors", v)} />
          </Field>
          <Field id="bf" label="Check every">
            <OptionSelect value={a.baseline.frequency} options={FREQUENCIES} format={(f) => `${f} min`}
              onChange={(v) => setBaseline("frequency", v)} />
          </Field>
          <Field id="bs" label="Signals per monitor">
            <NumberField id="bs" value={a.baseline.signals} min={1} onChange={(v) => setBaseline("signals", v)} />
          </Field>
          <Field id="bh" label="Hours per day" hint="Baseline is 12 h × 7 days.">
            <NumberField id="bh" value={a.baseline.hoursPerDay} min={1} max={24} onChange={(v) => setBaseline("hoursPerDay", v)} />
          </Field>
          <Field id="bd" label="Days per week">
            <NumberField id="bd" value={a.baseline.daysPerWeek} min={1} max={7} onChange={(v) => setBaseline("daysPerWeek", v)} />
          </Field>
          <div className="grid content-start gap-1 rounded-lg bg-muted p-4 text-sm">
            <span className="text-muted-foreground">Included each month</span>
            <span className="text-lg font-semibold tabular-nums">{fmtNumber(included, 1)} credits</span>
            <span className="text-muted-foreground tabular-nums">
              {fmtMoney(included * a.creditValue, 2)}/mo · {fmtMoney(included * a.creditValue * 12)}/yr
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Lookback multipliers <Badge variant="outline">Open</Badge>
          </CardTitle>
          <CardDescription>
            Longer lookback multiplies a monitor's credits per check. 8 weeks is the base (1×). Values are placeholders.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LOOKBACKS.map((w) => (
            <Field key={w} id={`lb${w}`} label={w === 8 ? "8 weeks (base)" : `${w} weeks`}>
              <NumberField
                id={`lb${w}`}
                value={w === 8 ? 1 : a.lookbackMultipliers[w]}
                step={0.05}
                min={1}
                disabled={w === 8}
                onChange={(v) => setMultiplier(w, v)}
              />
            </Field>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
