# Coding Standards

## 1. Purpose

This document defines the coding conventions and development practices for the TEVRA (formerly Sport Organizer) web application. It describes the conventions used by the current repository; it is not a proposal for a different architecture.

Use the versions and dependencies already established in `package.json`. Do not replace the authentication, database, or routing architecture during unrelated feature work.

## 2. Current technology stack

- Next.js 14 App Router
- React 18
- TypeScript with strict checking
- Tailwind CSS 3
- Radix UI primitives and project-local UI components
- Lucide React
- Prisma 7 with the PostgreSQL provider
- Neon-hosted PostgreSQL (`DATABASE_URL` and `DATABASE_URL_UNPOOLED`)
- NextAuth.js v4 with Google OAuth and the Prisma adapter
- React Hook Form and Zod where forms need schema validation
- `date-fns`, `recharts`, `sonner`, and `tsx` where already used by the project

Neon is the project database. Do not document or add Supabase as the database, authentication provider, storage provider, or authorization mechanism for new code.

## 3. General principles

1. Prefer readable, maintainable code over clever shortcuts.
2. Keep modules focused and colocate logic with the feature that owns it.
3. Use TypeScript accurately; avoid `any` and unjustified assertions.
4. Validate input and enforce authorization on the server.
5. Preserve the existing Prisma, NextAuth, and App Router architecture.
6. Handle loading, empty, success, and error states for user-facing flows.
7. Use semantic HTML and keyboard-accessible interactions.
8. Avoid unnecessary queries, client JavaScript, dependencies, and abstractions.
9. Explain non-obvious business or security decisions in comments.

## 4. Project structure

The current source tree is organized as follows:

```text
src/
├── app/                         # App Router routes and route-level UI
│   ├── api/auth/[...nextauth]/   # NextAuth route handler
│   ├── dashboard/               # Authenticated dashboard routes
│   ├── login/ signup/ logout/   # Authentication routes
│   ├── matches/                 # Public match routes
│   ├── tournaments/             # Public tournament routes
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── features/                # Feature-specific components
│   ├── layout/                  # Site and dashboard shell components
│   ├── shared/                  # Reusable application-level components
│   └── ui/                      # Local design-system primitives
├── lib/
│   ├── constants/               # Shared constants
│   ├── queries/                 # Read-oriented Prisma query helpers
│   ├── data.ts                  # Data helpers used by the application
│   ├── matches.ts teams.ts ...  # Domain helpers and mutations
│   ├── permissions.ts           # Role and access checks
│   ├── prisma.ts                # Prisma client and Neon connection
│   ├── session.ts               # Server session helpers
│   └── utils.ts                 # Generic utilities
├── types/                       # Shared application types
├── auth.ts                      # NextAuth configuration and callbacks
└── middleware.ts                # Route protection
prisma/
├── schema.prisma                # Source of truth for the database schema
└── migrations/                  # Version-controlled Prisma migrations
```

Add new feature UI under `components/features/<feature>` and route-specific pages under the appropriate `src/app` route. Keep database access in `src/lib` or route/server-action modules; do not put reusable database logic in presentational components.

## 5. Naming conventions

| Item | Convention | Example |
|---|---|---|
| React components | PascalCase | `TournamentCard.tsx` |
| Hooks | camelCase with `use` | `useTournamentFilters.ts` |
| Functions and variables | camelCase | `createTournament` |
| True global constants | UPPER_SNAKE_CASE | `MAX_TEAM_SIZE` |
| Types and interfaces | PascalCase | `TournamentRegistration` |
| Zod schemas | camelCase ending in `Schema` | `createTeamSchema` |
| Server actions | Descriptive verb-first names | `updateMatchScore` |
| Route segments | Lowercase and URL-friendly | `/tournaments` |
| Prisma models | PascalCase singular | `Tournament` |
| Database fields | camelCase in Prisma schema | `tournamentId` |
| Environment variables | UPPER_SNAKE_CASE | `DATABASE_URL` |
| Test files | Match the tested module | `TournamentCard.test.tsx` |

Use the existing Prisma naming in `prisma/schema.prisma`. Do not invent snake_case table or column names in application code when the Prisma client exposes camelCase fields.

## 6. TypeScript standards

- Keep strict TypeScript enabled.
- Prefer `unknown` plus validation over `any`.
- Use type-only imports for types.
- Give exported business functions explicit return types when inference is not obvious.
- Prefer discriminated unions for operations with multiple outcomes.
- Do not use `as` to silence a type error. Prove the value with a schema, a type guard, or a checked branch.
- Use the generated Prisma client types instead of manually duplicating database row types.

```ts
import type { Tournament } from "@prisma/client";

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };
```

## 7. Next.js and React standards

### Server Components by default

Use Server Components unless browser APIs, local state, effects, or event handlers require a Client Component. Keep `"use client"` boundaries as low as practical.

Use Client Components for interactive forms, dialogs, dropdowns, live UI, browser APIs, and components with client-side event handlers. Do not move an entire route to the client just to support one interactive child.

### Data fetching

- Fetch data close to the route or component that needs it.
- Reuse the project Prisma client from `src/lib/prisma.ts`.
- Select only required fields and include relations intentionally.
- Paginate large lists.
- Handle loading, empty, not-found, and error states.
- Do not expose permission-sensitive data through public routes or cache it publicly.

### Server actions and route handlers

Use Server Actions for form mutations and Route Handlers for HTTP endpoints, authentication callbacks, integrations, or explicit request/response behavior.

Every sensitive mutation must:

1. Obtain the authenticated server session.
2. Validate all external input with the project rules and Zod where appropriate.
3. Check the caller's role and access to the requested resource.
4. Apply business rules on the server.
5. Perform the Prisma operation safely.
6. Return the established success or error shape.
7. Revalidate affected UI when the existing feature requires it.

Never trust a role, user ID, team ID, or tournament ID supplied by the browser without checking it against the authenticated session and database.

## 8. Authentication and authorization

- Use NextAuth.js and the helpers in `src/auth.ts` and `src/lib/session.ts`.
- Use `requireSession` or `requireRole` for protected server-side work where applicable.
- Keep middleware protection in `src/middleware.ts` consistent with server-side checks.
- Treat the database `User.role` value as the source of truth for roles.
- Enforce authorization in server actions, route handlers, and server queries; hiding UI controls is not authorization.
- Keep Google OAuth and NextAuth secrets in environment variables.
- Never log or return OAuth tokens, session secrets, or other credentials.

The current role values are `STUDENT`, `ORGANIZER`, `ADMIN`, and `SUPER_ADMIN`. Use the existing role hierarchy and permission helpers instead of introducing a second role system.

## 9. Prisma and Neon database standards

### Database access

- Use the shared Prisma client from `src/lib/prisma.ts`.
- Neon PostgreSQL is the only supported application database for this project.
- Prisma schema changes start in `prisma/schema.prisma` and are committed with the corresponding migration.
- Use Prisma transactions for multi-step operations that must be atomic.
- Select only required fields; avoid broad `include` or unrestricted reads.
- Handle expected Prisma failures through the application's safe error path.
- Keep connection strings in `DATABASE_URL`; use the repository's configured Neon pooled/unpooled variables as required by the runtime or migration workflow.

### Integrity and concurrency

Use database constraints, transactions, and server-side checks for rules such as:

- Unique user emails and OAuth accounts
- Unique team membership per team and user
- Unique standings per tournament and team
- One result per match
- Tournament capacity and duplicate registration rules
- Consistent match results and standings updates

Do not rely only on a browser-side check for uniqueness, capacity, or authorization.

### Schema changes

1. Update `prisma/schema.prisma`.
2. Create a named Prisma migration using the project's established workflow.
3. Regenerate the Prisma client.
4. Update affected code and documentation.
5. Test against a non-production Neon database before deployment.

Do not edit generated Prisma output by hand and do not apply destructive schema changes to production without an explicit, reviewed migration plan.

## 10. Components and styling

- Give each component one clear responsibility.
- Use semantic HTML and explicit props.
- Reuse components under `src/components/ui`, `src/components/shared`, and `src/components/layout` when their behavior genuinely matches.
- Use the existing Tailwind tokens and project design system.
- Prefer the existing Radix-based UI components over inconsistent duplicates.
- Keep global CSS in `src/app/globals.css` limited to genuine global styles.
- Avoid a second styling framework and unnecessary inline styles.
- Support responsive layouts for mobile, tablet, desktop, and wide desktop.
- Provide visible focus states and appropriate disabled/loading states.

Follow `COLOR-TYPOGRAPHY.md`, `DESIGN-SYSTEM.md`, and `UI-UX-GUIDELINES.md` for visual decisions.

## 11. Forms and validation

Important forms must have clearly associated labels, client-side feedback where useful, server-side validation before every mutation, accessible errors, submission loading/disabled states, success or failure feedback, and duplicate-submission protection where necessary.

Use React Hook Form and Zod where the existing feature uses them. Client validation improves usability but never replaces server validation.

```ts
import { z } from "zod";

export const createTeamSchema = z.object({
  name: z.string().trim().min(2).max(50),
  tournamentId: z.string().min(1),
});
```

The schema must match the Prisma model and product rules. Verify referenced records and caller permissions on the server.

## 12. Error handling

- Distinguish validation, authentication, authorization, not-found, conflict, and unexpected failures.
- Return safe, actionable messages to users.
- Keep stack traces, SQL details, credentials, and internal identifiers out of user-facing responses.
- Do not swallow errors silently.
- Use existing feature response conventions instead of inventing a different shape for every action.
- Log only the operational context needed to diagnose a failure, without secrets or sensitive user data.

## 13. Accessibility and performance

Use semantic elements before ARIA, ensure keyboard access and visible focus, label form controls, describe errors, use accessible dialogs, provide meaningful image alt text, do not communicate state with color alone, and respect reduced-motion preferences.

Prefer server rendering for data-heavy pages, select only required Prisma fields, paginate large datasets, avoid unnecessary client JavaScript and dependencies, optimize images, and use memoization only where measurement or an established pattern justifies it.

## 14. Testing and verification

The repository currently does not define a test script in `package.json`. When tests are added, keep them alongside the code and update the project scripts and documentation.

Prioritize tests for validation and permission helpers, standings and score calculations, registration and capacity rules, Prisma-backed server mutations, loading/empty/error/form states, and critical Playwright journeys such as sign-in, tournament discovery, team creation, registration, match updates, and results viewing.

Never run destructive tests against production Neon data. At minimum, run the available lint, type-check, build, and relevant test commands before merging. Report commands that were actually run and their results.

## 15. Environment and secrets

Expected configuration includes `DATABASE_URL` and, where required, `DATABASE_URL_UNPOOLED` for Neon/PostgreSQL; `NEXTAUTH_SECRET` and `NEXTAUTH_URL`; `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`; and Neon-provided branch/runtime variables when supplied by the deployment environment.

Never commit `.env`, `.env.local`, credentials, OAuth secrets, or database URLs. Keep `.env.example` limited to safe variable names and placeholders. Do not add new environment variables without documenting their purpose.

## 16. Git and dependency standards

Use focused commits such as `feat: add tournament registration`, `fix: prevent duplicate team registration`, `refactor: simplify match result validation`, `test: cover standings calculation`, `docs: update deployment guide`, or `chore: update dependencies`.

- Keep migrations and source changes version-controlled.
- Do not commit generated build output or secrets.
- Review the diff before pushing.
- Keep pull requests focused.
- Before adding a package, check whether the functionality already exists and whether the package is compatible with the current stack.
- Do not upgrade major dependencies during unrelated feature work.

## 17. Comments and documentation

Comments should explain why a non-obvious decision exists, such as a transaction, authorization check, cache invalidation, or sport-specific scoring rule. Do not restate obvious code.

Keep the Markdown documents in `docs/` aligned with the implementation. When architecture, environment variables, database models, authentication, or deployment behavior changes, update the relevant documentation in the same change.

## 18. AI coding-agent checklist

Before changing code, an AI agent must read the relevant documents in `docs/`, inspect existing routes/components/helpers/Prisma models/auth patterns, follow the current architecture, validate input and authorization on the server, preserve Neon/Prisma/NextAuth conventions, avoid duplicate abstractions, update tests and documentation where warranted, run available verification commands, and report changed files, decisions, results, and limitations accurately.

## 19. Definition of done

A change is ready for review when it fits the current App Router, Prisma, Neon, and NextAuth architecture; is readable and typed; validates input and permissions server-side; handles expected failures and relevant UI states; preserves accessibility and responsive behavior; has relevant tests or a documented reason tests are not available; exposes no secrets or sensitive data; and has accurate verification results.

**End of Coding Standards.**
