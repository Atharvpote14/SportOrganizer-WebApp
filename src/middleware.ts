import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

const roleHierarchy: Record<string, number> = {
  STUDENT: 0,
  ORGANIZER: 1,
  ADMIN: 2,
  SUPER_ADMIN: 3,
}

const routeRoles: Record<string, string> = {
  "/dashboard/registrations": "ORGANIZER",
  "/dashboard/results": "ORGANIZER",
  "/dashboard/standings": "ORGANIZER",
  "/dashboard/announcements": "ORGANIZER",
  "/dashboard/users": "SUPER_ADMIN",
  "/dashboard/tournaments": "STUDENT",
  "/dashboard/matches": "STUDENT",
  "/dashboard/teams": "STUDENT",
  "/dashboard/notifications": "STUDENT",
  "/dashboard/profile": "STUDENT",
  "/dashboard/settings": "STUDENT",
  "/dashboard": "STUDENT",
}

function hasAccess(userRole: string, requiredRole: string): boolean {
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole]
}

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const userRole = (token?.role as string) || "STUDENT"
    const pathname = req.nextUrl.pathname

    // Check each protected route
    for (const [route, requiredRole] of Object.entries(routeRoles)) {
      if (pathname.startsWith(route)) {
        if (!hasAccess(userRole, requiredRole)) {
          const url = new URL("/dashboard", req.url)
          url.searchParams.set("error", "insufficient_permissions")
          url.searchParams.set("required", requiredRole)
          return NextResponse.redirect(url)
        }
        break
      }
    }

    return NextResponse.next()
  },
  {
    secret: process.env.NEXTAUTH_SECRET,
    pages: {
      signIn: "/login",
    },
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: [
    "/dashboard/:path*",
  ],
}