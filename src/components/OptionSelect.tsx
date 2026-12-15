import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Props<T extends string | number> {
  value: T
  options: readonly T[]
  onChange: (value: T) => void
  format?: (value: T) => string
  className?: string
}

// A shadcn Select for a short, fixed list of values.
export function OptionSelect<T extends string | number>({ value, options, onChange, format = String, className }: Props<T>) {
  return (
    <Select value={String(value)} onValueChange={(v) => onChange(options.find((o) => String(o) === v) as T)}>
      <SelectTrigger className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={String(o)} value={String(o)}>
            {format(o)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
