// A circular array of lights on a flared tube. Distances are in ring radii.
const { sin, cos, exp, PI } = Math
const columns = 96
const rows = 9

// Reuse small light textures. Defocused lights spread their energy over a wider area.
function light(stops: [number, string][]) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 96
  const ctx = tile.getContext('2d')!
  const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  for (const [at, color] of stops) gradient.addColorStop(at, color)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 96, 96)
  return tile
}

export function createRing(ctx: CanvasRenderingContext2D) {
  const ember = light([[0,'#ff3708'],[.19,'#ff3901ad'],[.48,'#ff320036'],[1,'#ff280000']])
  const gold = light([[0,'#ff8665'],[.19,'#ff512aab'],[.48,'#ff350039'],[1,'#ff340000']])
  const bead = light([[0,'#fffefa'],[.19,'#fff3d5'],[.31,'#ffe8cbdc'],[.46,'#ff83565e'],[1,'#ff380000']])
  const rim = light([[0,'#fff7e8'],[.16,'#ffa080b5'],[.43,'#ff3f3045'],[1,'#ff290000']])
  const haze = light([[0,'#ff360012'],[.39,'#ff320009'],[1,'#ff310000']])

  function stamp(tile: HTMLCanvasElement, x: number, y: number, size: number, intensity: number) {
    ctx.globalAlpha = Math.min(1, intensity)
    ctx.drawImage(tile, x-size/2, y-size/2, size, size)
  }

  return function draw(t: number, pointerX: number, pointerY: number, voice: number, spectrum?: Uint8Array) {
    const half = ctx.canvas.width / 2
    const scale = half * .635
    ctx.setTransform(scale, 0, 0, scale, half, half)
    ctx.clearRect(-2, -2, 4, 4)
    ctx.globalCompositeOperation = 'lighter'

    // Rotate in 3D before perspective projection. The back rows are visible
    // through the centre and compress where the surface turns edge-on.
    const pitch = -.18*cos(t*.49) - .055 + pointerY*.19
    const yaw = .172*sin(t*.49) + .025 + pointerX*.19
    const cx = cos(pitch), sx = sin(pitch), cy = cos(yaw), sy = sin(yaw)
    const breath = 1 + .019*sin(t*1.72) + .043*voice

    for (let i = 0; i < columns; i++) {
      const a = i * 2*PI/columns + t*.105
      const dx = cos(a), dy = sin(a)
      const bin = Math.floor(3 + 76*(.5+.5*sin(a*2+.4)))
      const band = spectrum ? spectrum[bin]/255 : 0
      const wave = .014*sin(3*a-t*1.32) + .006*cos(5*a+t*1.07) + .008*cos(2*a-t*.72)
      const pulse = (.5+.5*cos(a*2-t*1.8))**5
      const spread = .92+.14*sin(3*a+t) + .4*band
      const radius = breath + wave + .05*band
      const depth = .044*sin(2*a+t*.84) + .024*sin(4*a-t)
      const bright = .5+.5*sin(2*a+t*.92)
      const focus = .5+.5*cos(a-1.55-.95*sin(t*.78))

      for (let j = -rows; j <= rows; j++) {
        const u = j/rows
        const r = radius + u*.055 + u*u*.028
        const z = depth + spread*u*(u<0 ? .78 : .35)
        const x = r*dx*cy + z*sy
        const d = z*cy - r*dx*sy
        const y = r*dy*cx - d*sx
        const distance = 4.6/(4.6 - d*cx - r*dy*sx)
        const px = x*distance, py = y*distance
        const energy = exp(-u*u*3.8) * (.70 + .20*pulse + .22*voice)
        const blur = .012 + .082*(1-focus) + .066*Math.abs(u)
        if (j===0) {
          stamp(haze,px,py,.78, .72 + .17*bright)
          stamp(rim,px,py,.21, (.58+.23*bright)*(1-.73*focus**4))
        }
        const hot = u < -.12 || bright > .74
        stamp(hot ? gold : ember, px,py, (.105 + blur)*distance, energy * (.18+.09*bright))
        const sharpness = .12 + .88*focus**2
        stamp(bead,px,py,(.052 + .21*blur)*distance, energy*sharpness*(1.53+.5*pulse))
      }
    }
    ctx.globalAlpha = 1
  }
}