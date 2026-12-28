/* The heartbeat. HEARTBEAT is the one project about sound, so it is the one that makes any. */
let ac: AudioContext | null = null
let out: GainNode | null = null
let loud = true

export const setSound = (on: boolean) => {
  loud = on
}

export function hush() {
  if (!ac || !out) return
  out.gain.cancelScheduledValues(0)
  out.gain.setValueAtTime(0, ac.currentTime)
}

/** Beats at the given seconds, over a rising hum, cut dead at `stop`. */
export function heartbeat(beats: number[], stop: number) {
  if (!loud || typeof AudioContext === 'undefined') return
  try {
    ac = ac ?? new AudioContext()
    void ac.resume()
    const a = ac
    const z = a.currentTime + 0.03
    const master = a.createGain()
    out = master
    master.gain.value = 0.8
    master.connect(a.createDynamicsCompressor()).connect(a.destination)

    const thump = (at: number, hz: number, volume: number) => {
      const o = a.createOscillator()
      const e = a.createGain()
      o.frequency.setValueAtTime(hz, at)
      o.frequency.exponentialRampToValueAtTime(hz * 0.42, at + 0.16)
      e.gain.setValueAtTime(0.0001, at)
      e.gain.exponentialRampToValueAtTime(volume, at + 0.012)
      e.gain.exponentialRampToValueAtTime(0.0001, at + 0.24)
      o.connect(e).connect(master)
      o.start(at)
      o.stop(at + 0.3)
    }
    beats.forEach((b, i) => {
      const v = 0.45 + (0.5 * i) / beats.length
      thump(z + b, 120, v)
      thump(z + b + Math.min(0.15, 0.05 + 0.1 * (1 - i / beats.length)), 92, v * 0.7)
    })

    const hum = a.createOscillator()
    const low = a.createBiquadFilter()
    const e = a.createGain()
    hum.type = 'sawtooth'
    hum.frequency.setValueAtTime(38, z)
    hum.frequency.exponentialRampToValueAtTime(150, z + stop)
    low.type = 'lowpass'
    low.frequency.value = 420
    e.gain.setValueAtTime(0.0001, z)
    e.gain.exponentialRampToValueAtTime(0.3, z + stop)
    hum.connect(low).connect(e).connect(master)
    hum.start(z)
    hum.stop(z + stop)
    master.gain.setValueAtTime(0.8, z + stop - 0.004)
    master.gain.linearRampToValueAtTime(0, z + stop)
  } catch {
    /* no sound is fine */
  }
}
