import { requireSession } from "@/lib/session"
import { getDashboardData, getSuperAdminDashboardData } from "@/lib/queries/dashboard"
import { SuperAdminDashboard } from "@/components/features/dashboard/super-admin-dashboard"
import { UserDashboard } from "@/components/features/dashboard/user-dashboard"

export const dynamic = "force-dynamic"

export default async function DashboardOverviewPage() {
  const session = await requireSession("/dashboard")

  if (session.user.role === "SUPER_ADMIN") {
    const data = await getSuperAdminDashboardData(session.user)
    return <SuperAdminDashboard data={data} />
  }

  const data = await getDashboardData(session.user)
  return <UserDashboard data={data} />
}
