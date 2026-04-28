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
import { CATEGORY_LABELS, type Armory, type Category } from "@/lib/types"
import { useStore } from "@/lib/store"
import { toast } from "sonner"

interface Props {
  trigger: ReactNode
  initial?: Armory
}

export function ArmoryForm({ trigger, initial }: Props) {
  const { addArmory, updateArmory } = useStore()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(initial?.name ?? "")
  const [category, setCategory] = useState<Category>(initial?.category ?? "weapon")

  const isEdit = !!initial

  function reset() {
    setName(initial?.name ?? "")
    setCategory(initial?.category ?? "weapon")
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      toast.error("Armory name is required")
      return
    }
    if (isEdit && initial) {
      updateArmory(initial.id, { name: trimmed, category })
      toast.success("Armory updated")
    } else {
      addArmory({ name: trimmed, category })
      toast.success("Armory created")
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
      <DialogContent>
        <form onSubmit={onSubmit} autoComplete="off">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit Armory" : "New Armory"}</DialogTitle>
            <DialogDescription>
              Group items by their armory pass and category. Cases only contribute star cost.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="py-4">
            <Field>
              <FieldLabel htmlFor="armory-name">Armory Name</FieldLabel>
              <Input
                id="armory-name"
                name="armory-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Fever Case Pass"
                autoFocus
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="armory-category">Category</FieldLabel>
              <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                <SelectTrigger id="armory-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                    <SelectItem key={c} value={c}>
                      {CATEGORY_LABELS[c]} ({starCostLabel(c)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{isEdit ? "Save changes" : "Create armory"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function starCostLabel(c: Category) {
  switch (c) {
    case "sticker":
      return "1 star"
    case "case":
      return "2 stars"
    case "charm":
    case "weapon":
      return "4 stars"
  }
}
