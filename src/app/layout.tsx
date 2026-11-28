import type { Metadata } from "next"
import { Archivo } from "next/font/google"
import "./globals.css"
import { AppHeader } from "@/components/layout/app-header"
import { AppFooter } from "@/components/layout/app-footer"

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "500", "600", "700", "900"],
})

export const metadata: Metadata = {
  title: "PitchPeople - Organizational Clarity for Modern Sports",
  description: "The precision-built platform for players, coaches, analysts, and admins. Switch lenses. See what matters.",
}

export default function RootLayout({
  children,
}: {
  children: import("react").ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${archivo.className} font-[var(--font-body)]`}>
        <div className="flex flex-col min-h-screen">
          <AppHeader />
          <main className="flex-1 w-full min-w-0 pt-20">{children}</main>
          <AppFooter />
        </div>
      </body>
    </html>
  )
}