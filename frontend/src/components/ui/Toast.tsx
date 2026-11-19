import {
  type HTMLAttributes,
  type ReactNode,
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useState,
} from "react"
import { createPortal } from "react-dom"
import clsx from "clsx"

export interface ToastData {
  id: string
  message: string
  type?: "success" | "error" | "info" | "warning"
  duration?: number
}

interface ToastContextValue {
  toasts: ToastData[]
  addToast: (toast: Omit<ToastData, "id">) => void
  removeToast: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

let toastCounter = 0

function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastData[]>([])

  const addToast = useCallback(
    (toast: Omit<ToastData, "id">) => {
      const id = `toast-${++toastCounter}`
      setToasts((prev) => [...prev, { ...toast, id }])
      const duration = toast.duration ?? 4000
      if (duration > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }, duration)
      }
    },
    []
  )

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  )
}

function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error("useToast must be used within <ToastProvider>")
  return ctx
}

const typeStyles: Record<string, { bg: string; icon: string }> = {
  success: { bg: "#34a853", icon: "✓" },
  error: { bg: "#dc2626", icon: "✕" },
  info: { bg: "var(--accent)", icon: "ℹ" },
  warning: { bg: "#fbbc04", icon: "⚠" },
}

function ToastContainer() {
  const { toasts, removeToast } = useToast()

  if (toasts.length === 0) return null

  return createPortal(
    <div
      className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const st = typeStyles[toast.type || "info"]

        return (
          <div
            key={toast.id}
            role="alert"
            className={clsx(
              "flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-white shadow-lg",
              "animate-slide-left cursor-pointer"
            )}
            style={{ backgroundColor: st.bg }}
            onClick={() => removeToast(toast.id)}
          >
            <span className="flex-shrink-0 text-base leading-none">{st.icon}</span>
            <span className="flex-1">{toast.message}</span>
          </div>
        )
      })}
    </div>,
    document.body
  )
}

export interface ToastContentProps extends HTMLAttributes<HTMLDivElement> {
  message: string
  type?: "success" | "error" | "info" | "warning"
  onClose?: () => void
}

const Toast = forwardRef<HTMLDivElement, ToastContentProps>(
  ({ message, type = "info", onClose, className, ...props }, ref) => {
    const st = typeStyles[type]

    return (
      <div
        ref={ref}
        role="alert"
        className={clsx(
          "flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-white shadow-lg",
          "animate-slide-left",
          className
        )}
        style={{ backgroundColor: st.bg }}
        onClick={onClose}
        {...props}
      >
        <span className="flex-shrink-0 text-base leading-none">{st.icon}</span>
        <span className="flex-1">{message}</span>
      </div>
    )
  }
)
Toast.displayName = "Toast"

export { Toast, ToastProvider, useToast }
export type { ToastContextValue }
