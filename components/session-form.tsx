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
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { useStore } from "@/lib/store"
import { CATEGORY_LABELS, STAR_COST, type Session } from "@/lib/types"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

interface Props {
  trigger: ReactNode
  initial?: Session
}

export function SessionForm({ trigger, initial }: Props) {
  const { state, addSession, updateSession } = useStore()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(initial?.name ?? "")
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState(initial?.notes ?? "")
  const [armoryIds, setArmoryIds] = useState<string[]>(initial?.armoryIds ?? [])

  const isEdit = !!initial

  function reset() {
    setName(initial?.name ?? "")
    setDate(initial?.date ?? new Date().toISOString().slice(0, 10))
    setNotes(initial?.notes ?? "")
    setArmoryIds(initial?.armoryIds ?? [])
  }

  function toggle(id: string) {
    setArmoryIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      toast.error("Session name is required")
      return
    }
    if (armoryIds.length === 0) {
      toast.error("Pick at least one armory")
      return
    }
    if (isEdit && initial) {
      updateSession(initial.id, { name: trimmed, date, notes, armoryIds })
      toast.success("Session updated")
      setOpen(false)
    } else {
      const created = addSession({ name: trimmed, date, notes, armoryIds })
      toast.success("Session created")
      setOpen(false)
      router.push(`/sessions/${created.id}`)
    }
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
            <DialogTitle>{isEdit ? "Edit Session" : "New Session"}</DialogTitle>
            <DialogDescription>
              Pick the armories you opened during this run. You will track drops on the next screen.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="py-4">
            <Field>
              <FieldLabel htmlFor="session-name">Session Name</FieldLabel>
              <Input
                id="session-name"
                name="session-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Friday Pull #3"
                autoFocus
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="session-date">Date</FieldLabel>
                <Input
                  id="session-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="session-notes">Notes</FieldLabel>
              <Textarea
                id="session-notes"
                name="session-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes about this run..."
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
              />
            </Field>
            <Field>
              <FieldLabel>Armories</FieldLabel>
              {state.armories.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  You have no armories yet. Create one in the Dataset tab first.
                </p>
              ) : (
                <div className="max-h-48 overflow-y-auto rounded-md border border-border/60 bg-background/40">
                  {state.armories.map((a) => {
                    const checked = armoryIds.includes(a.id)
                    return (
                      <label
                        key={a.id}
                        htmlFor={`armory-${a.id}`}
                        className="flex cursor-pointer items-center gap-3 border-b border-border/60 px-3 py-2 last:border-b-0 hover:bg-secondary/40"
                      >
                        <Checkbox
                          id={`armory-${a.id}`}
                          checked={checked}
                          onCheckedChange={() => toggle(a.id)}
                        />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-sm font-medium">{a.name}</span>
                          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                            {CATEGORY_LABELS[a.category]} · {STAR_COST[a.category]}★ ·{" "}
                            {a.items.length} items
                          </span>
                        </div>
                      </label>
                    )
                  })}
                </div>
              )}
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{isEdit ? "Save changes" : "Create & start tracking"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
