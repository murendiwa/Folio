import { drawLabel } from './label'
import { fragment, vertex } from './shader'

// Where the camera stands in each part of the page. `off` moves the record on screen,
// `elev` is the height of the camera (1.57 looks straight down), `light` is overall brightness.
const WIDE = {
  hero: { elev: 0.5, dist: 1.75, x: 0.72, y: -0.2, roll: -0.22, light: 1.15 },
  story: { elev: 0.16, dist: 1.5, x: 0.5, y: -1.2, roll: 0.1, light: 0.6 },
  work: { elev: 1.3, dist: 2.05, x: -0.92, y: 0, roll: 0.12, light: 1 },
  model: { elev: 0.7, dist: 2.3, x: 1.55, y: 0.55, roll: 0.25, light: 0.55 },
  writing: { elev: 0.28, dist: 1.25, x: 1.3, y: -0.7, roll: 0.3, light: 0.4 },
  credits: { elev: 0.9, dist: 2.2, x: -1.75, y: 0.1, roll: 0.3, light: 0.5 },
  contact: { elev: 0.78, dist: 1.02, x: 1.02, y: -0.2, roll: -0.35, light: 1.05 },
}
const TALL = {
  hero: { elev: 0.62, dist: 1.6, x: 0.35, y: 0.85, roll: -0.25, light: 1.15 },
  story: { elev: 0.16, dist: 1.5, x: 0.3, y: -2.6, roll: 0.1, light: 0.5 },
  work: { elev: 1.25, dist: 2.1, x: 0, y: 1.2, roll: 0.1, light: 0.26 },
  model: { elev: 0.7, dist: 2.3, x: 0.9, y: 1.5, roll: 0.25, light: 0.4 },
  writing: { elev: 0.28, dist: 1.4, x: 0.8, y: -2.2, roll: 0.3, light: 0.35 },
  credits: { elev: 0.95, dist: 2.4, x: -1.3, y: 0, roll: 0.3, light: 0.3 },
  contact: { elev: 0.8, dist: 1.15, x: 0.3, y: 1.35, roll: -0.35, light: 0.95 },
}
const KEYS = ['elev', 'dist', 'x', 'y', 'roll', 'light']

const smooth = (t) => t * t * (3 - 2 * t)
const clamp = (v) => Math.min(1, Math.max(0, v))

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
  return shader
}

/**
 * Runs the record behind the page. Scenes are elements with `data-scene`, tracks are elements
 * with `data-track`. Returns a function that stops everything, or null without WebGL 2.
 */
export function startRecord(canvas, label, tracks) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' })
  if (!gl) return null

  const program = gl.createProgram()
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertex))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment))
  gl.linkProgram(program)
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  const u = (name) => gl.getUniformLocation(program, name)
  const loc = Object.fromEntries(
    ['uRes', 'uOff', 'uKey', 'uElev', 'uDist', 'uRoll', 'uSpin', 'uTrack', 'uTrackOn', 'uTracks', 'uLight', 'uTime'].map((n) => [n, u(n)]),
  )
  gl.uniform1f(loc.uTracks, tracks)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([26, 86, 240, 255]))
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)

  const still = window.matchMedia('(prefers-reduced-motion: reduce)')
  const scenes = [...document.querySelectorAll('[data-scene]')]
  const items = [...document.querySelectorAll('[data-track]')]
  let now = null
  let track = 0
  let trackOn = 0
  let spin = 0.5
  let raf = 0
  let last = 0
  let stopped = false
  let quality = 1.5 // pixels drawn per CSS pixel, at most. Lowered when frames come slowly
  let slow = 0
  const pointer = { x: 0, y: 0 }
  const lamp = { x: 0, y: 0 }

  drawLabel(label).then((picture) => {
    if (stopped) return
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    wake()
  })

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, quality)
    canvas.width = Math.round(canvas.clientWidth * dpr)
    canvas.height = Math.round(canvas.clientHeight * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
    wake()
  }

  /** The camera for this scroll position. It travels while the next scene slides in. */
  const target = () => {
    const vh = window.innerHeight
    const poses = window.innerWidth > window.innerHeight * 0.95 && window.innerWidth > 800 ? WIDE : TALL
    let pose = poses[scenes[0].dataset.scene]
    for (const scene of scenes.slice(1)) {
      const top = scene.getBoundingClientRect().top
      const raw = clamp((vh - top) / vh)
      const t = still.matches ? Math.round(raw) : smooth(raw)
      const next = poses[scene.dataset.scene]
      pose = Object.fromEntries(KEYS.map((k) => [k, pose[k] + (next[k] - pose[k]) * t]))
    }
    return pose
  }

  const reading = () => {
    const middle = window.innerHeight * 0.5
    return items.findIndex((el) => {
      const box = el.getBoundingClientRect()
      return box.top <= middle && box.bottom > middle
    })
  }

  const frame = (time) => {
    raf = 0
    // A run of slow frames means the device is struggling, so draw fewer pixels
    if (!still.matches && last && time - last < 400) slow = Math.max(0, slow + (time - last > 26 ? 1 : -1))
    if (slow > 30 && quality > 0.5) {
      quality = Math.max(0.5, Math.min(quality, window.devicePixelRatio || 1) * 0.7)
      slow = 0
      resize()
    }
    const dt = Math.min((time - last) / 1000 || 0.016, 0.05)
    last = time
    const goal = target()
    const ease = still.matches || !now ? 1 : 1 - Math.exp(-7 * dt)
    now = now ? Object.fromEntries(KEYS.map((k) => [k, now[k] + (goal[k] - now[k]) * ease])) : goal
    const active = reading()
    if (active >= 0) track += (active - track) * (trackOn < 0.05 ? 1 : ease)
    trackOn += ((active >= 0 ? 1 : 0) - trackOn) * ease
    lamp.x += (pointer.x - lamp.x) * ease * 0.5
    lamp.y += (pointer.y - lamp.y) * ease * 0.5
    if (!still.matches) spin += dt * 0.35

    gl.uniform2f(loc.uRes, canvas.width, canvas.height)
    gl.uniform2f(loc.uOff, now.x, now.y)
    gl.uniform2f(loc.uKey, 0.9 + lamp.x * 1.3, -1.1 + lamp.y * 1.1)
    gl.uniform1f(loc.uElev, now.elev)
    gl.uniform1f(loc.uDist, now.dist)
    gl.uniform1f(loc.uRoll, now.roll)
    gl.uniform1f(loc.uSpin, spin)
    gl.uniform1f(loc.uTrack, track)
    gl.uniform1f(loc.uTrackOn, trackOn)
    gl.uniform1f(loc.uTime, still.matches ? 0 : time / 1000)
    gl.uniform1f(loc.uLight, now.light)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!still.matches) wake()
  }

  function wake() {
    if (!raf && !stopped && !document.hidden) raf = requestAnimationFrame(frame)
  }
  const onMove = (e) => {
    if (still.matches || e.pointerType !== 'mouse') return
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
  }

  const sized = new ResizeObserver(resize)
  sized.observe(canvas)
  resize()
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('scroll', wake, { passive: true })
  document.addEventListener('visibilitychange', wake)
  still.addEventListener('change', wake)
  return () => {
    stopped = true
    cancelAnimationFrame(raf)
    sized.disconnect()
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('scroll', wake)
    document.removeEventListener('visibilitychange', wake)
    still.removeEventListener('change', wake)
  }
}
