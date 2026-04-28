"use client"

import { use, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Calculator,
  Calendar,
  ChevronDown,
  Pencil,
  RotateCcw,
  StickyNote,
  Trash2,
} from "lucide-react"
import { useStore } from "@/lib/store"
import { calcSession } from "@/lib/calc"
import { CATEGORY_LABELS, STAR_COST, type Armory } from "@/lib/types"
import { formatIDR } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { NumberInput } from "@/components/number-input"
import { Label } from "@/components/ui/label"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { TrackerItemCard } from "@/components/tracker-item-card"
import { ResultsPanel } from "@/components/results-panel"
import { SessionForm } from "@/components/session-form"
import { ItemForm } from "@/components/item-form"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export default function SessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const {
    state,
    hydrated,
    incEntry,
    setEntry,
    setCaseResale,
    deleteSession,
    updateSession,
  } = useStore()
  const [showResults, setShowResults] = useState(false)

  const session = state.sessions.find((s) => s.id === id)

  const armories = useMemo(() => {
    if (!session) return [] as Armory[]
    return state.armories.filter((a) => session.armoryIds.includes(a.id))
  }, [session, state.armories])

  if (!hydrated) return null

  if (!session) {
    return (
      <div className="rounded-lg border border-border/60 bg-card/40 p-8 text-center">
        <p className="text-muted-foreground">This session no longer exists.</p>
        <Button asChild className="mt-4">
          <Link href="/sessions">Back to sessions</Link>
        </Button>
      </div>
    )
  }

  const result = calcSession(session, state.armories, state.settings)

  function resetEntries() {
    if (!session) return
    updateSession(session.id, { entries: {}, caseResale: {} })
    toast.success("Drops reset")
  }

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2 gap-1.5 text-muted-foreground">
          <Link href="/sessions">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sessions
          </Link>
        </Button>
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold tracking-tight md:text-3xl">{session.name}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {session.date}
              </span>
              <span>{armories.length} armories</span>
              <span>{result.itemCount} drops tracked</span>
            </div>
            {session.notes && (
              <p className="mt-2 inline-flex items-start gap-1.5 rounded-md bg-secondary/40 px-2 py-1 text-xs text-muted-foreground">
                <StickyNote className="mt-0.5 h-3 w-3 shrink-0" />
                <span>{session.notes}</span>
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SessionForm
              initial={session}
              trigger={
                <Button variant="outline" size="sm" className="gap-2">
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
              }
            />
            <Button variant="outline" size="sm" className="gap-2" onClick={resetEntries}>
              <RotateCcw className="h-3.5 w-3.5" />
              Reset drops
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete &quot;{session.name}&quot;?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete this session.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      deleteSession(session.id)
                      toast.success("Session deleted")
                      router.push("/sessions")
                    }}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>

      {/* Sticky calculate bar */}
      <div className="sticky top-[68px] z-30 flex flex-col gap-3 rounded-lg border border-border/60 bg-card/80 p-3 backdrop-blur md:flex-row md:items-center md:justify-between md:p-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
          <MiniStat label="Stars" value={result.totalStars.toLocaleString("id-ID")} />
          <MiniStat label="Cost" value={formatIDR(result.totalCost)} tone="cost" />
          <MiniStat label="Value" value={formatIDR(result.totalValue)} />
          <MiniStat
            label="P/L"
            value={formatIDR(result.profit)}
            tone={result.profit >= 0 ? "profit" : "loss"}
          />
        </div>
        <Button onClick={() => setShowResults((v) => !v)} className="gap-2">
          <Calculator className="h-4 w-4" />
          {showResults ? "Hide details" : "Calculate"}
        </Button>
      </div>

      {showResults && <ResultsPanel result={result} />}

      {/* Tracker */}
      {armories.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border/60 bg-card/40 p-8 text-center text-sm text-muted-foreground">
          This session has no armories selected. Edit the session to pick at least one.
        </div>
      ) : (
        <div className="space-y-6">
          {armories.map((armory) => {
            const isCase = armory.category === "case"
            const caseQty = session.entries[armory.id] ?? 0
            const caseResale = session.caseResale?.[armory.id] ?? 0
            const itemCount = isCase
              ? caseQty
              : armory.items.reduce((sum, it) => sum + (session.entries[it.id] ?? 0), 0)
            return (
              <Collapsible key={armory.id} defaultOpen>
                <section className="overflow-hidden rounded-lg border border-border/60 bg-card/30">
                  <CollapsibleTrigger asChild>
                    <button className="flex w-full items-center justify-between gap-3 border-b border-border/60 bg-card/40 px-4 py-3 text-left transition-colors hover:bg-card/60 [&[data-state=open]>svg]:rotate-180">
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-semibold">{armory.name}</h2>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground">
                          {CATEGORY_LABELS[armory.category]} · {STAR_COST[armory.category]}★ ·{" "}
                          {itemCount} drops
                        </p>
                      </div>
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform" />
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="p-4">
                      {isCase ? (
                        <CaseTracker
                          armory={armory}
                          qty={caseQty}
                          resale={caseResale}
                          onInc={() => incEntry(session.id, armory.id, 1)}
                          onDec={() => incEntry(session.id, armory.id, -1)}
                          onSetQty={(q) => setEntry(session.id, armory.id, q)}
                          onSetResale={(v) => setCaseResale(session.id, armory.id, v)}
                        />
                      ) : armory.items.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 rounded-md border border-dashed border-border/60 p-8 text-center">
                          <p className="text-sm text-muted-foreground">
                            No items defined for this armory.
                          </p>
                          <ItemForm
                            armoryId={armory.id}
                            category={armory.category}
                            trigger={<Button size="sm">Add an item</Button>}
                          />
                        </div>
                      ) : (
                        <div
                          className={
                            armory.category === "weapon"
                              ? "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                              : "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5"
                          }
                        >
                          {armory.items.map((item) => (
                            <TrackerItemCard
                              key={item.id}
                              item={item}
                              armoryId={armory.id}
                              category={armory.category}
                              entries={session.entries}
                              onAdjust={(key, delta) => incEntry(session.id, key, delta)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </CollapsibleContent>
                </section>
              </Collapsible>
            )
          })}
        </div>
      )}
    </div>
  )
}

function MiniStat({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone?: "profit" | "loss" | "cost"
}) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
      <span
        className={cn(
          "font-mono text-sm font-bold tabular-nums md:text-base",
          tone === "profit" && "text-emerald-400",
          tone === "loss" && "text-[#EB4B4B]",
          tone === "cost" && "text-[#EB4B4B]",
        )}
      >
        {value}
      </span>
    </div>
  )
}

function CaseTracker({
  armory,
  qty,
  resale,
  onInc,
  onDec,
  onSetQty,
  onSetResale,
}: {
  armory: Armory
  qty: number
  resale: number
  onInc: () => void
  onDec: () => void
  onSetQty: (q: number) => void
  onSetResale: (v: number) => void
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-lg border border-border/60 bg-background/40 p-4">
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">
          Cases opened
        </Label>
        <div className="mt-2 flex items-center gap-2">
          <Button variant="outline" size="icon" className="h-9 w-9" onClick={onDec} disabled={qty <= 0}>
            <span className="text-lg">−</span>
            <span className="sr-only">Decrease</span>
          </Button>
          <NumberInput
            value={qty}
            onValueChange={(n) => onSetQty(n)}
            className="h-9 text-center text-base font-semibold"
          />
          <Button variant="outline" size="icon" className="h-9 w-9" onClick={onInc}>
            <span className="text-lg">+</span>
            <span className="sr-only">Increase</span>
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Each case consumes <span className="font-mono text-foreground">2 stars</span>.
        </p>
      </div>
      <div className="rounded-lg border border-border/60 bg-background/40 p-4">
        <Label
          htmlFor={`case-resale-${armory.id}`}
          className="text-xs uppercase tracking-wider text-muted-foreground"
        >
          Manual resale value (optional)
        </Label>
        <div className="relative mt-2">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
            Rp
          </span>
          <NumberInput
            id={`case-resale-${armory.id}`}
            value={resale}
            onValueChange={(n) => onSetResale(n)}
            className="h-9 pl-9"
            placeholder="0"
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Use this if you sold unopened cases. Leave at 0 if you only burned stars.
        </p>
      </div>
    </div>
  )
}
