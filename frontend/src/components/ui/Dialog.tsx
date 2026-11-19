import {
  type HTMLAttributes,
  type ReactNode,
  forwardRef,
  useCallback,
  useEffect,
} from "react"
import { createPortal } from "react-dom"
import clsx from "clsx"

export interface DialogProps extends HTMLAttributes<HTMLDivElement> {
  open: boolean
  onClose?: () => void
  children: ReactNode
}

const Dialog = forwardRef<HTMLDivElement, DialogProps>(
  ({ open, onClose, children, className, ...props }, ref) => {
    const handleKeyDown = useCallback(
      (e: KeyboardEvent) => {
        if (e.key === "Escape" && onClose) onClose()
      },
      [onClose]
    )

    useEffect(() => {
      if (open) {
        document.addEventListener("keydown", handleKeyDown)
        document.body.style.overflow = "hidden"
      }
      return () => {
        document.removeEventListener("keydown", handleKeyDown)
        document.body.style.overflow = ""
      }
    }, [open, handleKeyDown])

    if (!open) return null

    return createPortal(
      <div
        className="fixed inset-0 z-50 flex items-center justify-center"
        role="dialog"
        aria-modal="true"
      >
        <div
          className="fixed inset-0 bg-black/50 animate-fade-in"
          onClick={onClose}
        />
        <div
          ref={ref}
          className={clsx(
            "relative z-10 w-full max-w-lg rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-lg animate-fade-in",
            className
          )}
          style={{ animation: "fade-in 0.2s ease-out" }}
          {...props}
        >
          {children}
        </div>
      </div>,
      document.body
    )
  }
)
Dialog.displayName = "Dialog"

export interface DialogHeaderProps extends HTMLAttributes<HTMLDivElement> {}

const DialogHeader = forwardRef<HTMLDivElement, DialogHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={clsx("flex flex-col gap-1.5 mb-4", className)}
      {...props}
    />
  )
)
DialogHeader.displayName = "DialogHeader"

export interface DialogTitleProps extends HTMLAttributes<HTMLHeadingElement> {}

const DialogTitle = forwardRef<HTMLHeadingElement, DialogTitleProps>(
  ({ className, ...props }, ref) => (
    <h2
      ref={ref}
      className={clsx("text-lg font-semibold text-[var(--text-primary)]", className)}
      {...props}
    />
  )
)
DialogTitle.displayName = "DialogTitle"

export interface DialogDescriptionProps
  extends HTMLAttributes<HTMLParagraphElement> {}

const DialogDescription = forwardRef<
  HTMLParagraphElement,
  DialogDescriptionProps
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={clsx("text-sm text-[var(--text-secondary)]", className)}
    {...props}
  />
))
DialogDescription.displayName = "DialogDescription"

export interface DialogContentProps extends HTMLAttributes<HTMLDivElement> {}

const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={clsx("py-2", className)} {...props} />
  )
)
DialogContent.displayName = "DialogContent"

export interface DialogFooterProps extends HTMLAttributes<HTMLDivElement> {}

const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={clsx(
        "flex items-center justify-end gap-2 mt-6 pt-4 border-t border-[var(--border-color)]",
        className
      )}
      {...props}
    />
  )
)
DialogFooter.displayName = "DialogFooter"

export {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogContent,
  DialogFooter,
}
