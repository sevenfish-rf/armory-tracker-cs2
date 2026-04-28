export type Rarity = "covert" | "classified" | "restricted" | "milspec" | "industrial"

export type Category = "sticker" | "case" | "charm" | "weapon"

export type Condition = "fn" | "mw" | "ft" | "ww" | "bs"

export interface Item {
  id: string
  name: string
  rarity: Rarity
  /** Legacy single price. Used for non-weapon items (sticker, charm). */
  price: number
  /** Weapon items have a price per condition. Optional for backward compatibility. */
  conditionPrices?: Record<Condition, number>
}

export interface Armory {
  id: string
  name: string
  category: Category
  items: Item[]
}

export interface Session {
  id: string
  name: string
  date: string
  notes: string
  armoryIds: string[]
  /**
   * Map of entry key -> quantity.
   * - For "case" armories, key is the armoryId itself.
   * - For weapon items, key is `${itemId}::${condition}`.
   * - For sticker/charm items, key is the itemId.
   */
  entries: Record<string, number>
  /** Optional manual resale value override per case armory (armoryId -> total resale) */
  caseResale?: Record<string, number>
}

export interface Settings {
  pricePerStar: number
}

export interface AppState {
  armories: Armory[]
  sessions: Session[]
  settings: Settings
}

export const STAR_COST: Record<Category, number> = {
  sticker: 1,
  case: 2,
  charm: 4,
  weapon: 4,
}

export const CATEGORY_LABELS: Record<Category, string> = {
  sticker: "Sticker",
  case: "Case",
  charm: "Charm",
  weapon: "Weapon",
}

export const RARITY_LABELS: Record<Rarity, string> = {
  covert: "Covert",
  classified: "Classified",
  restricted: "Restricted",
  milspec: "Mil-Spec",
  industrial: "Industrial",
}

export const RARITY_COLORS: Record<Rarity, string> = {
  covert: "#EB4B4B",
  classified: "#D32CE6",
  restricted: "#8847FF",
  milspec: "#4B69FF",
  industrial: "#5E98D9",
}

export const CONDITIONS: Condition[] = ["fn", "mw", "ft", "ww", "bs"]

export const CONDITION_SHORT: Record<Condition, string> = {
  fn: "FN",
  mw: "MW",
  ft: "FT",
  ww: "WW",
  bs: "BS",
}

export const CONDITION_LABELS: Record<Condition, string> = {
  fn: "Factory New",
  mw: "Minimal Wear",
  ft: "Field-Tested",
  ww: "Well-Worn",
  bs: "Battle-Scarred",
}

export function emptyConditionPrices(): Record<Condition, number> {
  return { fn: 0, mw: 0, ft: 0, ww: 0, bs: 0 }
}

export function entryKey(itemId: string, condition?: Condition): string {
  return condition ? `${itemId}::${condition}` : itemId
}
