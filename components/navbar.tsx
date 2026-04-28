"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Star, Database, ListChecks, Crosshair, LogOut, UserRound } from "lucide-react"
import { useStore } from "@/lib/store"
import { useAuth } from "@/lib/auth"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { NumberInput } from "@/components/number-input"
import { cn } from "@/lib/utils"

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { state, setPricePerStar, hydrated } = useStore()
  const { user, mode, signOut } = useAuth()

  const navItems = [
    { href: "/dataset", label: "Dataset", icon: Database },
    { href: "/sessions", label: "Sessions", icon: ListChecks },
  ]

  const initial =
    (user?.user_metadata?.full_name as string | undefined)?.[0]?.toUpperCase() ??
    user?.email?.[0]?.toUpperCase() ??
    "G"
  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ?? user?.email ?? "Guest"

  async function handleSignOut() {
    await signOut()
    router.replace("/")
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-8 md:py-4">
        <div className="flex items-center gap-6">
          <Link
            href="/dataset"
            className="flex items-center gap-2 font-mono text-lg font-bold tracking-tight"
          >
            <span className="grid h-8 w-8 place-items-center rounded-md bg-[#EB4B4B]/15 text-[#EB4B4B] ring-1 ring-[#EB4B4B]/30">
              <Crosshair className="h-4 w-4" />
            </span>
            <span>
              CS2<span className="text-[#EB4B4B]">.</span>Armory
            </span>
          </Link>
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = pathname === item.href || pathname.startsWith(item.href + "/")
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Label
              htmlFor="price-per-star"
              className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground"
            >
              <Star className="h-3.5 w-3.5 text-[#EB4B4B]" />
              Price / Star
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                Rp
              </span>
              <NumberInput
                id="price-per-star"
                value={hydrated ? state.settings.pricePerStar : 5500}
                onValueChange={(n) => setPricePerStar(n)}
                className="h-9 w-32 pl-8 text-sm"
              />
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-9 gap-2 rounded-full px-2.5">
                <span
                  className={cn(
                    "grid h-7 w-7 place-items-center rounded-full text-xs font-semibold",
                    mode === "guest"
                      ? "bg-secondary text-muted-foreground ring-1 ring-border"
                      : "bg-[#EB4B4B]/20 text-[#EB4B4B] ring-1 ring-[#EB4B4B]/30",
                  )}
                >
                  {mode === "guest" ? <UserRound className="h-3.5 w-3.5" /> : initial}
                </span>
                <span className="hidden text-xs font-medium md:inline">
                  {mode === "guest" ? "Guest" : displayName}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="flex flex-col gap-0.5">
                <span className="text-xs uppercase tracking-wide text-muted-foreground">
                  {mode === "guest" ? "Guest mode" : "Signed in"}
                </span>
                <span className="truncate text-sm font-medium normal-case tracking-normal">
                  {displayName}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={handleSignOut} className="gap-2 text-[#EB4B4B] focus:text-[#EB4B4B]">
                <LogOut className="h-4 w-4" />
                {mode === "guest" ? "Exit guest" : "Sign out"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
