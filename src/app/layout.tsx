import type { Metadata } from "next"
import "./globals.css"
import { AuthProvider } from "@/components/auth-provider"
import { SiteChrome } from "@/components/layout/site-chrome"
import { Toaster } from "@/components/ui/toaster"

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
      <body className="font-[var(--font-body)]">
        <AuthProvider>
          <SiteChrome>{children}</SiteChrome>
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  )
}
