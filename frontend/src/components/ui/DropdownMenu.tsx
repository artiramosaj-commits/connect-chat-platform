import {
  type HTMLAttributes,
  type ReactNode,
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"
import { createPortal } from "react-dom"
import clsx from "clsx"

export interface DropdownMenuProps {
  trigger: ReactNode
  children: ReactNode
  align?: "start" | "end"
}

const DropdownMenu = ({
  trigger,
  children,
  align = "start",
}: DropdownMenuProps) => {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (
      contentRef.current &&
      !contentRef.current.contains(e.target as Node) &&
      triggerRef.current &&
      !triggerRef.current.contains(e.target as Node)
    ) {
      setOpen(false)
    }
  }, [])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false)
  }, [])

  useEffect(() => {
    if (open) {
      document.addEventListener("mousedown", handleClickOutside)
      document.addEventListener("keydown", handleKeyDown)
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open, handleClickOutside, handleKeyDown])

  return (
    <div className="relative inline-block">
      <div
        ref={triggerRef}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setOpen(!open) }}
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {trigger}
      </div>
      {open &&
        createPortal(
          <div
            ref={contentRef}
            role="menu"
            className={clsx(
              "fixed z-50 min-w-[180px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] py-1 shadow-lg",
              "animate-fade-in"
            )}
            style={{
              ...positionMenu(triggerRef.current, align),
            }}
            onClick={() => setOpen(false)}
          >
            {children}
          </div>,
          document.body
        )}
    </div>
  )
}

DropdownMenu.displayName = "DropdownMenu"

function positionMenu(
  trigger: HTMLElement | null,
  align: "start" | "end"
): React.CSSProperties {
  if (!trigger) return {}
  const rect = trigger.getBoundingClientRect()
  return {
    top: `${rect.bottom + 4}px`,
    left: align === "start" ? `${rect.left}px` : `${rect.right - 180}px`,
  }
}

export interface DropdownMenuItemProps
  extends HTMLAttributes<HTMLDivElement> {
  destructive?: boolean
}

const DropdownMenuItem = forwardRef<HTMLDivElement, DropdownMenuItemProps>(
  ({ className, destructive, ...props }, ref) => (
    <div
      ref={ref}
      role="menuitem"
      className={clsx(
        "flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm text-[var(--text-primary)] transition-colors",
        "hover:bg-[var(--bg-elevated)]",
        destructive && "text-[#dc2626] hover:bg-[#dc2626]/10",
        className
      )}
      {...props}
    />
  )
)
DropdownMenuItem.displayName = "DropdownMenuItem"

const DropdownMenuSeparator = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={clsx("my-1 h-px bg-[var(--border-color)]", className)}
      {...props}
    />
  )
)
DropdownMenuSeparator.displayName = "DropdownMenuSeparator"

export { DropdownMenu, DropdownMenuItem, DropdownMenuSeparator }
