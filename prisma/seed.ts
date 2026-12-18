import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"
import { Sport, TournamentFormat, TournamentStatus, MatchStatus, TeamStatus, MemberRole, RegistrationStatus, ResultStatus, AnnouncementType, Priority, AnnouncementStatus, TargetAudience } from "@prisma/client"

const connectionString = process.env.DATABASE_URL

const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)

const prisma = new PrismaClient({
  adapter,
})

async function main() {
  console.log("🌱 Seeding database...")

  // Create a SUPER_ADMIN user
  const superAdmin = await prisma.user.upsert({
    where: { email: "support.sportorganizer@gmail.com" },
    update: {},
    create: {
      email: "support.sportorganizer@gmail.com",
      name: "Super Admin",
      role: "SUPER_ADMIN",
      emailVerified: new Date(),
    },
  })

  // Create an ORGANIZER user
  const organizer = await prisma.user.upsert({
    where: { email: "organizer@tevra.com" },
    update: {},
    create: {
      email: "organizer@tevra.com",
      name: "Tournament Organizer",
      role: "ORGANIZER",
      emailVerified: new Date(),
    },
  })

  // Create an ADMIN user
  const admin = await prisma.user.upsert({
    where: { email: "admin@tevra.com" },
    update: {},
    create: {
      email: "admin@tevra.com",
      name: "Platform Admin",
      role: "ADMIN",
      emailVerified: new Date(),
    },
  })

  // Create STUDENT users
  const student1 = await prisma.user.upsert({
    where: { email: "student1@tevra.com" },
    update: {},
    create: {
      email: "student1@tevra.com",
      name: "Alex Johnson",
      role: "STUDENT",
      emailVerified: new Date(),
    },
  })

  const student2 = await prisma.user.upsert({
    where: { email: "student2@tevra.com" },
    update: {},
    create: {
      email: "student2@tevra.com",
      name: "Maria Garcia",
      role: "STUDENT",
      emailVerified: new Date(),
    },
  })

  const student3 = await prisma.user.upsert({
    where: { email: "student3@tevra.com" },
    update: {},
    create: {
      email: "student3@tevra.com",
      name: "James Wilson",
      role: "STUDENT",
      emailVerified: new Date(),
    },
  })

  console.log("✅ Users created")

  // Create tournaments
  const footballTournament = await prisma.tournament.upsert({
    where: { slug: "inter-college-football-2025" },
    update: {},
    create: {
      name: "Inter-College Football Championship 2025",
      slug: "inter-college-football-2025",
      description: "Annual inter-college football tournament featuring teams from across the region.",
      sport: Sport.FOOTBALL,
      format: TournamentFormat.GROUP_STAGE_KNOCKOUT,
      startDate: new Date("2025-03-01"),
      endDate: new Date("2025-04-15"),
      venue: "Main Stadium",
      maxTeams: 16,
      status: TournamentStatus.IN_PROGRESS,
      isPublic: true,
      allowWaitlist: true,
    },
  })

  const basketballTournament = await prisma.tournament.upsert({
    where: { slug: "basketball-league-2025" },
    update: {},
    create: {
      name: "Basketball League 2025",
      slug: "basketball-league-2025",
      description: "Season-long basketball league with weekly matches.",
      sport: Sport.BASKETBALL,
      format: TournamentFormat.LEAGUE,
      startDate: new Date("2025-02-15"),
      endDate: new Date("2025-05-30"),
      venue: "Sports Complex",
      maxTeams: 12,
      status: TournamentStatus.IN_PROGRESS,
      isPublic: true,
      allowWaitlist: false,
    },
  })

  const cricketTournament = await prisma.tournament.upsert({
    where: { slug: "cricket-premier-cup-2025" },
    update: {},
    create: {
      name: "Cricket Premier Cup 2025",
      slug: "cricket-premier-cup-2025",
      description: "Premier cricket tournament with T20 format.",
      sport: Sport.CRICKET,
      format: TournamentFormat.SINGLE_ELIMINATION,
      startDate: new Date("2025-04-01"),
      endDate: new Date("2025-04-20"),
      venue: "Cricket Ground",
      maxTeams: 8,
      status: TournamentStatus.REGISTRATION_OPEN,
      isPublic: true,
      allowWaitlist: true,
    },
  })

  const volleyballTournament = await prisma.tournament.upsert({
    where: { slug: "volleyball-championship-2025" },
    update: {},
    create: {
      name: "Volleyball Championship 2025",
      slug: "volleyball-championship-2025",
      description: "Inter-college volleyball championship.",
      sport: Sport.VOLLEYBALL,
      format: TournamentFormat.ROUND_ROBIN,
      startDate: new Date("2025-05-01"),
      endDate: new Date("2025-05-15"),
      venue: "Indoor Arena",
      maxTeams: 10,
      status: TournamentStatus.DRAFT,
      isPublic: true,
      allowWaitlist: false,
    },
  })

  console.log("✅ Tournaments created")

  // Create teams for football tournament
  const riversideFC = await prisma.team.upsert({
    where: { id: "team-riverside-fc" },
    update: {},
    create: {
      id: "team-riverside-fc",
      name: "Riverside FC",
      shortName: "RFC",
      logo: "/images/teams/riverside-fc.png",
      tournamentId: footballTournament.id,
      captainId: student1.id,
      status: TeamStatus.APPROVED,
      maxPlayers: 18,
    },
  })

  const lakeviewUnited = await prisma.team.upsert({
    where: { id: "team-lakeview-united" },
    update: {},
    create: {
      id: "team-lakeview-united",
      name: "Lakeview United",
      shortName: "LU",
      logo: "/images/teams/lakeview-united.png",
      tournamentId: footballTournament.id,
      captainId: student2.id,
      status: TeamStatus.APPROVED,
      maxPlayers: 18,
    },
  })

  const mountainRangers = await prisma.team.upsert({
    where: { id: "team-mountain-rangers" },
    update: {},
    create: {
      id: "team-mountain-rangers",
      name: "Mountain Rangers",
      shortName: "MR",
      logo: "/images/teams/mountain-rangers.png",
      tournamentId: footballTournament.id,
      captainId: student3.id,
      status: TeamStatus.APPROVED,
      maxPlayers: 18,
    },
  })

  const coastalFC = await prisma.team.upsert({
    where: { id: "team-coastal-fc" },
    update: {},
    create: {
      id: "team-coastal-fc",
      name: "Coastal FC",
      shortName: "CFC",
      logo: "/images/teams/coastal-fc.png",
      tournamentId: footballTournament.id,
      captainId: student1.id,
      status: TeamStatus.APPROVED,
      maxPlayers: 18,
    },
  })

  // Basketball teams
  const cityEagles = await prisma.team.upsert({
    where: { id: "team-city-eagles" },
    update: {},
    create: {
      id: "team-city-eagles",
      name: "City Eagles",
      shortName: "CE",
      logo: "/images/teams/city-eagles.png",
      tournamentId: basketballTournament.id,
      captainId: student2.id,
      status: TeamStatus.APPROVED,
      maxPlayers: 12,
    },
  })

  const valleyVipers = await prisma.team.upsert({
    where: { id: "team-valley-vipers" },
    update: {},
    create: {
      id: "team-valley-vipers",
      name: "Valley Vipers",
      shortName: "VV",
      logo: "/images/teams/valley-vipers.png",
      tournamentId: basketballTournament.id,
      captainId: student3.id,
      status: TeamStatus.APPROVED,
      maxPlayers: 12,
    },
  })

  // Cricket teams
  const summitStrikers = await prisma.team.upsert({
    where: { id: "team-summit-strikers" },
    update: {},
    create: {
      id: "team-summit-strikers",
      name: "Summit Strikers",
      shortName: "SS",
      logo: "/images/teams/summit-strikers.png",
      tournamentId: cricketTournament.id,
      captainId: student1.id,
      status: TeamStatus.PENDING,
      maxPlayers: 15,
    },
  })

  const peakPanthers = await prisma.team.upsert({
    where: { id: "team-peak-panthers" },
    update: {},
    create: {
      id: "team-peak-panthers",
      name: "Peak Panthers",
      shortName: "PP",
      logo: "/images/teams/peak-panthers.png",
      tournamentId: cricketTournament.id,
      captainId: student2.id,
      status: TeamStatus.PENDING,
      maxPlayers: 15,
    },
  })

  console.log("✅ Teams created")

  // Create team members
  await prisma.teamMember.createMany({
    data: [
      { teamId: riversideFC.id, userId: student1.id, role: MemberRole.CAPTAIN },
      { teamId: riversideFC.id, userId: student2.id, role: MemberRole.PLAYER },
      { teamId: lakeviewUnited.id, userId: student2.id, role: MemberRole.CAPTAIN },
      { teamId: lakeviewUnited.id, userId: student3.id, role: MemberRole.PLAYER },
      { teamId: mountainRangers.id, userId: student3.id, role: MemberRole.CAPTAIN },
      { teamId: mountainRangers.id, userId: student1.id, role: MemberRole.PLAYER },
      { teamId: coastalFC.id, userId: student1.id, role: MemberRole.CAPTAIN },
      { teamId: cityEagles.id, userId: student2.id, role: MemberRole.CAPTAIN },
      { teamId: valleyVipers.id, userId: student3.id, role: MemberRole.CAPTAIN },
      { teamId: summitStrikers.id, userId: student1.id, role: MemberRole.CAPTAIN },
      { teamId: peakPanthers.id, userId: student2.id, role: MemberRole.CAPTAIN },
    ],
    skipDuplicates: true,
  })

  console.log("✅ Team members created")

  // Create registrations
  await prisma.registration.createMany({
    data: [
      {
        tournamentId: footballTournament.id,
        teamId: riversideFC.id,
        captainId: student1.id,
        status: RegistrationStatus.APPROVED,
        playersCount: 18,
      },
      {
        tournamentId: footballTournament.id,
        teamId: lakeviewUnited.id,
        captainId: student2.id,
        status: RegistrationStatus.APPROVED,
        playersCount: 16,
      },
      {
        tournamentId: footballTournament.id,
        teamId: mountainRangers.id,
        captainId: student3.id,
        status: RegistrationStatus.APPROVED,
        playersCount: 15,
      },
      {
        tournamentId: footballTournament.id,
        teamId: coastalFC.id,
        captainId: student1.id,
        status: RegistrationStatus.APPROVED,
        playersCount: 17,
      },
      {
        tournamentId: basketballTournament.id,
        teamId: cityEagles.id,
        captainId: student2.id,
        status: RegistrationStatus.APPROVED,
        playersCount: 10,
      },
      {
        tournamentId: basketballTournament.id,
        teamId: valleyVipers.id,
        captainId: student3.id,
        status: RegistrationStatus.APPROVED,
        playersCount: 12,
      },
      {
        tournamentId: cricketTournament.id,
        teamId: summitStrikers.id,
        captainId: student1.id,
        status: RegistrationStatus.PENDING,
        playersCount: 13,
      },
      {
        tournamentId: cricketTournament.id,
        teamId: peakPanthers.id,
        captainId: student2.id,
        status: RegistrationStatus.PENDING,
        playersCount: 14,
      },
    ],
    skipDuplicates: true,
  })

  console.log("✅ Registrations created")

  // Create matches
  const match1 = await prisma.match.upsert({
    where: { id: "match-1" },
    update: {},
    create: {
      id: "match-1",
      tournamentId: footballTournament.id,
      homeTeamId: riversideFC.id,
      awayTeamId: lakeviewUnited.id,
      date: new Date("2025-03-15T15:00:00"),
      venue: "Main Stadium",
      round: "Quarterfinals",
      status: MatchStatus.SCHEDULED,
    },
  })

  const match2 = await prisma.match.upsert({
    where: { id: "match-2" },
    update: {},
    create: {
      id: "match-2",
      tournamentId: footballTournament.id,
      homeTeamId: mountainRangers.id,
      awayTeamId: coastalFC.id,
      date: new Date("2025-03-15T17:30:00"),
      venue: "Main Stadium",
      round: "Quarterfinals",
      status: MatchStatus.LIVE,
      homeScore: 2,
      awayScore: 1,
    },
  })

  const match3 = await prisma.match.upsert({
    where: { id: "match-3" },
    update: {},
    create: {
      id: "match-3",
      tournamentId: basketballTournament.id,
      homeTeamId: cityEagles.id,
      awayTeamId: valleyVipers.id,
      date: new Date("2025-03-16T13:00:00"),
      venue: "Sports Complex",
      round: "Week 3",
      status: MatchStatus.COMPLETED,
      homeScore: 87,
      awayScore: 82,
    },
  })

  const match4 = await prisma.match.upsert({
    where: { id: "match-4" },
    update: {},
    create: {
      id: "match-4",
      tournamentId: cricketTournament.id,
      homeTeamId: summitStrikers.id,
      awayTeamId: peakPanthers.id,
      date: new Date("2025-03-16T10:00:00"),
      venue: "Cricket Ground",
      round: "Group A",
      status: MatchStatus.SCHEDULED,
    },
  })

  const match5 = await prisma.match.upsert({
    where: { id: "match-5" },
    update: {},
    create: {
      id: "match-5",
      tournamentId: footballTournament.id,
      homeTeamId: mountainRangers.id,
      awayTeamId: lakeviewUnited.id,
      date: new Date("2025-03-17T16:00:00"),
      venue: "Community Field",
      round: "Semifinals",
      status: MatchStatus.POSTPONED,
    },
  })

  console.log("✅ Matches created")

  // Create results
  await prisma.result.upsert({
    where: { matchId: match3.id },
    update: {},
    create: {
      matchId: match3.id,
      tournamentId: basketballTournament.id,
      homeTeamId: cityEagles.id,
      awayTeamId: valleyVipers.id,
      homeScore: 87,
      awayScore: 82,
      status: ResultStatus.PUBLISHED,
      submittedBy: organizer.id,
      submittedAt: new Date("2025-03-16T15:30:00"),
      publishedAt: new Date("2025-03-16T15:35:00"),
    },
  })

  console.log("✅ Results created")

  // Create standings for basketball league
  await prisma.standing.createMany({
    data: [
      {
        tournamentId: basketballTournament.id,
        teamId: cityEagles.id,
        position: 1,
        played: 3,
        won: 3,
        drawn: 0,
        lost: 0,
        goalsFor: 265,
        goalsAgainst: 220,
        goalDiff: 45,
        points: 9,
      },
      {
        tournamentId: basketballTournament.id,
        teamId: valleyVipers.id,
        position: 2,
        played: 3,
        won: 2,
        drawn: 0,
        lost: 1,
        goalsFor: 245,
        goalsAgainst: 230,
        goalDiff: 15,
        points: 6,
      },
    ],
    skipDuplicates: true,
  })

  console.log("✅ Standings created")

  // Create announcements
  await prisma.announcement.createMany({
    data: [
      {
        tournamentId: footballTournament.id,
        authorId: organizer.id,
        type: AnnouncementType.GENERAL,
        title: "Tournament Schedule Released",
        content: "The complete schedule for the Inter-College Football Championship 2025 has been published. Check the matches section for detailed fixtures.",
        priority: Priority.HIGH,
        status: AnnouncementStatus.PUBLISHED,
        isPinned: true,
        isPublic: true,
        targetAudience: TargetAudience.ALL,
        publishAt: new Date("2025-02-20T10:00:00"),
      },
      {
        tournamentId: footballTournament.id,
        authorId: organizer.id,
        type: AnnouncementType.SCHEDULE_CHANGE,
        title: "Quarterfinal Venue Change",
        content: "Due to maintenance at Main Stadium, the quarterfinal matches on March 15th have been moved to Community Field. Please check updated venue details.",
        priority: Priority.URGENT,
        status: AnnouncementStatus.PUBLISHED,
        isPinned: true,
        isPublic: true,
        targetAudience: TargetAudience.TEAMS,
        publishAt: new Date("2025-03-10T14:00:00"),
      },
      {
        tournamentId: basketballTournament.id,
        authorId: organizer.id,
        type: AnnouncementType.RESULT_UPDATE,
        title: "Week 3 Results Published",
        content: "City Eagles defeated Valley Vipers 87-82 in an exciting Week 3 matchup. Updated standings are now available.",
        priority: Priority.NORMAL,
        status: AnnouncementStatus.PUBLISHED,
        isPinned: false,
        isPublic: true,
        targetAudience: TargetAudience.ALL,
        publishAt: new Date("2025-03-16T16:00:00"),
      },
      {
        tournamentId: cricketTournament.id,
        authorId: organizer.id,
        type: AnnouncementType.REGISTRATION,
        title: "Registration Deadline Extended",
        content: "The registration deadline for Cricket Premier Cup 2025 has been extended to March 25th. Don't miss out!",
        priority: Priority.HIGH,
        status: AnnouncementStatus.PUBLISHED,
        isPinned: true,
        isPublic: true,
        targetAudience: TargetAudience.ALL,
        publishAt: new Date("2025-03-01T09:00:00"),
      },
      {
        authorId: admin.id,
        type: AnnouncementType.EMERGENCY,
        title: "Platform Maintenance Scheduled",
        content: "TEVRA platform will undergo scheduled maintenance on March 20th from 2:00 AM to 4:00 AM UTC. Some features may be temporarily unavailable.",
        priority: Priority.URGENT,
        status: AnnouncementStatus.PUBLISHED,
        isPinned: true,
        isPublic: true,
        targetAudience: TargetAudience.ALL,
        publishAt: new Date("2025-03-15T12:00:00"),
      },
      {
        tournamentId: volleyballTournament.id,
        authorId: organizer.id,
        type: AnnouncementType.GENERAL,
        title: "Volleyball Championship - Team Registrations Open",
        content: "Registrations are now open for the Volleyball Championship 2025. Maximum 10 teams. Register your team today!",
        priority: Priority.NORMAL,
        status: AnnouncementStatus.SCHEDULED,
        isPinned: false,
        isPublic: true,
        targetAudience: TargetAudience.ALL,
        publishAt: new Date("2025-03-20T10:00:00"),
      },
      {
        tournamentId: footballTournament.id,
        authorId: organizer.id,
        type: AnnouncementType.GENERAL,
        title: "Match Officials Announced",
        content: "The list of match officials for the upcoming quarterfinals has been published. Teams are requested to confirm their availability.",
        priority: Priority.NORMAL,
        status: AnnouncementStatus.DRAFT,
        isPinned: false,
        isPublic: false,
        targetAudience: TargetAudience.OFFICIALS,
      },
    ],
    skipDuplicates: true,
  })

  console.log("✅ Announcements created")

  console.log("🎉 Seeding completed successfully!")
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })