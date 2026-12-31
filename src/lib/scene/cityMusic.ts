/** An original Afrobeats-style loop with street sounds, played by the device itself. No recording, so nothing to license. */
const BEAT = 60 / 106
const STEP = BEAT / 4
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12)

/** A minor, F, C, G: one bar each. */
const BARS = [
  { bass: 45, chord: [57, 60, 64, 67] },
  { bass: 41, chord: [57, 60, 65, 69] },
  { bass: 48, chord: [55, 60, 64, 67] },
  { bass: 43, chord: [55, 59, 62, 67] },
]
const KICK = [0, 6, 8, 14]
const RIM = [3, 6, 10, 12]
const BASS = [[0, 0], [3, 0], [6, 7], [10, 12], [14, 7]]
const KEYS = [2, 5, 10, 13]
/** Guitar-like phrase over four bars: step to note. */
const TUNE: Record<number, number> = { 0: 76, 3: 74, 6: 72, 10: 74, 12: 76, 18: 77, 21: 76, 24: 72, 34: 79, 37: 76, 40: 74, 44: 72, 50: 74, 53: 71, 56: 67, 60: 71 }

export function createCityMusic() {
  const audio = new AudioContext()
  const master = audio.createGain()
  master.gain.value = 0
  const squeeze = audio.createDynamicsCompressor()
  master.connect(squeeze).connect(audio.destination)
  const echo = audio.createDelay(1)
  echo.delayTime.value = STEP * 3
  const again = audio.createGain()
  again.gain.value = 0.28
  echo.connect(again).connect(echo)
  echo.connect(master)

  const noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

  const fade = (at: number, loud: number, length: number) => {
    const g = audio.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(loud, at + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, at + length)
    g.connect(master)
    return g
  }
  const play = (at: number, note: number, type: OscillatorType, loud: number, length: number, wet = false) => {
    const o = audio.createOscillator()
    o.type = type
    o.frequency.value = hz(note)
    const g = fade(at, loud, length)
    if (wet) g.connect(echo)
    o.connect(g)
    o.start(at)
    o.stop(at + length)
  }
  const hit = (at: number, pitch: number, loud: number, length: number) => {
    const s = audio.createBufferSource()
    s.buffer = noise
    const f = audio.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = pitch
    f.Q.value = 1.4
    s.connect(f).connect(fade(at, loud, length))
    s.start(at, Math.random() * 0.5)
    s.stop(at + length)
  }
  const kick = (at: number) => {
    const o = audio.createOscillator()
    o.frequency.setValueAtTime(130, at)
    o.frequency.exponentialRampToValueAtTime(46, at + 0.12)
    o.connect(fade(at, 0.8, 0.26))
    o.start(at)
    o.stop(at + 0.27)
  }

  // Far-off traffic under the music
  const street = audio.createBufferSource()
  street.buffer = noise
  street.loop = true
  const low = audio.createBiquadFilter()
  low.type = 'lowpass'
  low.frequency.value = 240
  const hush = audio.createGain()
  hush.gain.value = 0.22
  street.connect(low).connect(hush).connect(master)
  street.start()

  const sound = (step: number, at: number) => {
    const inBar = step % 16
    const bar = BARS[Math.floor(step / 16) % 4]
    if (KICK.includes(inBar)) kick(at)
    if (RIM.includes(inBar)) hit(at, 1900, 0.4, 0.07)
    if (inBar === 4 || inBar === 12) hit(at, 1100, 0.34, 0.14)
    hit(at, 7200, inBar % 4 === 2 ? 0.16 : 0.08, 0.05)
    for (const [when, up] of BASS) if (when === inBar) play(at, bar.bass - 12 + up, 'triangle', 0.5, STEP * 2.4)
    if (KEYS.includes(inBar)) for (const n of bar.chord) play(at, n, 'sine', 0.085, STEP * 2)
    const tune = TUNE[step % 64]
    // The tune rests every other time round.
    if (tune && step % 128 < 64) play(at, tune, 'triangle', 0.17, STEP * 3, true)
    // A friendly keke horn in the distance
    if (step % 256 === 118) { play(at, 71, 'square', 0.025, 0.14); play(at + 0.2, 71, 'square', 0.025, 0.24) }
  }

  let on = false
  let step = 0
  let next = 0
  const timer = setInterval(() => {
    if (!on || audio.state !== 'running') return
    // After a pause, carry on from now instead of rushing to catch up.
    if (next < audio.currentTime) next = audio.currentTime + 0.05
    while (next < audio.currentTime + 0.25) {
      sound(step, next)
      // A little swing
      next += STEP * (step % 2 ? 0.92 : 1.08)
      step++
    }
  }, 60)
  const sleep = () => void (document.hidden ? audio.suspend() : audio.resume())
  document.addEventListener('visibilitychange', sleep)

  return {
    set(play: boolean) {
      on = play
      if (play) void audio.resume()
      master.gain.setTargetAtTime(play ? 0.5 : 0, audio.currentTime, 0.2)
    },
    dispose() {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', sleep)
      void audio.close()
    },
  }
}
