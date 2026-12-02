import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    // Create a new URL object for the redirect target
    const loginUrl = new URL("/login", request.url);
    // Return the redirect response
    return NextResponse.redirect(loginUrl);
  }

  if (request.nextUrl.pathname === "/queue/initial-triage") {
    const initialTriage1 = new URL(`/queue/initial-triage/1`, request.url);
    return NextResponse.redirect(initialTriage1);
  }
  if (request.nextUrl.pathname === "/queue/final-triage") {
    const initialTriage1 = new URL(`/queue/final-triage/1`, request.url);
    return NextResponse.redirect(initialTriage1);
  }
  if (request.nextUrl.pathname === "/queue/vital-signs") {
    const vitalSign1 = new URL(`/queue/vital-signs/1`, request.url);
    return NextResponse.redirect(vitalSign1);
  }
  if (request.nextUrl.pathname === "/queue/consultation") {
    const initialTriage1 = new URL(`/queue/consultation/1`, request.url);
    return NextResponse.redirect(initialTriage1);
  }
  if (request.nextUrl.pathname === "/queue/opd-his") {
    const opdHis1 = new URL(`/queue/opd-his/1`, request.url);
    return NextResponse.redirect(opdHis1);
  }
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
