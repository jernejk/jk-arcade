// Tiny pitched transients. No recordings or external requests.
let context
export function unlock() {
  if (!window.AudioContext) return
  context ??= new AudioContext()
  if (context.state === 'suspended') context.resume().catch(() => {})
}
export function note(hz, duration, end = hz, delay = 0, gain = 0.13, wave = 'sine') {
  if (!context || context.state !== 'running') return
  const tone = context.createOscillator()
  const amp = context.createGain()
  const now = context.currentTime + delay
  tone.type = wave
  tone.frequency.setValueAtTime(hz, now)
  tone.frequency.exponentialRampToValueAtTime(end, now + duration)
  amp.gain.setValueAtTime(0.001, now)
  amp.gain.exponentialRampToValueAtTime(gain, now + 0.008)
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  tone.connect(amp).connect(context.destination)
  tone.start(now)
  tone.stop(now + duration)
}
export function chime(n, delay = 0) {
  const pitch = [523, 659, 784, 988, 1046, 1319][n % 6]
  note(pitch, 0.5, pitch, delay)
  note(pitch * 2.01, 0.18, pitch * 2, delay, 0.05)
}
