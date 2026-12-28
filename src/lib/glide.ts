const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

let current = 0

/** Scroll to a height on the page, smoothly. Scrolling by hand takes over straight away. */
export function glide(to: number, ms = 900) {
  const from = window.scrollY
  const end = Math.max(0, Math.min(to, document.documentElement.scrollHeight - innerHeight))
  const id = ++current
  if (calm() || Math.abs(end - from) < 2) {
    window.scrollTo(0, end)
    return Promise.resolve()
  }
  return new Promise<void>((done) => {
    const stop = () => {
      current++
    }
    addEventListener('wheel', stop, { passive: true, once: true })
    addEventListener('touchstart', stop, { passive: true, once: true })
    const start = performance.now()
    const finish = () => {
      removeEventListener('wheel', stop)
      removeEventListener('touchstart', stop)
      done()
    }
    const step = () => {
      if (id !== current) return finish()
      const t = Math.min(1, (performance.now() - start) / ms)
      const k = t < 0.5 ? 8 * t ** 4 : 1 - (2 - 2 * t) ** 4 / 2
      window.scrollTo(0, from + (end - from) * k)
      if (t < 1) requestAnimationFrame(step)
      else finish()
    }
    requestAnimationFrame(step)
  })
}

/** Jump down to a section of the home page and put its address in the address bar. */
export function goTo(id: string) {
  const section = document.getElementById(id)
  if (!section) return false
  history.replaceState(history.state, '', id === 'top' ? '/' : `/#${id}`)
  section.focus({ preventScroll: true })
  // sections start with a lot of air, so stop with the heading a little below the header
  const air = parseFloat(getComputedStyle(section).paddingTop) - 116
  const y = section.getBoundingClientRect().top + window.scrollY + Math.max(0, air)
  glide(id === 'top' ? 0 : y)
  return true
}
