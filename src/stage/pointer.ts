/* Where the cursor is, and how much is going on. */
export const pointer = { x: -999, y: -999, energy: 0 }

export function watchPointer() {
  const move = (e: PointerEvent) => {
    if (pointer.x > -999)
      pointer.energy = Math.min(
        1,
        pointer.energy + Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) / 500,
      )
    pointer.x = e.clientX
    pointer.y = e.clientY
  }
  const scroll = () => (pointer.energy = Math.min(1, pointer.energy + 0.12))
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerdown', move, { passive: true })
  addEventListener('scroll', scroll, { passive: true })
  return () => {
    removeEventListener('pointermove', move)
    removeEventListener('pointerdown', move)
    removeEventListener('scroll', scroll)
  }
}
