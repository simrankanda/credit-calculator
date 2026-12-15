import { Plus, RotateCcw, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { NumberField } from "@/components/NumberField"
import { OptionSelect } from "@/components/OptionSelect"
import {
  type Assumptions, type Monitor, FREQUENCIES, LOOKBACKS, MAX_ENTITIES, MODES, formatLookback,
  calculate, clamp, fmtMoney, fmtNumber,
} from "@/lib/pricing"

interface Props {
  monitors: Monitor[]
  assumptions: Assumptions
  onChange: (monitors: Monitor[]) => void
  onAdd: () => void
  onReset: () => void
}

export function MonitorTable({ monitors, assumptions, onChange, onAdd, onReset }: Props) {
  const update = (id: string, patch: Partial<Monitor>) =>
    onChange(monitors.map((m) => (m.id === id ? { ...m, ...patch } : m)))
  const remove = (id: string) => onChange(monitors.filter((m) => m.id !== id))

  const rows = monitors.map((m) => ({ m, r: calculate(m, assumptions) }))
  const totalCredits = rows.reduce((s, { r }) => s + r.creditsPerMonth, 0)
  const totalCost = rows.reduce((s, { r }) => s + r.costPerMonth, 0)
  const totalSignals = rows.reduce((s, { r }) => s + r.signals, 0)

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1.5">
          <CardTitle>Monitors</CardTitle>
          <CardDescription>
            One row per monitor. Independent = 1 signal per entity. Combined = 1 signal for all entities. Max {MAX_ENTITIES} entities.
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onReset}>
            <RotateCcw /> Examples
          </Button>
          <Button size="sm" onClick={onAdd}>
            <Plus /> Add monitor
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-40">Name</TableHead>
              <TableHead className="min-w-[7.5rem]">Mode</TableHead>
              <TableHead className="min-w-16">Entities</TableHead>
              <TableHead className="min-w-24">Every</TableHead>
              <TableHead className="min-w-16">Hours/day</TableHead>
              <TableHead className="min-w-16">Days/wk</TableHead>
              <TableHead className="min-w-[9.5rem]">Lookback</TableHead>
              <TableHead className="text-right">Signals</TableHead>
              <TableHead className="text-right">Checks/mo</TableHead>
              <TableHead className="text-right">Cr/check</TableHead>
              <TableHead className="text-right">Credits/mo</TableHead>
              <TableHead className="text-right">Cost/mo</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={13} className="py-8 text-center text-muted-foreground">
                  No monitors yet. Add one to start.
                </TableCell>
              </TableRow>
            )}
            {rows.map(({ m, r }) => (
              <TableRow key={m.id}>
                <TableCell>
                  <Input value={m.name} onChange={(e) => update(m.id, { name: e.target.value })} />
                </TableCell>
                <TableCell>
                  <OptionSelect value={m.mode} options={MODES} onChange={(mode) => update(m.id, { mode })} />
                </TableCell>
                <TableCell>
                  <NumberField value={m.entities} min={1} max={MAX_ENTITIES}
                    onChange={(v) => update(m.id, { entities: clamp(Math.round(v), 1, MAX_ENTITIES) })} />
                </TableCell>
                <TableCell>
                  <OptionSelect value={m.frequency} options={FREQUENCIES} format={(f) => `${f} min`}
                    onChange={(frequency) => update(m.id, { frequency })} />
                </TableCell>
                <TableCell>
                  <NumberField value={m.hoursPerDay} min={1} max={24}
                    onChange={(v) => update(m.id, { hoursPerDay: clamp(v, 1, 24) })} />
                </TableCell>
                <TableCell>
                  <NumberField value={m.daysPerWeek} min={1} max={7}
                    onChange={(v) => update(m.id, { daysPerWeek: clamp(Math.round(v), 1, 7) })} />
                </TableCell>
                <TableCell>
                  <OptionSelect value={m.lookbackWeeks} options={LOOKBACKS} format={formatLookback}
                    onChange={(lookbackWeeks) => update(m.id, { lookbackWeeks })} />
                </TableCell>
                <TableCell className="text-right tabular-nums">{r.signals}</TableCell>
                <TableCell className="text-right tabular-nums">{fmtNumber(r.checks)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmtNumber(r.creditsPerCheck, 3)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmtNumber(r.creditsPerMonth, 1)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmtMoney(r.costPerMonth, 2)}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" aria-label={`Remove ${m.name}`} onClick={() => remove(m.id)}>
                    <Trash2 className="text-muted-foreground" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          {rows.length > 0 && (
            <TableFooter>
              <TableRow>
                <TableCell colSpan={7}>Total</TableCell>
                <TableCell className="text-right tabular-nums">{totalSignals}</TableCell>
                <TableCell colSpan={2} />
                <TableCell className="text-right tabular-nums">{fmtNumber(totalCredits, 1)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmtMoney(totalCost, 2)}</TableCell>
                <TableCell />
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </CardContent>
    </Card>
  )
}
