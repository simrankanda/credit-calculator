import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  type Assumptions, SCENARIOS, billablePerYear, calculate, fmtMoney, fmtNumber, fmtPercent, includedCreditsPerMonth,
} from "@/lib/pricing"

export function ScenariosTable({ assumptions }: { assumptions: Assumptions }) {
  const included = includedCreditsPerMonth(assumptions)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Example scenarios</CardTitle>
        <CardDescription>
          Each row is a set of identical monitors. These update when you change the assumptions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Scenario</TableHead>
              <TableHead className="text-right">Monitors</TableHead>
              <TableHead>Mode</TableHead>
              <TableHead className="text-right">Entities</TableHead>
              <TableHead className="text-right">Every</TableHead>
              <TableHead className="text-right">Hours</TableHead>
              <TableHead className="text-right">Lookback</TableHead>
              <TableHead className="text-right">Signals</TableHead>
              <TableHead className="text-right">Credits/mo</TableHead>
              <TableHead className="text-right">Cost/yr</TableHead>
              <TableHead className="text-right">% baseline</TableHead>
              <TableHead className="text-right">Billable/yr</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SCENARIOS.map((s) => {
              const r = calculate(s, assumptions, s.count)
              return (
                <TableRow key={s.name}>
                  <TableCell className="max-w-64 font-medium whitespace-normal">{s.name}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.count}</TableCell>
                  <TableCell>{s.mode}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.entities}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.frequency} min</TableCell>
                  <TableCell className="text-right tabular-nums">{s.hoursPerDay}h × {s.daysPerWeek}d</TableCell>
                  <TableCell className="text-right tabular-nums">{s.lookbackWeeks} wk</TableCell>
                  <TableCell className="text-right tabular-nums">{r.signals}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmtNumber(r.creditsPerMonth, 1)}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmtMoney(r.costPerMonth * 12)}</TableCell>
                  <TableCell className="text-right tabular-nums">{included > 0 ? fmtPercent(r.creditsPerMonth / included) : "–"}</TableCell>
                  <TableCell className="text-right tabular-nums">{fmtMoney(billablePerYear(r.creditsPerMonth, assumptions))}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
        <p className="mt-4 text-xs text-muted-foreground">
          Baseline rows assume each monitor has its own 3 signals (still open). A year is 12 × a {assumptions.daysPerMonth}-day month.
        </p>
      </CardContent>
    </Card>
  )
}
