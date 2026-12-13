import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/app/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  if (process.env.INSIEME_MODE === "workspace") return updateSession(request);

  const { pathname } = request.nextUrl;
  if (pathname === "/" || pathname === "/demo") return NextResponse.next();
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "The shared workspace is paused." }, { status: 503 });
  }
  return NextResponse.redirect(new URL("/", request.url), 303);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
