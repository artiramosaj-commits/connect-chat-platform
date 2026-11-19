import { type InputHTMLAttributes, forwardRef } from "react"
import clsx from "clsx"

export interface ToggleProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string
}

const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  ({ className, label, id, ...props }, ref) => {
    const toggleId = id || label?.toLowerCase().replace(/\s+/g, "-")

    return (
      <label
        htmlFor={toggleId}
        className={clsx(
          "inline-flex items-center gap-3 cursor-pointer select-none",
          className
        )}
      >
        <div className="relative">
          <input
            ref={ref}
            id={toggleId}
            type="checkbox"
            className="peer sr-only"
            {...props}
          />
          <div
            className={clsx(
              "h-5 w-9 rounded-full transition-colors duration-200",
              "peer-checked:bg-[var(--accent)]",
              "bg-[var(--border-color)]",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent)] peer-focus-visible:ring-offset-1"
            )}
          />
          <div
            className={clsx(
              "absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform duration-200 shadow-sm",
              "peer-checked:translate-x-4"
            )}
          />
        </div>
        {label && (
          <span className="text-sm text-[var(--text-primary)]">{label}</span>
        )}
      </label>
    )
  }
)
Toggle.displayName = "Toggle"

export { Toggle }
