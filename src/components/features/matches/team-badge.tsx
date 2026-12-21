import { cn } from "@/lib/utils"

export function TeamBadge({
  name,
  logo,
  size = "md",
  className,
}: {
  name: string
  logo: string | null
  size?: "sm" | "md" | "lg" | "xl"
  className?: string
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const sizeClass = {
    sm: "h-8 w-8 text-[10px]",
    md: "h-10 w-10 text-xs",
    lg: "h-12 w-12 text-sm",
    xl: "h-16 w-16 text-lg",
  }[size]

  return (
    <span
      className={cn(
        "flex flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bgsunk)] font-bold text-[var(--text-secondary)]",
        sizeClass,
        className
      )}
      aria-hidden="true"
    >
      {logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : initials}
    </span>
  )
}
