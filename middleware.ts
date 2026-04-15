// middleware.ts
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isAdminRoute = req.nextUrl.pathname.startsWith("/api/users");

    if (isAdminRoute && token?.role !== "ADMIN") {
      return NextResponse.json({ code: "FORBIDDEN", message: "Access denied" }, { status: 403 });
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Public routes: auth endpoints
        const isAuthRoute = req.nextUrl.pathname.startsWith("/api/auth");
        if (isAuthRoute) return true;
        // All other API routes require auth
        if (req.nextUrl.pathname.startsWith("/api/")) return !!token;
        return true;
      },
    },
  }
);

export const config = {
  matcher: ["/api/:path*"],
};
