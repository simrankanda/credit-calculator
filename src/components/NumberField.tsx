import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface Props {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  className?: string
  id?: string
  disabled?: boolean
}

// A number input that always hands back a number.
export function NumberField({ value, onChange, min, max, step = 1, className, id, disabled }: Props) {
  return (
    <Input
      id={id}
      type="number"
      inputMode="decimal"
      value={Number.isFinite(value) ? value : ""}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onChange={(e) => onChange(e.target.valueAsNumber)}
      className={cn("tabular-nums", className)}
    />
  )
}
