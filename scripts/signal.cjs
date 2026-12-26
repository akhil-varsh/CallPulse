// Render the signal sculpture once with Node so the client only paints a texture.
const sharp = require('sharp')
const { sin, cos, PI, sqrt, exp, log } = Math
let seed = 1583
function random() {
  seed = Math.imul(1664525, seed) + 1013904223 >>> 0
  return seed / 4294967296
}
const normal = () => sqrt(-2 * log(1 - random())) * sin(2 * PI * random())
const size = 1600
const density = new Float32Array(size * size)

function point(x, y, radius, weight) {
  x = (x * .375 + .5) * size
  y = (y * .375 + .5) * size
  if (x < 10 || x > size - 10 || y < 10 || y > size - 10) return
  const start = Math.floor(y - radius)
  for (let j = start; j <= y + radius; j++) {
    for (let i = Math.floor(x - radius); i <= x + radius; i++) {
      const d = ((x-i)**2 + (y-j)**2) / (radius*radius)
      if (d < 1) density[j*size+i] += weight * (1-d)
    }
  }
}

for (let line = 0; line < 234; line++) {
  const v = line / 234 * PI * 2
  const phase = random()
  for (let n = 0; n < 2260; n++) {
    const u = (n+phase)/2260 * PI * 2
    const a = v + u * 2 + .52 * sin(3*u + .4) + .28*sin(v*3 + 2*u)
    const cloud = random()
    const spread = .0009 + .04 * cloud**8 + .115 * cloud**45
    const r = .359 + .041*sin(3*u - .3) + .034*cos(4*u+1) + .042*sin(a*2 - u*2)
    const center = .641 + .014*cos(u*3+.8) + .021*sin(5*u)
    const R = center + r*cos(a)
    const z = .13*cos(u*2-.5) + r*sin(a)
    const x = R * cos(u)
    const y = R * sin(u)*.72 + z*.694
    const strength = (.8+.64*sin(v*5+1)+.17*sin(v*8))*(.54 + random()**2)
    point(x*.84 + y*.543 + spread*normal(), -x*.543 + y*.84 + spread*normal(), 1.36+1.6*random()**3 + cloud**12, strength*(.75+cloud))
  }
}
const pixels = Buffer.alloc(size*size*4)
for (let i=0; i<density.length; i++) {
  const d = density[i]
  pixels[i*4] = 255-51*(1-exp(-d*.065))
  pixels[i*4+1] = 30+82*exp(-d*.59)
  pixels[i*4+2] = 4+26*exp(-d*.72)
  pixels[i*4+3] = 255*(1-exp(-d*.78))
}
const art = sharp(pixels, {raw:{width:size,height:size,channels:4}})
art.webp({quality:94,alphaQuality:94}).toFile('public/signal.webp')

