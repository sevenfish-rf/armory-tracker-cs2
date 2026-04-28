"use client"

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import type { AppState, Armory, Item, Session, Settings } from "./types"
import { uid } from "./format"
import { useAuth } from "./auth"
import { createClient } from "./supabase/client"

const STORAGE_KEY = "cs2-armory-tracker:v1"

const DEFAULT_STATE: AppState = {
  armories: [],
  sessions: [],
  settings: { pricePerStar: 5500 },
}

interface StoreContextValue {
  state: AppState
  hydrated: boolean
  syncing: boolean
  // armory
  addArmory: (data: Omit<Armory, "id" | "items">) => Armory
  updateArmory: (id: string, data: Partial<Omit<Armory, "id" | "items">>) => void
  deleteArmory: (id: string) => void
  // items
  addItem: (armoryId: string, data: Omit<Item, "id">) => void
  updateItem: (armoryId: string, itemId: string, data: Partial<Omit<Item, "id">>) => void
  deleteItem: (armoryId: string, itemId: string) => void
  // sessions
  addSession: (data: Omit<Session, "id" | "entries" | "caseResale">) => Session
  updateSession: (id: string, data: Partial<Omit<Session, "id">>) => void
  deleteSession: (id: string) => void
  setEntry: (sessionId: string, key: string, qty: number) => void
  incEntry: (sessionId: string, key: string, delta: number) => void
  setCaseResale: (sessionId: string, armoryId: string, value: number) => void
  // settings
  setPricePerStar: (value: number) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

function normalizeState(parsed: Partial<AppState> | null | undefined): AppState {
  if (!parsed) return DEFAULT_STATE
  return {
    armories: parsed.armories ?? [],
    sessions: (parsed.sessions ?? []).map((s) => ({
      ...s,
      entries: s.entries ?? {},
      caseResale: s.caseResale ?? {},
    })),
    settings: { pricePerStar: parsed.settings?.pricePerStar ?? 5500 },
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { mode, user } = useAuth()
  const [state, setState] = useState<AppState>(DEFAULT_STATE)
  const [hydrated, setHydrated] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const skipNextSave = useRef(true)

  // Load whenever auth context changes
  useEffect(() => {
    let cancelled = false
    setHydrated(false)
    skipNextSave.current = true

    async function load() {
      if (mode === "google" && user) {
        setSyncing(true)
        try {
          const supabase = createClient()
          const { data, error } = await supabase
            .from("user_data")
            .select("data")
            .eq("user_id", user.id)
            .maybeSingle()
          if (error && error.code !== "PGRST116") {
            console.log("[v0] Failed to load user_data:", error.message)
          }
          if (!cancelled) {
            setState(normalizeState((data?.data as AppState) ?? null))
          }
        } catch (e) {
          console.log("[v0] user_data load exception:", e)
        } finally {
          if (!cancelled) setSyncing(false)
        }
      } else if (mode === "guest") {
        try {
          const raw = localStorage.getItem(STORAGE_KEY)
          if (raw) {
            const parsed = JSON.parse(raw) as AppState
            if (!cancelled) setState(normalizeState(parsed))
          } else if (!cancelled) {
            setState(DEFAULT_STATE)
          }
        } catch (e) {
          console.log("[v0] Failed to hydrate guest store:", e)
          if (!cancelled) setState(DEFAULT_STATE)
        }
      } else {
        if (!cancelled) setState(DEFAULT_STATE)
      }
      if (!cancelled) setHydrated(true)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [mode, user])

  // Persist whenever state changes (debounced for Supabase)
  useEffect(() => {
    if (!hydrated) return
    if (skipNextSave.current) {
      skipNextSave.current = false
      return
    }

    if (mode === "guest") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      } catch (e) {
        console.log("[v0] Failed to persist guest store:", e)
      }
      return
    }

    if (mode === "google" && user) {
      if (saveTimer.current) clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(async () => {
        setSyncing(true)
        try {
          const supabase = createClient()
          const { error } = await supabase.from("user_data").upsert(
            {
              user_id: user.id,
              data: state,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id" },
          )
          if (error) {
            console.log("[v0] Failed to save user_data:", error.message)
          }
        } catch (e) {
          console.log("[v0] user_data save exception:", e)
        } finally {
          setSyncing(false)
        }
      }, 600)
    }
  }, [state, hydrated, mode, user])

  const value: StoreContextValue = {
    state,
    hydrated,
    syncing,
    addArmory: (data) => {
      const armory: Armory = { id: uid(), items: [], ...data }
      setState((s) => ({ ...s, armories: [...s.armories, armory] }))
      return armory
    },
    updateArmory: (id, data) => {
      setState((s) => ({
        ...s,
        armories: s.armories.map((a) => (a.id === id ? { ...a, ...data } : a)),
      }))
    },
    deleteArmory: (id) => {
      setState((s) => ({
        ...s,
        armories: s.armories.filter((a) => a.id !== id),
        sessions: s.sessions.map((sess) => ({
          ...sess,
          armoryIds: sess.armoryIds.filter((a) => a !== id),
        })),
      }))
    },
    addItem: (armoryId, data) => {
      const item: Item = { id: uid(), ...data }
      setState((s) => ({
        ...s,
        armories: s.armories.map((a) =>
          a.id === armoryId ? { ...a, items: [...a.items, item] } : a,
        ),
      }))
    },
    updateItem: (armoryId, itemId, data) => {
      setState((s) => ({
        ...s,
        armories: s.armories.map((a) =>
          a.id === armoryId
            ? {
                ...a,
                items: a.items.map((i) => (i.id === itemId ? { ...i, ...data } : i)),
              }
            : a,
        ),
      }))
    },
    deleteItem: (armoryId, itemId) => {
      setState((s) => ({
        ...s,
        armories: s.armories.map((a) =>
          a.id === armoryId ? { ...a, items: a.items.filter((i) => i.id !== itemId) } : a,
        ),
      }))
    },
    addSession: (data) => {
      const session: Session = {
        id: uid(),
        entries: {},
        caseResale: {},
        ...data,
      }
      setState((s) => ({ ...s, sessions: [session, ...s.sessions] }))
      return session
    },
    updateSession: (id, data) => {
      setState((s) => ({
        ...s,
        sessions: s.sessions.map((sess) => (sess.id === id ? { ...sess, ...data } : sess)),
      }))
    },
    deleteSession: (id) => {
      setState((s) => ({ ...s, sessions: s.sessions.filter((sess) => sess.id !== id) }))
    },
    setEntry: (sessionId, key, qty) => {
      const safeQty = Math.max(0, Math.floor(qty))
      setState((s) => ({
        ...s,
        sessions: s.sessions.map((sess) =>
          sess.id === sessionId
            ? { ...sess, entries: { ...sess.entries, [key]: safeQty } }
            : sess,
        ),
      }))
    },
    incEntry: (sessionId, key, delta) => {
      setState((s) => ({
        ...s,
        sessions: s.sessions.map((sess) => {
          if (sess.id !== sessionId) return sess
          const cur = sess.entries[key] ?? 0
          const next = Math.max(0, cur + delta)
          return { ...sess, entries: { ...sess.entries, [key]: next } }
        }),
      }))
    },
    setCaseResale: (sessionId, armoryId, value) => {
      const safe = Math.max(0, value || 0)
      setState((s) => ({
        ...s,
        sessions: s.sessions.map((sess) =>
          sess.id === sessionId
            ? { ...sess, caseResale: { ...(sess.caseResale ?? {}), [armoryId]: safe } }
            : sess,
        ),
      }))
    },
    setPricePerStar: (value) => {
      const safe = Math.max(0, value || 0)
      setState((s) => ({ ...s, settings: { ...s.settings, pricePerStar: safe } }))
    },
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within StoreProvider")
  return ctx
}

export function exportState(state: AppState): string {
  return JSON.stringify(state, null, 2)
}

export function getSettingsFn(state: AppState): Settings {
  return state.settings
}
