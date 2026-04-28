"use client"

import { TrendingUp, TrendingDown, Star, Coins, Wallet, Percent, Target } from "lucide-react"
import { Bar, BarChart, Cell, Pie, PieChart, XAxis, YAxis } from "recharts"
import {
  CATEGORY_LABELS,
  RARITY_COLORS,
  RARITY_LABELS,
  type Rarity,
} from "@/lib/types"
import type { SessionResult } from "@/lib/calc"
import { formatIDR, formatNumber } from "@/lib/format"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { cn } from "@/lib/utils"

interface Props {
  result: SessionResult
}

const CATEGORY_COLOR: Record<string, string> = {
  weapon: "#EB4B4B",
  charm: "#D32CE6",
  sticker: "#4B69FF",
  case: "#5E98D9",
}

export function ResultsPanel({ result }: Props) {
  const profitable = result.profit >= 0
  const breakEvenGap = result.totalCost - result.totalValue

  const rarityData = (Object.keys(result.byRarity) as Rarity[]).map((r) => ({
    name: RARITY_LABELS[r],
    value: result.byRarity[r].value,
    count: result.byRarity[r].count,
    fill: RARITY_COLORS[r],
  }))

  const categoryData = Object.keys(result.byCategory).map((c) => ({
    name: CATEGORY_LABELS[c as keyof typeof CATEGORY_LABELS] ?? c,
    value: result.byCategory[c].value,
    cost: result.byCategory[c].cost,
    fill: CATEGORY_COLOR[c] ?? "#888",
  }))

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <SummaryCard
          icon={Star}
          label="Stars Used"
          value={formatNumber(result.totalStars)}
          accent="#EB4B4B"
        />
        <SummaryCard
          icon={Coins}
          label="Total Cost"
          value={formatIDR(result.totalCost)}
          tone="cost"
        />
        <SummaryCard
          icon={Wallet}
          label="Total Value"
          value={formatIDR(result.totalValue)}
          accent="#4B69FF"
        />
        <SummaryCard
          icon={profitable ? TrendingUp : TrendingDown}
          label={profitable ? "Net Profit" : "Net Loss"}
          value={formatIDR(result.profit)}
          tone={profitable ? "profit" : "loss"}
        />
        <SummaryCard
          icon={Percent}
          label="ROI"
          value={`${result.roi >= 0 ? "+" : ""}${result.roi.toFixed(2)}%`}
          tone={profitable ? "profit" : "loss"}
        />
      </div>

      {!profitable && result.totalCost > 0 && (
        <div className="flex items-start gap-3 rounded-lg border border-[#EB4B4B]/30 bg-[#EB4B4B]/5 p-3 text-sm">
          <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#EB4B4B]" />
          <div>
            <p className="font-medium text-foreground">Break-even target</p>
            <p className="text-muted-foreground">
              You need <span className="font-mono text-foreground">{formatIDR(breakEvenGap)}</span>{" "}
              more value to break even.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border/60 bg-card/40 p-4">
          <h3 className="mb-1 text-sm font-semibold">Rarity Distribution</h3>
          <p className="mb-3 text-xs text-muted-foreground">By total value (IDR)</p>
          {rarityData.length === 0 ? (
            <EmptyChart label="No rare drops yet" />
          ) : (
            <ChartContainer config={{}} className="aspect-square max-h-[260px] w-full">
              <PieChart>
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(value, _name, item) => (
                        <div className="flex w-full flex-col gap-0.5">
                          <span className="font-medium text-foreground">{item.payload.name}</span>
                          <span className="font-mono text-xs text-muted-foreground">
                            {formatIDR(Number(value))} · {item.payload.count}x
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <Pie
                  data={rarityData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={90}
                  strokeWidth={2}
                  stroke="var(--color-card)"
                >
                  {rarityData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
          )}
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
            {rarityData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 text-[11px]">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.fill }} />
                <span className="text-muted-foreground">{d.name}</span>
                <span className="font-mono text-foreground">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-border/60 bg-card/40 p-4">
          <h3 className="mb-1 text-sm font-semibold">Value per Category</h3>
          <p className="mb-3 text-xs text-muted-foreground">Cost vs value (IDR)</p>
          {categoryData.length === 0 ? (
            <EmptyChart label="No drops tracked" />
          ) : (
            <ChartContainer config={{}} className="aspect-square max-h-[260px] w-full">
              <BarChart data={categoryData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--color-muted-foreground)", fontSize: 11 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tick={{ fill: "var(--color-muted-foreground)", fontSize: 10 }}
                  tickFormatter={(v) =>
                    Number(v) >= 1_000_000
                      ? `${(Number(v) / 1_000_000).toFixed(1)}M`
                      : Number(v) >= 1_000
                      ? `${Math.round(Number(v) / 1_000)}K`
                      : String(v)
                  }
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(value, name, item) => (
                        <div className="flex w-full flex-col gap-0.5">
                          <span className="font-medium text-foreground">{item.payload.name}</span>
                          <span className="font-mono text-xs text-muted-foreground">
                            Value: {formatIDR(Number(value))}
                          </span>
                          <span className="font-mono text-xs text-[#EB4B4B]">
                            Cost: {formatIDR(Number(item.payload.cost))}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          )}
        </div>
      </div>
    </div>
  )
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  accent,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  accent?: string
  tone?: "profit" | "loss" | "cost"
}) {
  const color =
    tone === "profit"
      ? "#10b981"
      : tone === "loss"
      ? "#EB4B4B"
      : tone === "cost"
      ? "#EB4B4B"
      : accent ?? "var(--color-muted-foreground)"
  return (
    <div
      className="rounded-lg border bg-card/40 p-3"
      style={{ borderColor: tone ? color : "rgb(38 38 38 / 0.6)" }}
    >
      <div className="mb-1.5 flex items-center gap-1.5">
        <Icon className="h-3.5 w-3.5" style={{ color }} />
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
      </div>
      <div
        className={cn("font-mono text-lg font-bold tabular-nums leading-tight md:text-xl")}
        style={{ color: tone ? color : undefined }}
      >
        {value}
      </div>
    </div>
  )
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex aspect-square max-h-[260px] w-full items-center justify-center rounded-md border border-dashed border-border/60 text-xs text-muted-foreground">
      {label}
    </div>
  )
}
