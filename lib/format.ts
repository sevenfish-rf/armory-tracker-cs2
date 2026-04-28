export function formatIDR(value: number): string {
  if (!Number.isFinite(value)) return "Rp 0"
  const sign = value < 0 ? "-" : ""
  const abs = Math.abs(Math.round(value))
  return `${sign}Rp ${abs.toLocaleString("id-ID")}`
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "0"
  return Math.round(value).toLocaleString("id-ID")
}

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}
