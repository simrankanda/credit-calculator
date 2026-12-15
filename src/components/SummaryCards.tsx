import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export interface Stat {
  label: string
  value: string
  hint?: string
}

export function SummaryCards({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {stats.map((s) => (
        <Card key={s.label} className="gap-2 py-4">
          <CardHeader className="px-4">
            <CardDescription>{s.label}</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{s.value}</CardTitle>
          </CardHeader>
          {s.hint && <CardContent className="px-4 text-xs text-muted-foreground">{s.hint}</CardContent>}
        </Card>
      ))}
    </div>
  )
}
