export type Origin = { left: number; top: number; width: number; height: number }

/** A takeover is drawn from its clock alone, so skipping is just moving the clock. */
export type Takeover = {
  /** When the screen is fully covered and the page underneath can change, in seconds. */
  swapAt: number
  duration: number
  /** Above 1 is slower, below 1 is faster. */
  pace?: number
  draw: (t: number, dt: number, now: number) => void
  /** Anything to stop when someone skips, such as sound. */
  stop?: () => void
}

/** What stays behind on a page. Called every frame while nothing else is playing. */
export type Resident = (dt: number, now: number) => void
