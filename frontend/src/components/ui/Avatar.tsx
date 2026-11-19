import { type HTMLAttributes, forwardRef, useMemo } from "react"
import clsx from "clsx"

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string
  alt?: string
  fallback?: string
  size?: "sm" | "md" | "lg"
}

const sizeMap: Record<string, { size: number; fontSize: string }> = {
  sm: { size: 28, fontSize: "11px" },
  md: { size: 36, fontSize: "14px" },
  lg: { size: 48, fontSize: "18px" },
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

const avatarColors = [
  "#1a73e8", "#e84444", "#34a853", "#fbbc04", "#ff6d01",
  "#46bdc6", "#ab47bc", "#5c6bc0", "#26a69a", "#ef5350",
]

function getColorFromName(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return avatarColors[Math.abs(hash) % avatarColors.length]
}

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ src, alt = "", fallback, size = "md", className, ...props }, ref) => {
    const { size: px, fontSize } = sizeMap[size]
    const initials = useMemo(
      () => fallback ? getInitials(fallback) : "?",
      [fallback]
    )
    const bgColor = useMemo(
      () => fallback ? getColorFromName(fallback) : "var(--accent)",
      [fallback]
    )

    return (
      <div
        ref={ref}
        className={clsx(
          "relative inline-flex shrink-0 overflow-hidden rounded-full",
          className
        )}
        style={{ width: px, height: px }}
        {...props}
      >
        {src ? (
          <img
            src={src}
            alt={alt}
            className="aspect-square h-full w-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none"
              const parent = (e.target as HTMLImageElement).parentElement
              if (parent) {
                const fallbackEl = parent.querySelector("[data-avatar-fallback]") as HTMLElement
                if (fallbackEl) fallbackEl.style.display = "flex"
              }
            }}
          />
        ) : null}
        <div
          data-avatar-fallback
          className={clsx(
            "absolute inset-0 flex items-center justify-center font-medium text-white",
            !src && "static"
          )}
          style={{
            display: src ? "none" : "flex",
            backgroundColor: bgColor as string,
            fontSize,
            lineHeight: 1,
          }}
        >
          {initials}
        </div>
      </div>
    )
  }
)
Avatar.displayName = "Avatar"

export { Avatar }
