import type { Metadata } from "next"
import { Archivo } from "next/font/google"
import "./globals.css"
import { AppHeader } from "@/components/layout/app-header"
import { AppFooter } from "@/components/layout/app-footer"
import { AuthProvider } from "@/components/auth-provider"

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "500", "600", "700", "900"],
})

export const metadata: Metadata = {
  title: "TEVRA - Powerful Sports Tournament Management",
  description: "TEVRA (inspired by तीव्र - Tīvra, meaning intense, powerful or fast) is the modern platform for players, teams, organizers, and competitions. Discover tournaments. Build your team. Compete for glory.",
  icons: {
    icon: "/logo.png",
  },
}

export default function RootLayout({
  children,
}: {
  children: import("react").ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${archivo.className} font-[var(--font-body)]`}>
        <AuthProvider>
          <div className="flex flex-col min-h-screen">
            <AppHeader />
            <main className="flex-1 w-full min-w-0 pt-20">{children}</main>
            <AppFooter />
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
