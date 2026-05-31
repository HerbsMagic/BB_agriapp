import { NextRequest, NextResponse } from "next/server";
import { decrypt, SESSION_COOKIE_NAME } from "@/lib/auth-session";

// Define protected and public routes
const protectedRoutes = ["/farmer", "/advisor"]; // Removed "/pm" temporarily for demo
const authRoutes = ["/login", "/signup"];

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isProtectedRoute = protectedRoutes.some((route) => path.startsWith(route));
  const isAuthRoute = authRoutes.some((route) => path.startsWith(route));

  // 1. Get session from our custom cookie
  const cookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = cookie ? await decrypt(cookie) : null;

  // 2. Redirect to /login if the user is not authenticated and trying to access a protected route
  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  // 3. Redirect to dashboard if the user is authenticated and trying to access an auth route
  if (isAuthRoute && session) {
    let dashboardPath = "/farmer/dashboard";
    if (session.role === "pm") dashboardPath = "/pm/dashboard";
    else if (session.role === "advisor") dashboardPath = "/advisor/dashboard";
    
    return NextResponse.redirect(new URL(dashboardPath, req.nextUrl));
  }

  return NextResponse.next();
}

// Routes Middleware should not run on
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
};
