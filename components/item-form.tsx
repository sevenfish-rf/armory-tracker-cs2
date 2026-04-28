"use client"

import { useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { NumberInput } from "@/components/number-input"
import {
  CONDITIONS,
  CONDITION_LABELS,
  CONDITION_SHORT,
  RARITY_COLORS,
  RARITY_LABELS,
  emptyConditionPrices,
  type Category,
  type Condition,
  type Item,
  type Rarity,
} from "@/lib/types"
import { useStore } from "@/lib/store"
import { toast } from "sonner"

interface Props {
  trigger: ReactNode
  armoryId: string
  category: Category
  initial?: Item
}

export function ItemForm({ trigger, armoryId, category, initial }: Props) {
  const { addItem, updateItem } = useStore()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(initial?.name ?? "")
  const [rarity, setRarity] = useState<Rarity>(initial?.rarity ?? "milspec")
  const [price, setPrice] = useState<number>(initial?.price ?? 0)
  const [conditionPrices, setConditionPrices] = useState<Record<Condition, number>>(() => {
    const base = initial?.conditionPrices ?? emptyConditionPrices()
    return {
      fn: base.fn ?? 0,
      mw: base.mw ?? 0,
      ft: base.ft ?? 0,
      ww: base.ww ?? 0,
      bs: base.bs ?? 0,
    }
  })

  const isEdit = !!initial
  const isWeapon = category === "weapon"

  function reset() {
    setName(initial?.name ?? "")
    setRarity(initial?.rarity ?? "milspec")
    setPrice(initial?.price ?? 0)
    const base = initial?.conditionPrices ?? emptyConditionPrices()
    setConditionPrices({
      fn: base.fn ?? 0,
      mw: base.mw ?? 0,
      ft: base.ft ?? 0,
      ww: base.ww ?? 0,
      bs: base.bs ?? 0,
    })
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      toast.error("Item name is required")
      return
    }

    if (isWeapon) {
      const parsed: Record<Condition, number> = { ...conditionPrices }
      // Use FT (most common) as the legacy price fallback
      const fallback = parsed.ft || parsed.mw || parsed.fn || parsed.ww || parsed.bs || 0
      if (isEdit && initial) {
        updateItem(armoryId, initial.id, {
          name: trimmed,
          rarity,
          price: fallback,
          conditionPrices: parsed,
        })
        toast.success("Item updated")
      } else {
        addItem(armoryId, {
          name: trimmed,
          rarity,
          price: fallback,
          conditionPrices: parsed,
        })
        toast.success("Item added")
      }
    } else {
      if (isEdit && initial) {
        updateItem(armoryId, initial.id, { name: trimmed, rarity, price })
        toast.success("Item updated")
      } else {
        addItem(armoryId, { name: trimmed, rarity, price })
        toast.success("Item added")
      }
    }

    setOpen(false)
    if (!isEdit) reset()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) reset()
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-lg">
        <form onSubmit={onSubmit} autoComplete="off">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit Item" : "New Item"}</DialogTitle>
            <DialogDescription>
              {isWeapon
                ? "Weapons have a different market price for each wear condition."
                : "Define the item that can drop from this armory."}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="py-4">
            <Field>
              <FieldLabel htmlFor="item-name">Item Name</FieldLabel>
              <Input
                id="item-name"
                name="item-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isWeapon ? "e.g. AK-47 | Head Shot" : "e.g. Sticker | Headshot"}
                autoFocus
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="item-rarity">Rarity</FieldLabel>
              <Select value={rarity} onValueChange={(v) => setRarity(v as Rarity)}>
                <SelectTrigger id="item-rarity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(RARITY_LABELS) as Rarity[]).map((r) => (
                    <SelectItem key={r} value={r}>
                      <span className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: RARITY_COLORS[r] }}
                        />
                        {RARITY_LABELS[r]}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            {isWeapon ? (
              <div className="space-y-2">
                <FieldLabel className="text-xs uppercase tracking-wider text-muted-foreground">
                  Price per Condition (IDR)
                </FieldLabel>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {CONDITIONS.map((c) => (
                    <div key={c} className="flex items-center gap-2">
                      <span
                        className="inline-flex h-9 w-12 shrink-0 items-center justify-center rounded-md border border-border/60 bg-secondary/40 font-mono text-xs font-bold tabular-nums text-foreground"
                        title={CONDITION_LABELS[c]}
                      >
                        {CONDITION_SHORT[c]}
                      </span>
                      <div className="relative flex-1">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                          Rp
                        </span>
                        <NumberInput
                          value={conditionPrices[c]}
                          onValueChange={(n) =>
                            setConditionPrices((prev) => ({ ...prev, [c]: n }))
                          }
                          placeholder="0"
                          className="h-9 pl-9"
                          aria-label={`${CONDITION_LABELS[c]} price`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Leave a condition at 0 if it&apos;s not in your dataset (e.g. some skins skip BS).
                </p>
              </div>
            ) : (
              <Field>
                <FieldLabel htmlFor="item-price">Price (IDR)</FieldLabel>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    Rp
                  </span>
                  <NumberInput
                    id="item-price"
                    value={price}
                    onValueChange={(n) => setPrice(n)}
                    placeholder="0"
                    className="pl-9"
                  />
                </div>
              </Field>
            )}
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{isEdit ? "Save changes" : "Add item"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
