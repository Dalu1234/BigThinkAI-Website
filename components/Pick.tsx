import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

/** A choice inside a sentence. Works like a normal dropdown, keyboard and screen reader too. */
export default function Pick({
  name,
  label,
  options,
}: {
  name: string
  label: string
  options: string[]
}) {
  const id = useId()
  const [chosen, setChosen] = useState(0)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const list = useRef<HTMLUListElement>(null)
  const typed = useRef({ text: '', at: 0 })

  // keep the list on the page when the word sits near the right edge
  useEffect(() => {
    const el = list.current
    if (!open || !el) return
    const over = el.getBoundingClientRect().right - (document.documentElement.clientWidth - 16)
    if (over > 0) el.style.left = `${-over}px`
  }, [open])

  const show = () => {
    setActive(chosen)
    setOpen(true)
  }
  const choose = (i: number) => {
    setChosen(i)
    setOpen(false)
  }

  // the first option after the current one that starts with what was typed
  const jumpTo = (key: string, now: number) => {
    const t = typed.current
    t.text = now - t.at < 600 ? t.text + key.toLowerCase() : key.toLowerCase()
    t.at = now
    const from = open ? active : chosen
    const start = t.text.length > 1 ? from : from + 1
    const order = options.map((_, i) => (start + i) % options.length)
    const hit = order.find((i) => options[i].toLowerCase().startsWith(t.text))
    if (hit === undefined) return
    setActive(hit)
    setOpen(true)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const last = options.length - 1
    if (e.key === 'Tab') {
      if (open) choose(active)
      return
    }
    if (e.key === 'Escape') return setOpen(false)
    if (['Enter', ' ', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault()
      if (e.key === 'Home' || e.key === 'End') {
        setOpen(true)
        return setActive(e.key === 'Home' ? 0 : last)
      }
      if (!open) return show()
      if (e.key === 'ArrowDown') return setActive(Math.min(last, active + 1))
      if (e.key === 'ArrowUp') return setActive(Math.max(0, active - 1))
      return choose(active)
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) jumpTo(e.key, e.timeStamp)
  }

  return (
    <span className="pick">
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        {options[chosen]}
        <svg viewBox="0 0 20 12" aria-hidden="true">
          <path d="M2 2l8 8 8-8" />
        </svg>
      </button>
      <input type="hidden" name={name} value={options[chosen]} />
      <ul id={`${id}-list`} ref={list} role="listbox" aria-label={label} hidden={!open}>
        {options.map((o, i) => (
          <li
            key={o}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === chosen}
            className={i === active ? 'is-active' : undefined}
            onPointerMove={() => setActive(i)}
            onMouseDown={(e) => e.preventDefault()} // keeps focus, so the list stays open for the click
            onClick={() => choose(i)}
          >
            {o}
          </li>
        ))}
      </ul>
    </span>
  )
}
