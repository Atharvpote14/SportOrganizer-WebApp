import { requireSession } from "@/lib/session"
import { DashboardShell } from "@/components/layout/dashboard-shell"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user } = await requireSession("/dashboard")

  return <DashboardShell user={user}>{children}</DashboardShell>
}
