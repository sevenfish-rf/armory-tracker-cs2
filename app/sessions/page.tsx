"use client"

import Link from "next/link"
import { Plus, Calendar, Trash2, ChevronRight, ListChecks } from "lucide-react"
import { useStore } from "@/lib/store"
import { calcSession } from "@/lib/calc"
import { formatIDR } from "@/lib/format"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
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
import { SessionForm } from "@/components/session-form"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export default function SessionsPage() {
  const { state, deleteSession, hydrated } = useStore()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Sessions</h1>
          <p className="text-sm text-muted-foreground">
            Track your gacha pulls and review profit & loss per run.
          </p>
        </div>
        <SessionForm
          trigger={
            <Button className="gap-2" disabled={state.armories.length === 0}>
              <Plus className="h-4 w-4" />
              New Session
            </Button>
          }
        />
      </div>

      {!hydrated ? null : state.sessions.length === 0 ? (
        <Empty className="rounded-lg border border-dashed border-border/60 bg-card/40">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ListChecks className="h-6 w-6" />
            </EmptyMedia>
            <EmptyTitle>No sessions yet</EmptyTitle>
            <EmptyDescription>
              {state.armories.length === 0
                ? "Build a dataset first, then start tracking sessions here."
                : "Create your first session to start tracking drops and PnL."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {state.armories.length === 0 ? (
              <Button asChild>
                <Link href="/dataset">Go to Dataset</Link>
              </Button>
            ) : (
              <SessionForm
                trigger={
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create session
                  </Button>
                }
              />
            )}
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {state.sessions.map((sess) => {
            const result = calcSession(sess, state.armories, state.settings)
            const profitable = result.profit >= 0
            return (
              <div
                key={sess.id}
                className="group relative overflow-hidden rounded-lg border border-border/60 bg-card/40 transition-colors hover:border-border"
              >
                <Link href={`/sessions/${sess.id}`} className="block p-4">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold">{sess.name}</h3>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {sess.date}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </div>
                  {sess.notes && (
                    <p className="mb-3 line-clamp-2 text-xs text-muted-foreground">{sess.notes}</p>
                  )}
                  <div className="grid grid-cols-3 gap-2 border-t border-border/60 pt-3 text-xs">
                    <Stat label="Stars" value={result.totalStars.toLocaleString("id-ID")} />
                    <Stat label="Cost" value={formatIDR(result.totalCost)} tone="cost" />
                    <Stat
                      label="P/L"
                      value={formatIDR(result.profit)}
                      tone={profitable ? "profit" : "loss"}
                    />
                  </div>
                </Link>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-2 h-7 w-7 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span className="sr-only">Delete session</span>
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete &quot;{sess.name}&quot;?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete this session and all of its tracked drops.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => {
                          deleteSession(sess.id)
                          toast.success("Session deleted")
                        }}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Stat({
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
          "truncate font-mono text-sm font-medium tabular-nums",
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
