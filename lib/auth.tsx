"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import type { User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"

const GUEST_KEY = "cs2-armory-tracker:guest"

export type AuthMode = "google" | "guest" | null

interface AuthContextValue {
  user: User | null
  mode: AuthMode
  loading: boolean
  signInWithGoogle: () => Promise<void>
  signInAsGuest: () => void
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [mode, setMode] = useState<AuthMode>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        setUser(user)
        setMode("google")
        try {
          localStorage.removeItem(GUEST_KEY)
        } catch {}
      } else {
        try {
          if (localStorage.getItem(GUEST_KEY) === "1") {
            setMode("guest")
          }
        } catch {}
      }
      setLoading(false)
    }
    init()

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null
      setUser(nextUser)
      if (nextUser) {
        setMode("google")
        try {
          localStorage.removeItem(GUEST_KEY)
        } catch {}
      } else {
        try {
          if (localStorage.getItem(GUEST_KEY) === "1") {
            setMode("guest")
          } else {
            setMode(null)
          }
        } catch {
          setMode(null)
        }
      }
    })

    return () => {
      sub.subscription.unsubscribe()
    }
  }, [])

  const value: AuthContextValue = {
    user,
    mode,
    loading,
    signInWithGoogle: async () => {
      const supabase = createClient()
      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo:
            process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
            `${window.location.origin}/auth/callback`,
        },
      })
    },
    signInAsGuest: () => {
      try {
        localStorage.setItem(GUEST_KEY, "1")
      } catch {}
      setMode("guest")
    },
    signOut: async () => {
      const supabase = createClient()
      try {
        localStorage.removeItem(GUEST_KEY)
      } catch {}
      await supabase.auth.signOut()
      setUser(null)
      setMode(null)
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
