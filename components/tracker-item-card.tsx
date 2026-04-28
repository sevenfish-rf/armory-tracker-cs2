"use client"

import { Minus, Plus, Pencil } from "lucide-react"
import {
  CONDITIONS,
  CONDITION_LABELS,
  CONDITION_SHORT,
  RARITY_COLORS,
  entryKey,
  type Category,
  type Condition,
  type Item,
} from "@/lib/types"
import { formatIDR } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { ItemForm } from "@/components/item-form"

interface Props {
  item: Item
  armoryId: string
  category: Category
  entries: Record<string, number>
  onAdjust: (key: string, delta: number) => void
}

export function TrackerItemCard({ item, armoryId, category, entries, onAdjust }: Props) {
  const color = RARITY_COLORS[item.rarity]
  const isWeapon = category === "weapon"

  const totalQty = isWeapon
    ? CONDITIONS.reduce((sum, c) => sum + (entries[entryKey(item.id, c)] ?? 0), 0)
    : entries[item.id] ?? 0

  const totalValue = isWeapon
    ? CONDITIONS.reduce((sum, c) => {
        const q = entries[entryKey(item.id, c)] ?? 0
        const p = item.conditionPrices?.[c] ?? 0
        return sum + q * p
      }, 0)
    : totalQty * (item.price ?? 0)

  const active = totalQty > 0

  return (
    <div
      className="group relative flex flex-col overflow-hidden rounded-lg border transition-all"
      style={{
        borderColor: active ? color : "rgb(38 38 38)",
        boxShadow: active ? `0 0 0 1px ${color}, 0 6px 24px -12px ${color}` : undefined,
        background: `linear-gradient(135deg, ${color}1a, ${color}05 60%, transparent)`,
      }}
    >
      <div className="h-1 w-full" style={{ backgroundColor: color }} />

      <div className="flex flex-1 flex-col gap-3 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h4 className="truncate text-sm font-semibold leading-tight" title={item.name}>
              {item.name}
            </h4>
            {isWeapon ? (
              <p className="mt-1 font-mono text-[11px] tabular-nums text-muted-foreground">
                {totalQty > 0 ? (
                  <>
                    <span className="text-foreground">{totalQty}x</span> ·{" "}
                    {formatIDR(totalValue)}
                  </>
                ) : (
                  "Pick a condition below"
                )}
              </p>
            ) : (
              <p className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
                {formatIDR(item.price)}
              </p>
            )}
          </div>
          <ItemForm
            armoryId={armoryId}
            category={category}
            initial={item}
            trigger={
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 opacity-60 hover:opacity-100"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span className="sr-only">Edit item</span>
              </Button>
            }
          />
        </div>

        {isWeapon ? (
          <div className="mt-auto flex flex-col gap-1.5">
            {CONDITIONS.map((c) => {
              const key = entryKey(item.id, c)
              const qty = entries[key] ?? 0
              const price = item.conditionPrices?.[c] ?? 0
              const enabled = price > 0
              const rowActive = qty > 0
              return (
                <ConditionRow
                  key={c}
                  condition={c}
                  price={price}
                  qty={qty}
                  enabled={enabled}
                  active={rowActive}
                  color={color}
                  onInc={() => onAdjust(key, 1)}
                  onDec={() => onAdjust(key, -1)}
                />
              )
            })}
          </div>
        ) : (
          <div className="mt-auto flex items-center justify-between gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => onAdjust(item.id, -1)}
              disabled={totalQty <= 0}
              className="h-8 w-8 shrink-0"
              aria-label={`Decrease ${item.name}`}
            >
              <Minus className="h-3.5 w-3.5" />
            </Button>
            <div
              className="flex h-8 min-w-12 flex-1 items-center justify-center rounded-md border font-mono text-sm font-bold tabular-nums"
              style={{
                borderColor: active ? color : "rgb(38 38 38)",
                color: active ? color : "var(--color-muted-foreground)",
                backgroundColor: active ? `${color}15` : "transparent",
              }}
            >
              {totalQty}
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => onAdjust(item.id, 1)}
              className="h-8 w-8 shrink-0"
              aria-label={`Increase ${item.name}`}
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

function ConditionRow({
  condition,
  price,
  qty,
  enabled,
  active,
  color,
  onInc,
  onDec,
}: {
  condition: Condition
  price: number
  qty: number
  enabled: boolean
  active: boolean
  color: string
  onInc: () => void
  onDec: () => void
}) {
  return (
    <div
      className="flex items-center gap-1.5 rounded-md border px-1.5 py-1 transition-colors"
      style={{
        borderColor: active ? color : "rgb(38 38 38 / 0.6)",
        backgroundColor: active ? `${color}10` : "rgb(0 0 0 / 0.2)",
        opacity: enabled ? 1 : 0.45,
      }}
      title={`${CONDITION_LABELS[condition]} · ${enabled ? formatIDR(price) : "not set"}`}
    >
      <span
        className="inline-flex h-5 w-7 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold tabular-nums"
        style={{
          color: active ? color : "var(--color-muted-foreground)",
          backgroundColor: active ? `${color}25` : "rgb(255 255 255 / 0.04)",
        }}
      >
        {CONDITION_SHORT[condition]}
      </span>
      <span className="min-w-0 flex-1 truncate font-mono text-[10px] tabular-nums text-muted-foreground">
        {enabled ? formatIDR(price) : "—"}
      </span>
      <Button
        variant="ghost"
        size="icon"
        onClick={onDec}
        disabled={!enabled || qty <= 0}
        className="h-6 w-6 shrink-0"
        aria-label={`Decrease ${CONDITION_LABELS[condition]}`}
      >
        <Minus className="h-3 w-3" />
      </Button>
      <span
        className="inline-flex h-6 min-w-6 items-center justify-center rounded font-mono text-xs font-bold tabular-nums"
        style={{ color: active ? color : "var(--color-muted-foreground)" }}
      >
        {qty}
      </span>
      <Button
        variant="ghost"
        size="icon"
        onClick={onInc}
        disabled={!enabled}
        className="h-6 w-6 shrink-0"
        aria-label={`Increase ${CONDITION_LABELS[condition]}`}
      >
        <Plus className="h-3 w-3" />
      </Button>
    </div>
  )
}
