import { type HTMLAttributes, forwardRef } from "react"
import clsx from "clsx"

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "success" | "warning" | "danger" | "outline"
}

const variantStyles: Record<string, { bg: string; color: string; border?: string }> = {
  default: { bg: "var(--accent)", color: "#ffffff" },
  secondary: { bg: "var(--bg-elevated)", color: "var(--text-secondary)" },
  success: { bg: "#34a853", color: "#ffffff" },
  warning: { bg: "#fbbc04", color: "#1f1f1f" },
  danger: { bg: "#dc2626", color: "#ffffff" },
  outline: { bg: "transparent", color: "var(--text-primary)", border: "var(--border-color)" },
}

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", style, ...props }, ref) => {
    const v = variantStyles[variant]

    return (
      <span
        ref={ref}
        className={clsx(
          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
          className
        )}
        style={{
          backgroundColor: v.bg,
          color: v.color,
          border: v.border ? `1px solid ${v.border}` : undefined,
          ...style,
        }}
        {...props}
      />
    )
  }
)
Badge.displayName = "Badge"

export { Badge }
