import { type ButtonHTMLAttributes, forwardRef } from "react"
import clsx from "clsx"

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger"
  size?: "sm" | "md" | "lg"
}

const variantStyles: Record<string, React.CSSProperties> = {
  primary: {
    backgroundColor: "var(--accent)",
    color: "#ffffff",
    border: "none",
  },
  secondary: {
    backgroundColor: "var(--bg-elevated)",
    color: "var(--text-primary)",
    border: "1px solid var(--border-color)",
  },
  ghost: {
    backgroundColor: "transparent",
    color: "var(--text-primary)",
    border: "none",
  },
  danger: {
    backgroundColor: "#dc2626",
    color: "#ffffff",
    border: "none",
  },
}

const sizeStyles: Record<string, React.CSSProperties> = {
  sm: { padding: "6px 12px", fontSize: "13px", borderRadius: "6px" },
  md: { padding: "8px 16px", fontSize: "14px", borderRadius: "8px" },
  lg: { padding: "10px 20px", fontSize: "15px", borderRadius: "8px" },
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", style, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          "inline-flex items-center justify-center font-medium transition-all duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50",
          "cursor-pointer select-none",
          variant === "ghost" && "hover:bg-[var(--bg-elevated)]",
          variant === "secondary" && "hover:bg-[var(--bg-elevated)]",
          className
        )}
        style={{
          ...variantStyles[variant],
          ...sizeStyles[size],
          ...style,
        }}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
