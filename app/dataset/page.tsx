"use client"

import { useState } from "react"
import { Plus, Pencil, Trash2, Package, MoreVertical, Layers } from "lucide-react"
import { useStore } from "@/lib/store"
import { CATEGORY_LABELS, CONDITIONS, CONDITION_SHORT, STAR_COST, type Armory } from "@/lib/types"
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ArmoryForm } from "@/components/armory-form"
import { ItemForm } from "@/components/item-form"
import { RarityBadge } from "@/components/rarity-badge"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export default function DatasetPage() {
  const { state, deleteArmory, deleteItem, hydrated } = useStore()
  const [activeId, setActiveId] = useState<string | null>(null)

  const armories = state.armories
  const active = armories.find((a) => a.id === activeId) ?? armories[0] ?? null

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Dataset</h1>
          <p className="text-sm text-muted-foreground">
            Manage your armories and the items that can drop from them.
          </p>
        </div>
        <ArmoryForm
          trigger={
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Armory
            </Button>
          }
        />
      </div>

      {!hydrated ? null : armories.length === 0 ? (
        <Empty className="rounded-lg border border-dashed border-border/60 bg-card/40">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Layers className="h-6 w-6" />
            </EmptyMedia>
            <EmptyTitle>No armories yet</EmptyTitle>
            <EmptyDescription>
              Create your first armory to start cataloging items and their drop prices.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <ArmoryForm
              trigger={
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create armory
                </Button>
              }
            />
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-6 md:grid-cols-[280px_1fr]">
          <ArmoryList
            armories={armories}
            activeId={active?.id ?? null}
            onSelect={(id) => setActiveId(id)}
            onDelete={(id) => {
              deleteArmory(id)
              toast.success("Armory deleted")
              if (active?.id === id) setActiveId(null)
            }}
          />
          {active ? (
            <ArmoryDetail
              armory={active}
              onDeleteItem={(itemId) => {
                deleteItem(active.id, itemId)
                toast.success("Item deleted")
              }}
            />
          ) : null}
        </div>
      )}
    </div>
  )
}

function ArmoryList({
  armories,
  activeId,
  onSelect,
  onDelete,
}: {
  armories: Armory[]
  activeId: string | null
  onSelect: (id: string) => void
  onDelete: (id: string) => void
}) {
  return (
    <aside className="flex flex-col gap-2 rounded-lg border border-border/60 bg-card/40 p-2">
      {armories.map((a) => {
        const active = a.id === activeId
        return (
          <div
            key={a.id}
            className={cn(
              "group flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
            )}
          >
            <button
              onClick={() => onSelect(a.id)}
              className="flex min-w-0 flex-1 flex-col items-start text-left"
            >
              <span className="truncate font-medium text-foreground">{a.name}</span>
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                {CATEGORY_LABELS[a.category]} · {STAR_COST[a.category]}★ · {a.items.length} items
              </span>
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <ArmoryForm
                  initial={a}
                  trigger={
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                  }
                />
                <DropdownMenuSeparator />
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem
                      onSelect={(e) => e.preventDefault()}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete &quot;{a.name}&quot;?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will remove the armory from all sessions. Item drops already recorded
                        will be discarded.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => onDelete(a.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      })}
    </aside>
  )
}

function ArmoryDetail({
  armory,
  onDeleteItem,
}: {
  armory: Armory
  onDeleteItem: (itemId: string) => void
}) {
  const isCase = armory.category === "case"
  return (
    <section className="rounded-lg border border-border/60 bg-card/40">
      <header className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold">{armory.name}</h2>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            {CATEGORY_LABELS[armory.category]} · {STAR_COST[armory.category]} stars per drop
          </p>
        </div>
        {!isCase && (
          <ItemForm
            armoryId={armory.id}
            category={armory.category}
            trigger={
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Add item
              </Button>
            }
          />
        )}
      </header>

      {isCase ? (
        <div className="p-6">
          <div className="rounded-md border border-border/60 bg-background/40 p-4 text-sm text-muted-foreground">
            Cases are tracked as <span className="text-foreground font-medium">cost only</span>. They
            consume stars but have no item-level breakdown. You can record a manual resale value per
            session if you sell unopened cases.
          </div>
        </div>
      ) : armory.items.length === 0 ? (
        <Empty className="border-0">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Package className="h-6 w-6" />
            </EmptyMedia>
            <EmptyTitle>No items yet</EmptyTitle>
            <EmptyDescription>Add items that can drop from this armory.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <ItemForm
              armoryId={armory.id}
              category={armory.category}
              trigger={
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add item
                </Button>
              }
            />
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="divide-y divide-border/60">
          {armory.items.map((item) => {
            const isWeapon = armory.category === "weapon"
            return (
              <li
                key={item.id}
                className="flex flex-col gap-3 px-4 py-3 hover:bg-secondary/30 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <RarityBadge rarity={item.rarity} />
                  <span className="truncate font-medium">{item.name}</span>
                </div>
                <div className="flex items-center justify-between gap-2 md:justify-end">
                  {isWeapon ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {CONDITIONS.map((c) => {
                        const p = item.conditionPrices?.[c] ?? 0
                        const has = p > 0
                        return (
                          <div
                            key={c}
                            className={cn(
                              "flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px]",
                              has
                                ? "border-border/60 bg-secondary/40"
                                : "border-dashed border-border/40 opacity-50",
                            )}
                            title={p > 0 ? formatIDR(p) : "Not set"}
                          >
                            <span className="font-mono font-bold tabular-nums text-muted-foreground">
                              {CONDITION_SHORT[c]}
                            </span>
                            <span className="font-mono tabular-nums text-foreground">
                              {has ? formatIDR(p) : "—"}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <span className="font-mono text-sm tabular-nums text-muted-foreground">
                      {formatIDR(item.price)}
                    </span>
                  )}
                  <ItemForm
                    armoryId={armory.id}
                    category={armory.category}
                    initial={item}
                    trigger={
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Pencil className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                      </Button>
                    }
                  />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete &quot;{item.name}&quot;?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will remove the item from this armory and zero out its drops in any
                          existing sessions.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => onDeleteItem(item.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
