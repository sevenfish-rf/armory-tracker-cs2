import { updateSession } from "@/lib/supabase/proxy"
import { type NextRequest } from "next/server"

// Just refreshes Supabase session cookies. Auth gating (and guest mode) is
// handled on the client because guest mode doesn't have a server session.
export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
