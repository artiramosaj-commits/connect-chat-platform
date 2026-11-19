import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react"
import { createPortal } from "react-dom"
import clsx from "clsx"

export interface TooltipProps {
  content: ReactNode
  children: ReactNode
  delay?: number
}

const Tooltip = ({ content, children, delay = 300 }: TooltipProps) => {
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const triggerRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout>>()

  const show = useCallback(() => {
    timerRef.current = setTimeout(() => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect()
        setPosition({
          top: rect.top - 8,
          left: rect.left + rect.width / 2,
        })
        setVisible(true)
      }
    }, delay)
  }, [delay])

  const hide = useCallback(() => {
    clearTimeout(timerRef.current)
    setVisible(false)
  }, [])

  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  return (
    <div
      ref={triggerRef}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      className="inline-flex"
    >
      {children}
      {visible &&
        createPortal(
          <div
            role="tooltip"
            className={clsx(
              "pointer-events-none z-50 rounded-md px-2.5 py-1.5 text-xs whitespace-nowrap shadow-sm",
              "animate-fade-in"
            )}
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              transform: "translate(-50%, -100%)",
              backgroundColor: "var(--text-primary)",
              color: "var(--bg-primary)",
            }}
          >
            {content}
            <div
              style={{
                position: "absolute",
                bottom: -4,
                left: "50%",
                transform: "translateX(-50%) rotate(45deg)",
                width: 8,
                height: 8,
                backgroundColor: "var(--text-primary)",
              }}
            />
          </div>,
          document.body
        )}
    </div>
  )
}

Tooltip.displayName = "Tooltip"

export { Tooltip }
