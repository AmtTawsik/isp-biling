import { auth } from "@/lib/auth";

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;
  const isApiRoute = nextUrl.pathname.startsWith("/api");
  const isAuthRoute = nextUrl.pathname.startsWith("/api/auth");
  const isLoginRoute = nextUrl.pathname === "/login";

  // Allow all API routes for auth to function
  if (isAuthRoute) return;

  // Exempt cron route from session auth (it uses header-based secret instead)
  const isCronRoute = nextUrl.pathname.startsWith("/api/cron");
  if (isCronRoute) return;

  // Protect internal API routes
  if (isApiRoute && !isLoggedIn) {
     return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  // Redirect unauthenticated users trying to access dashboard/admin
  if (!isLoggedIn && !isLoginRoute && (nextUrl.pathname.startsWith("/dashboard") || nextUrl.pathname.startsWith("/admin"))) {
    return Response.redirect(new URL("/login", nextUrl));
  }

  // Redirect authenticated admin from login or dashboard to admin panel
  if (isLoggedIn && role === "ADMIN" && (isLoginRoute || nextUrl.pathname.startsWith("/dashboard") || nextUrl.pathname === "/")) {
    return Response.redirect(new URL("/admin", nextUrl));
  }

  // Redirect authenticated customer from login or admin to dashboard
  if (isLoggedIn && role === "CUSTOMER" && (isLoginRoute || nextUrl.pathname.startsWith("/admin") || nextUrl.pathname === "/")) {
    return Response.redirect(new URL("/dashboard", nextUrl));
  }
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)", "/api/:path*"],
};
