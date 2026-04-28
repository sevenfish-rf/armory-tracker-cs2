import Link from "next/link"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function AuthErrorPage() {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border/60 bg-card/80 p-6 text-center shadow-2xl">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-[#EB4B4B]/15 text-[#EB4B4B] ring-1 ring-[#EB4B4B]/30">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <h1 className="mt-3 font-mono text-lg font-bold tracking-tight">Sign-in failed</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          We couldn&apos;t complete the Google sign-in flow. Please try again.
        </p>
        <Button asChild className="mt-5 w-full">
          <Link href="/">Back to login</Link>
        </Button>
      </div>
    </div>
  )
}
