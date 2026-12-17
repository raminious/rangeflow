import clsx from 'clsx'
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { clamp } from '../../utils/clamp'

interface Props {
  trigger: ReactNode
  children: ReactNode
  onClose?: () => void
  sideOffset?: number
}

const VIEWPORT_PADDING = 8

// Start-aligned below the trigger; flips above when it does not fit below and there is more room above.
// shortcut: only flips vertically and clamps horizontally (no Floating UI shift/size), upgrade if content gets clipped.
function place(trigger: HTMLElement, popover: HTMLElement, offset: number) {
  const anchor = trigger.getBoundingClientRect()
  // offset* is the layout size; getBoundingClientRect would include the open animation's scale.
  const { offsetWidth: width, offsetHeight: height } = popover
  const fitsBelow = anchor.bottom + offset + height <= window.innerHeight - VIEWPORT_PADDING
  const flip = !fitsBelow && anchor.top > window.innerHeight - anchor.bottom
  const maxLeft = Math.max(window.innerWidth - width - VIEWPORT_PADDING, VIEWPORT_PADDING)

  popover.style.top = `${flip ? anchor.top - offset - height : anchor.bottom + offset}px`
  popover.style.left = `${clamp(anchor.left, VIEWPORT_PADDING, maxLeft)}px`
  popover.style.transformOrigin = flip ? 'bottom left' : 'top left'
}

// Native popover: top layer, light dismiss (outside click, Escape) and focus return come from the browser.
export function Popover({ trigger, children, onClose, sideOffset = 6 }: Props) {
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const popoverRef = useRef<HTMLDivElement | null>(null)
  const onCloseRef = useRef(onClose)
  const [open, setOpen] = useState(false)

  useLayoutEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const triggerEl = triggerRef.current!
    const popoverEl = popoverRef.current!

    // Makes the trigger the popover's invoker: it toggles it and is exempt from light dismiss.
    triggerEl.popoverTargetElement = popoverEl

    const onBeforeToggle = (event: Event) => {
      if ((event as ToggleEvent).newState === 'open') {
        // Mount the content before the popover is shown, so it never paints empty.
        flushSync(() => setOpen(true))
        place(triggerEl, popoverEl, sideOffset)
      }
    }

    const onToggle = (event: Event) => {
      if ((event as ToggleEvent).newState === 'open') {
        // Now visible: re-place with the real size (flip/clamp).
        place(triggerEl, popoverEl, sideOffset)
      } else {
        setOpen(false)
        onCloseRef.current?.()
      }
    }

    popoverEl.addEventListener('beforetoggle', onBeforeToggle)
    popoverEl.addEventListener('toggle', onToggle)

    return () => {
      popoverEl.removeEventListener('beforetoggle', onBeforeToggle)
      popoverEl.removeEventListener('toggle', onToggle)
    }
  }, [sideOffset])

  useEffect(() => {
    if (!open) {
      return
    }

    const popoverEl = popoverRef.current!
    const update = () => place(triggerRef.current!, popoverEl, sideOffset)
    // The calendar's height changes with the month shown (5 or 6 week rows).
    const resizeObserver = new ResizeObserver(update)

    resizeObserver.observe(popoverEl)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open, sideOffset])

  return (
    <>
      <button ref={triggerRef} aria-haspopup="dialog" className="cursor-pointer" type="button">
        {trigger}
      </button>
      <div
        ref={popoverRef}
        popover="auto"
        role="dialog"
        className={clsx(
          'rangeflow-date-picker-portal rangeflow-popover fixed inset-auto m-0 overflow-visible',
          'rounded-lg border border-(--rangeflow-border) bg-(--rangeflow-bg) p-2 text-(--rangeflow-text) shadow-md shadow-(color:--rangeflow-shadow-color) backdrop-blur-[10px] outline-none'
        )}
      >
        {open ? children : null}
      </div>
    </>
  )
}
