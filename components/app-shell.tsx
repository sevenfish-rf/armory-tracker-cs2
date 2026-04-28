"use client"

import { useEffect, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"
import { Navbar } from "@/components/navbar"

const PUBLIC_ROUTES = new Set(["/"])

function isAuthRoute(pathname: string) {
  return pathname.startsWith("/auth")
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { mode, loading } = useAuth()

  const isPublic = PUBLIC_ROUTES.has(pathname) || isAuthRoute(pathname)
  const isAuthenticated = mode === "google" || mode === "guest"

  useEffect(() => {
    if (loading) return
    if (!isAuthenticated && !isPublic) {
      router.replace("/")
    }
    if (isAuthenticated && pathname === "/") {
      router.replace("/dataset")
    }
  }, [loading, isAuthenticated, isPublic, pathname, router])

  if (isPublic) {
    return <main className="min-h-screen">{children}</main>
  }

  if (!isAuthenticated) {
    // Redirecting via the effect above. Render nothing to avoid flashes.
    return null
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-10">{children}</main>
    </>
  )
}
