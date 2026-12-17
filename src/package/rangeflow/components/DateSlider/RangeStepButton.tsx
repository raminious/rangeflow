import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  label: string
  onClick: () => void
}

export function RangeStepButton({ children, label, onClick }: Props) {
  return (
    <button
      aria-label={label}
      className="rangeflow-step-button inline-block shrink-0 cursor-pointer text-(--rangeflow-text) transition-transform duration-150 ease-out select-none hover:scale-110 hover:text-(--rangeflow-text-muted) focus-visible:outline-2 focus-visible:outline-(--rangeflow-ring)"
      type="button"
      onClick={onClick}
    >
      {children}
    </button>
  )
}
