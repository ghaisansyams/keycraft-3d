let ctx = null
let master = null
let noiseBuf = null

function ensure() {
  if (ctx) return ctx
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0.7
  master.connect(ctx.destination)

  const len = Math.floor(ctx.sampleRate * 0.25)
  noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = noiseBuf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  return ctx
}

export function resumeAudio() {
  const c = ensure()
  if (c && c.state === 'suspended') c.resume()
}

export function setMuted(muted) {
  if (master) master.gain.value = muted ? 0 : 0.7
}

/**
 * One keypress. `sw` is a switch profile from config.js; `pitch` detunes the
 * body tone a little per key so repeated presses don't sound like a loop, and
 * `down` picks the louder press vs. the softer release.
 */
export function playKey(sw, pitch = 1, down = true) {
  const c = ensure()
  if (!c) return
  if (c.state === 'suspended') c.resume()

  const t = c.currentTime
  const level = down ? 1 : 0.45
  const out = c.createGain()
  out.gain.value = level
  out.connect(master)

  // Body: the hollow tone of the case + stem bottoming out.
  const osc = c.createOscillator()
  osc.type = 'triangle'
  const f = sw.body * pitch * (down ? 1 : 1.35)
  osc.frequency.setValueAtTime(f * 1.6, t)
  osc.frequency.exponentialRampToValueAtTime(f, t + 0.02)
  const oscGain = c.createGain()
  oscGain.gain.setValueAtTime(0.0001, t)
  oscGain.gain.exponentialRampToValueAtTime(0.5, t + 0.003)
  oscGain.gain.exponentialRampToValueAtTime(0.0001, t + sw.bodyDecay)
  osc.connect(oscGain).connect(out)
  osc.start(t)
  osc.stop(t + sw.bodyDecay + 0.05)

  // Impact: filtered noise burst — the plastic-on-plate transient.
  const noise = c.createBufferSource()
  noise.buffer = noiseBuf
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = sw.noiseFreq * (down ? 1 : 1.5)
  bp.Q.value = sw.noiseQ
  const nGain = c.createGain()
  nGain.gain.setValueAtTime(0.0001, t)
  nGain.gain.exponentialRampToValueAtTime(0.6, t + 0.002)
  nGain.gain.exponentialRampToValueAtTime(0.0001, t + sw.noiseDecay)
  noise.connect(bp).connect(nGain).connect(out)
  noise.start(t)
  noise.stop(t + sw.noiseDecay + 0.05)

  // Click jacket: only clicky/tactile, and only on the downstroke.
  if (sw.click > 0 && down) {
    const cl = c.createBufferSource()
    cl.buffer = noiseBuf
    const hp = c.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 3200
    const cGain = c.createGain()
    cGain.gain.setValueAtTime(sw.click, t)
    cGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.012)
    cl.connect(hp).connect(cGain).connect(out)
    cl.start(t)
    cl.stop(t + 0.06)
  }
}
