import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host") || "";

  // Skip auth API routes and static files
  if (
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Platform admin routes (admin.robin.com)
  if (pathname.startsWith("/admin")) {
    // TODO: Verify platform admin session
    return NextResponse.next();
  }

  // Auth pages - no tenant required
  if (pathname.startsWith("/auth")) {
    return NextResponse.next();
  }

  // Marketing/homepage - check if on root domain
  const parts = host.split(".");
  const isRootDomain = parts.length <= 2 && !["www", "api"].includes(parts[0]);

  if (isRootDomain && pathname === "/") {
    // Marketing homepage
    return NextResponse.next();
  }

  // Tenant subdomain routes
  const subdomain = parts.length >= 3 ? parts[0] : null;

  if (subdomain && !pathname.startsWith("/auth") && !pathname.startsWith("/admin")) {
    // Add tenant subdomain to headers for server components
    const response = NextResponse.next();
    response.headers.set("x-tenant-subdomain", subdomain);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
