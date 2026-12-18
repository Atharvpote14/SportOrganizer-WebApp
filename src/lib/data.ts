import { Prisma, PrismaClient } from "@prisma/client"

/**
 * Converts Prisma Decimal/Date objects into JSON-serializable values.
 * Used for Server Component data passed to Client Components.
 */
export function serialize<T>(data: T): T {
  return JSON.parse(JSON.stringify(data, replacer))
}

function replacer(_key: string, value: unknown) {
  if (value instanceof Date) return value.toISOString()
  return value
}

/**
 * Safely converts a Prisma decimal-like value to a string/number.
 */
export function toNumber(value: unknown, fallback = 0): number {
  if (value === null || value === undefined) return fallback
  if (typeof value === "number") return value
  if (typeof value === "string") {
    const n = Number(value)
    return Number.isFinite(n) ? n : fallback
  }
  return fallback
}

export type PrismaDelegate = Prisma.TransactionClient | PrismaClient