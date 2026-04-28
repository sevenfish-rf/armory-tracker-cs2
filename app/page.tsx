"use client"

import { useState } from "react"
import { Crosshair, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/lib/auth"

export default function Home() {
  const { signInWithGoogle, signInAsGuest, loading } = useAuth()
  const [busy, setBusy] = useState<"google" | "guest" | null>(null)

  async function handleGoogle() {
    if (busy) return
    setBusy("google")
    try {
      await signInWithGoogle()
    } finally {
      // Redirect happens via OAuth flow; reset just in case it failed.
      setTimeout(() => setBusy(null), 4000)
    }
  }

  function handleGuest() {
    if (busy) return
    setBusy("guest")
    signInAsGuest()
  }

  return (
    <div className="relative grid min-h-screen place-items-center px-4">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(235,75,75,0.07),transparent_55%)]"
      />
      <div className="relative w-full max-w-sm">
        <div className="rounded-2xl border border-border/60 bg-card/80 p-6 shadow-2xl backdrop-blur-md">
          <div className="flex flex-col items-center gap-2 pb-5 text-center">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#EB4B4B]/15 text-[#EB4B4B] ring-1 ring-[#EB4B4B]/30">
              <Crosshair className="h-5 w-5" />
            </span>
            <h1 className="font-mono text-xl font-bold tracking-tight">
              CS2<span className="text-[#EB4B4B]">.</span>Armory
            </h1>
            <p className="text-sm text-muted-foreground text-balance">
              Track your Armory Pass openings &amp; profit. Choose how you want to start.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <Button
              variant="outline"
              size="lg"
              onClick={handleGoogle}
              disabled={loading || busy !== null}
              className="h-11 w-full justify-center gap-3 rounded-xl border-border/70 bg-secondary/40 text-sm font-medium hover:bg-secondary/70"
            >
              {busy === "google" ? (
                <Spinner className="h-4 w-4" />
              ) : (
                <GoogleGlyph className="h-4 w-4" />
              )}
              Continue with Google
            </Button>

            <Button
              variant="ghost"
              size="lg"
              onClick={handleGuest}
              disabled={loading || busy !== null}
              className="h-11 w-full justify-center gap-3 rounded-xl text-sm font-medium text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
            >
              {busy === "guest" ? (
                <Spinner className="h-4 w-4" />
              ) : (
                <UserRound className="h-4 w-4" />
              )}
              Continue as Guest
            </Button>
          </div>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-muted-foreground">
            Guest data is saved only in this browser.
            <br />
            Sign in with Google to sync across devices.
          </p>
        </div>
      </div>
    </div>
  )
}

function GoogleGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.3 0-9.7-3.4-11.3-8l-6.5 5C9.6 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.6l6.2 5.2c-.4.4 6.6-4.8 6.6-14.8 0-1.2-.1-2.4-.4-3.5z"
      />
    </svg>
  )
}
