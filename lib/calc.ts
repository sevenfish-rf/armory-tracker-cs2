import type { Armory, Item, Session, Settings } from "./types"
import { CONDITIONS, STAR_COST, entryKey } from "./types"

export interface SessionResult {
  totalStars: number
  totalCost: number
  totalValue: number
  profit: number
  roi: number
  byCategory: Record<string, { value: number; cost: number; stars: number; qty: number }>
  byRarity: Record<string, { count: number; value: number }>
  itemCount: number
}

/** Total quantity of a single item across all entries (sum of conditions for weapons). */
export function itemTotalQty(item: Item, isWeapon: boolean, entries: Record<string, number>): number {
  if (isWeapon) {
    return CONDITIONS.reduce((sum, c) => sum + (entries[entryKey(item.id, c)] ?? 0), 0)
  }
  return entries[item.id] ?? 0
}

/** Total resale value of a single item across all entries. */
export function itemTotalValue(item: Item, isWeapon: boolean, entries: Record<string, number>): number {
  if (isWeapon) {
    const prices = item.conditionPrices
    return CONDITIONS.reduce((sum, c) => {
      const qty = entries[entryKey(item.id, c)] ?? 0
      const price = prices?.[c] ?? 0
      return sum + qty * price
    }, 0)
  }
  return (entries[item.id] ?? 0) * (item.price ?? 0)
}

export function calcSession(session: Session, armories: Armory[], settings: Settings): SessionResult {
  const selected = armories.filter((a) => session.armoryIds.includes(a.id))
  let totalStars = 0
  let totalValue = 0
  let itemCount = 0

  const byCategory: SessionResult["byCategory"] = {}
  const byRarity: SessionResult["byRarity"] = {}

  for (const armory of selected) {
    const stars = STAR_COST[armory.category]
    if (armory.category === "case") {
      const qty = session.entries[armory.id] ?? 0
      const value = session.caseResale?.[armory.id] ?? 0
      const starsUsed = stars * qty
      totalStars += starsUsed
      totalValue += value
      itemCount += qty
      const cat = byCategory["case"] ?? { value: 0, cost: 0, stars: 0, qty: 0 }
      cat.value += value
      cat.stars += starsUsed
      cat.qty += qty
      byCategory["case"] = cat
    } else {
      const isWeapon = armory.category === "weapon"
      for (const item of armory.items) {
        const qty = itemTotalQty(item, isWeapon, session.entries)
        if (qty <= 0) continue
        const value = itemTotalValue(item, isWeapon, session.entries)
        const starsUsed = stars * qty
        totalStars += starsUsed
        totalValue += value
        itemCount += qty

        const cat = byCategory[armory.category] ?? { value: 0, cost: 0, stars: 0, qty: 0 }
        cat.value += value
        cat.stars += starsUsed
        cat.qty += qty
        byCategory[armory.category] = cat

        const rar = byRarity[item.rarity] ?? { count: 0, value: 0 }
        rar.count += qty
        rar.value += value
        byRarity[item.rarity] = rar
      }
    }
  }

  const totalCost = totalStars * settings.pricePerStar
  for (const key of Object.keys(byCategory)) {
    const c = byCategory[key]
    c.cost = c.stars * settings.pricePerStar
  }

  const profit = totalValue - totalCost
  const roi = totalCost > 0 ? (profit / totalCost) * 100 : 0

  return { totalStars, totalCost, totalValue, profit, roi, byCategory, byRarity, itemCount }
}
