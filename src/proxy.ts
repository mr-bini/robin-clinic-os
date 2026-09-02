import { NextResponse } from "next/server";
import { auth } from "@/auth";

export default auth((req) => {
  const url = req.nextUrl;
  const hostname = req.headers.get("host") || "";
  
  const isLocalhost = hostname.includes("localhost");
  const baseDomain = isLocalhost ? "localhost:3000" : "robin.com";
  
  let subdomain = null;
  if (hostname.endsWith(`.${baseDomain}`)) {
    subdomain = hostname.replace(`.${baseDomain}`, "");
  }

  const { pathname } = url;
  const isLoggedIn = !!req.auth;
  const user = req.auth?.user as any;

  // Allow static files and API routes
  if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname.startsWith("/public")) {
    return NextResponse.next();
  }

  // Redirect unauthenticated users to login
  if (!isLoggedIn && pathname !== "/auth/login") {
    const loginUrl = new URL("/auth/login", req.url);
    return NextResponse.redirect(loginUrl);
  }

  // If user is authenticated...
  if (isLoggedIn) {
    // 1. Platform Admins
    if (!user?.tenantId) {
      if (subdomain) {
        return NextResponse.redirect(new URL(`http://${baseDomain}/admin`, req.url));
      }
      if (!pathname.startsWith("/admin") && pathname !== "/auth/login") {
         return NextResponse.redirect(new URL("/admin", req.url));
      }
    } 
    // 2. Clinic Staff
    else {
      // Stale or corrupted session check
      if (!user.tenantSubdomain) {
        return NextResponse.redirect(new URL("/api/auth/signout", req.url));
      }

      // Must be on a subdomain
      if (!subdomain) {
        return NextResponse.redirect(
           new URL(`http://${user.tenantSubdomain}.${baseDomain}${pathname === '/' ? '/dashboard' : pathname}`, req.url)
        );
      }

      // Must be on THEIR specific subdomain
      if (subdomain !== user.tenantSubdomain) {
        return NextResponse.json({ error: "Unauthorized access to this tenant" }, { status: 403 });
      }

      // Block clinic staff from accessing platform admin routes
      if (pathname.startsWith("/admin")) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }
    
    // Redirect away from login if already logged in
    if (pathname === "/auth/login") {
      if (!user?.tenantId) return NextResponse.redirect(new URL("/admin", req.url));
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
