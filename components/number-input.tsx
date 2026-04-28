"use client"

import { forwardRef, useEffect, useRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface NumberInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  value: number
  onValueChange: (value: number) => void
  /** Maximum allowed value. */
  max?: number
}

function formatGroups(digits: string) {
  if (!digits) return ""
  // Strip leading zeros but keep a single zero
  const trimmed = digits.replace(/^0+(?=\d)/, "")
  return trimmed.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
}

/**
 * Numeric input with real-time thousand-separator formatting using "." as the
 * group separator. Uses `type="text"` + `inputMode="numeric"` to avoid the
 * native browser warning "please enter a valid value..." that fires for
 * step/min mismatches on `<input type="number">`.
 */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  { value, onValueChange, max, className, onBlur, ...rest },
  ref,
) {
  const [display, setDisplay] = useState<string>(value > 0 ? formatGroups(String(Math.floor(value))) : "")
  const focused = useRef(false)

  // Sync external value -> display when not focused (so external resets show up)
  useEffect(() => {
    if (focused.current) return
    const external = value > 0 ? formatGroups(String(Math.floor(value))) : ""
    setDisplay(external)
  }, [value])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value
    // Keep only digits
    let digits = raw.replace(/\D+/g, "")
    if (digits === "") {
      setDisplay("")
      onValueChange(0)
      return
    }
    let n = Number(digits)
    if (typeof max === "number" && n > max) {
      n = max
      digits = String(max)
    }
    setDisplay(formatGroups(digits))
    onValueChange(n)
  }

  return (
    <Input
      {...rest}
      ref={ref}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={display}
      onFocus={(e) => {
        focused.current = true
        rest.onFocus?.(e)
      }}
      onBlur={(e) => {
        focused.current = false
        // Re-normalize from canonical numeric value
        setDisplay(value > 0 ? formatGroups(String(Math.floor(value))) : "")
        onBlur?.(e)
      }}
      onChange={handleChange}
      className={cn("font-mono tabular-nums", className)}
    />
  )
})
