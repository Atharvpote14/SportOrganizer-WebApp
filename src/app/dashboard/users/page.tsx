import { requireRole } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { serialize } from "@/lib/data"
import { PageHeader } from "@/components/layout/page-header"
import { UserTable } from "@/components/features/users/user-table"

export const dynamic = "force-dynamic"

export default async function UsersPage() {
  const { user } = await requireRole("SUPER_ADMIN", "/dashboard/users")

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      createdAt: true,
      _count: {
        select: {
          teams: true,
          captainedTeams: true,
        },
      },
    },
  })

  const serializedUsers = serialize(
    users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      image: u.image,
      role: u.role,
      createdAt: u.createdAt.toISOString(),
      teams: u._count.teams,
      captainedTeams: u._count.captainedTeams,
    }))
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Super Admin"
        title="Users"
        description="View all platform accounts and manage their roles"
      />
      <UserTable users={serializedUsers} currentUserId={user.id} />
    </div>
  )
}
