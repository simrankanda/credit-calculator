import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AssumptionsForm } from "@/components/AssumptionsForm"
import { MonitorTable } from "@/components/MonitorTable"
import { ScenariosTable } from "@/components/ScenariosTable"
import { SummaryCards } from "@/components/SummaryCards"
import {
  type Assumptions, type Monitor, DEFAULT_ASSUMPTIONS, EXAMPLE_MONITORS,
  billablePerYear, calculate, fmtMoney, fmtNumber, fmtPercent, includedCreditsPerMonth, newMonitor,
} from "@/lib/pricing"

export default function App() {
  const [assumptions, setAssumptions] = useState<Assumptions>(DEFAULT_ASSUMPTIONS)
  const [monitors, setMonitors] = useState<Monitor[]>(EXAMPLE_MONITORS)

  const results = monitors.map((m) => calculate(m, assumptions))
  const creditsPerMonth = results.reduce((s, r) => s + r.creditsPerMonth, 0)
  const signals = results.reduce((s, r) => s + r.signals, 0)
  const included = includedCreditsPerMonth(assumptions)

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 p-6 md:p-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Anomaly Detection credit calculator</h1>
        <p className="text-sm text-muted-foreground">
          Credits used and cost for any monitor setup, at {fmtMoney(assumptions.creditValue, 2)} per credit.
        </p>
      </header>

      <Tabs defaultValue="calculator">
        <TabsList>
          <TabsTrigger value="calculator">Calculator</TabsTrigger>
          <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
          <TabsTrigger value="assumptions">Assumptions</TabsTrigger>
        </TabsList>

        <TabsContent value="calculator" className="space-y-6">
          <SummaryCards
            stats={[
              { label: "Total signals", value: fmtNumber(signals), hint: `${monitors.length} monitors` },
              { label: "Credits per month", value: fmtNumber(creditsPerMonth, 1), hint: `${fmtNumber(creditsPerMonth * 12)} per year` },
              { label: "Cost per year", value: fmtMoney(creditsPerMonth * assumptions.creditValue * 12), hint: `${fmtMoney(creditsPerMonth * assumptions.creditValue, 2)} per month` },
              { label: "Baseline used", value: included > 0 ? fmtPercent(creditsPerMonth / included) : "–", hint: `${fmtNumber(included, 1)} credits included per month` },
              { label: "Billable per year", value: fmtMoney(billablePerYear(creditsPerMonth, assumptions)), hint: "After the included baseline" },
            ]}
          />
          <MonitorTable
            monitors={monitors}
            assumptions={assumptions}
            onChange={setMonitors}
            onAdd={() => setMonitors([...monitors, newMonitor()])}
            onReset={() => setMonitors(EXAMPLE_MONITORS)}
          />
        </TabsContent>

        <TabsContent value="scenarios">
          <ScenariosTable assumptions={assumptions} />
        </TabsContent>

        <TabsContent value="assumptions">
          <AssumptionsForm value={assumptions} onChange={setAssumptions} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
