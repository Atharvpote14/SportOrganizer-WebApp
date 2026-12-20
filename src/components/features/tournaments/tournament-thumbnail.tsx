import { cn } from "@/lib/utils"

interface TournamentThumbnailProps {
  src: string
  alt?: string
  focusX: number
  focusY: number
  zoom: number
  className?: string
  onError?: () => void
}

/**
 * Shows a thumbnail with its saved crop.
 * focusX / focusY are percentages (0-100). zoom is a scale of 1 to 3.
 */
export function TournamentThumbnail({
  src,
  alt = "",
  focusX,
  focusY,
  zoom,
  className,
  onError,
}: TournamentThumbnailProps) {
  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      <img
        src={src}
        alt={alt}
        draggable={false}
        onError={onError}
        className="absolute inset-0 h-full w-full object-cover"
        style={{
          objectPosition: `${focusX}% ${focusY}%`,
          transform: `scale(${zoom})`,
          transformOrigin: `${focusX}% ${focusY}%`,
        }}
      />
    </div>
  )
}
