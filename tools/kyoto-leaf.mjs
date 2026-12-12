// Build a repeatable gilded surface for the Kinkaku. The sheet size follows
// modern workshop practice as an analogue. See research/kyoto.md.
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'

const cells = 12
const size = 768
const wrap = (i, n) => (i % n + n) % n
const mix = (a, b, k) => a + k * (b - a)
const smooth = x => x * x * (3 - 2 * x)
const clamp = x => Math.max(0, Math.min(1, x))
const byte = x => Math.round(Math.max(0, Math.min(255, x)))
const index = (i, j) => wrap(i, size) + size * wrap(j, size)
let seed = 1485
const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)

function field(n) {
  const values = Float32Array.from({ length: n * n }, () => random() * 2 - 1)
  const at = (x, y) => values[wrap(x, n) + n * wrap(y, n)]
  return (x, y, square = false) => {
    const u = x * n / size, v = y * n / size, i = Math.floor(u), j = Math.floor(v)
    if (square) return at(i, j)
    const s = smooth(u - i), t = smooth(v - j)
    return mix(mix(at(i, j), at(i + 1, j), s), mix(at(i, j + 1), at(i + 1, j + 1), s), t)
  }
}

const sheets = field(cells)
const [a, b, c, d, e, f] = [4, 11, 24, 51, 139, 280].map(field)
const diffuse = Buffer.alloc(size * size * 3)
const normals = Buffer.alloc(size * size * 3)
const relief = new Float32Array(size * size)
const pitch = size / cells
for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
  const i = index(x, y)
  const u = x + 1.14 * b(x, y) + .47 * c(x, y) + .3 * d(x, y)
  const v = y + .96 * b(y, x) + .42 * c(y, x) + .3 * d(y, x)
  const grain = random() - .5, leaf = sheets(u, v, true)
  const edge = Math.min(Math.abs(wrap(u + pitch / 2, pitch) - pitch / 2),
    Math.abs(wrap(v + pitch / 2, pitch) - pitch / 2))
  const crease = Math.exp(-edge * edge / .73)
  const wave = a(x, y), ripple = c(x, y), fold = d(x, y), fibre = e(x, y), speck = f(x, y)
  // Patchy losses expose dark lacquer mainly along tiny creases and joints.
  const exposed = clamp((.27 * wave + .27 * ripple + .35 * fold + .39 * fibre
    + .30 * speck + .32 * grain + .26 * crease - .79) * 5.2)
  const base = 236 + 9 * leaf + 7 * wave + 6 * ripple + 5 * fold + 5 * fibre
    + 7 * speck + 12 * grain - 24 * crease
  for (let k = 0; k < 3; k++) diffuse[3 * i + k] = byte(mix(base, 49 - k * 5, exposed))
  relief[i] = 1.6 * b(x, y) + .31 * leaf + .5 * ripple + .26 * fold + .114 * fibre
    + .046 * speck + .049 * grain + .17 * crease - .14 * exposed
}
for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
  const i = index(x, y)
  const dx = .5 * (relief[index(x - 1, y)] - relief[index(x + 1, y)])
  const dy = .5 * (relief[index(x, y + 1)] - relief[index(x, y - 1)])
  const inv = 127 / Math.hypot(dx, dy, 1)
  normals[3 * i] = byte(128 + inv * dx)
  normals[3 * i + 1] = byte(128 + inv * dy)
  normals[3 * i + 2] = byte(128 + inv)
}
mkdirSync('public/textures', { recursive: true })
for (const [name, data] of [['gold', diffuse], ['gold-n', normals]]) {
  const out = await sharp(data, { raw: { width: size, height: size, channels: 3 } })
    .webp({ quality: 86, smartSubsample: true }).toFile('public/textures/' + name + '.webp')
  console.log(name, out.size, 'bytes')
}
