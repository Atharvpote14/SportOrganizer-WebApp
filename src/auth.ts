import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: string
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string
  }
}

const SUPER_ADMIN_EMAIL = "support.sportorganizer@gmail.com"

// Keep sessions alive for 30 days, including after browser or server restarts.
const SESSION_MAX_AGE = 30 * 24 * 60 * 60
const useSecureCookies = (process.env.NEXTAUTH_URL ?? "").startsWith("https://")
const sessionCookieName = `${useSecureCookies ? "__Secure-" : ""}next-auth.session-token`

export const authOptions = {
  adapter: PrismaAdapter(prisma),
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  session: {
    strategy: "jwt" as const,
    maxAge: SESSION_MAX_AGE,
  },
  cookies: {
    sessionToken: {
      name: sessionCookieName,
      options: {
        httpOnly: true,
        sameSite: "lax" as const,
        path: "/",
        secure: useSecureCookies,
        maxAge: SESSION_MAX_AGE,
      },
    },
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user }: { user: { email?: string | null; id?: string; name?: string | null; image?: string | null } }) {
      if (!user.email) return true

      if (user.email === SUPER_ADMIN_EMAIL) {
        await prisma.user.upsert({
          where: { email: user.email },
          update: { role: "SUPER_ADMIN" },
          create: {
            email: user.email,
            name: user.name ?? "Super Admin",
            image: user.image ?? null,
            role: "SUPER_ADMIN",
            emailVerified: new Date(),
          },
        })
        return true
      }

      // Fill missing name/photo from Google without overwriting user edits.
      const existing = await prisma.user.findUnique({
        where: { email: user.email },
        select: { id: true, name: true, image: true },
      })
      if (existing && (!existing.name || !existing.image)) {
        await prisma.user.update({
          where: { id: existing.id },
          data: {
            ...(existing.name ? {} : { name: user.name ?? null }),
            ...(existing.image ? {} : { image: user.image ?? null }),
          },
        })
      }
      return true
    },
    async jwt({ token, user }: { token: any; user?: any }) {
      if (user) {
        token.role = user.role || "STUDENT"
      }

      // Keep role, name and photo in sync with the database.
      if (token.sub) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: token.sub as string },
            select: { name: true, email: true, image: true, role: true },
          })
          if (dbUser) {
            token.name = dbUser.name
            token.email = dbUser.email
            token.picture = dbUser.image
            token.role = dbUser.role
          }
        } catch {
          // Keep the existing token values if the database is unreachable.
        }
      }

      return token
    },
    async session({ session, token }: { session: any; token: any }) {
      if (session.user) {
        session.user.id = token.sub as string
        session.user.role = (token.role as string) || "STUDENT"
        session.user.name = (token.name as string | null | undefined) ?? null
        session.user.email = (token.email as string | null | undefined) ?? null
        session.user.image = (token.picture as string | null | undefined) ?? null
      }
      return session
    },
  },
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }

export { signIn } from "next-auth/react"
export { signOut } from "next-auth/react"
