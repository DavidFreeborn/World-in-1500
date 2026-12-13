// The Golden Pavilion of Rokuon-ji. See research/kyoto.md for survey sheets,
// dating, changes of fabric and the scope of the Miyakami interpretation.
import * as THREE from 'three'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const east = V(1, 0, 0), up = V(0, 1, 0)
const tau = 2 * Math.PI
const mix = (a, b, t) => a + t * (b - a)
const series = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n))

// Draw all the joinery directly into material batches. The long UV axis of
// each beam follows its grain, even on the diagonal hips of the curved roofs.
function workshop() {
  const batches = new Map()
  let seed = 1398
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296)
  function batch(m) {
    if (!batches.has(m)) batches.set(m, { p: [], uv: [], indices: [] })
    return batches.get(m)
  }
  function facet(m, a, b, c, d, u = 0, v = 0, project = null) {
    const { p, uv, indices } = batch(m), start = p.length / 3
    const w = a.distanceTo(b), h = a.distanceTo(d || c)
    p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
    uv.push(u, v, u + w, v, u + (d ? w : w / 2), v + h)
    indices.push(start, start + 1, start + 2)
    if (d) {
      p.push(d.x, d.y, d.z)
      uv.push(u, v + h)
      indices.push(start, start + 2, start + 3)
    }
    if (project) {
      for (const [i, point] of (d ? [a, b, c, d] : [a, b, c]).entries()) {
        const [x, y] = project(point)
        uv[(start + i) * 2] = x
        uv[(start + i) * 2 + 1] = y
      }
    }
  }
  function join(m, ring1, ring2, u = 0, v = 0) {
    for (let i = 0; i < ring1.length; i++) {
      const next = (i + 1) % ring1.length
      facet(m, ring1[i], ring1[next], ring2[next], ring2[i], u, v)
      u += ring1[i].distanceTo(ring1[next])
    }
  }
  // Unwrap each stone about its vertical axis. Hide the texture seam on
  // the landward side and share vertices across the weather-rounded edges.
  function foundation(m, levels, eastBank) {
    const { p, uv, indices } = batch(m)
    const start = p.length / 3, count = levels[0].length
    const seam = Math.round(count * (eastBank ? (levels[0][0].x > 0 ? .5 : 0) : .25))
    const stride = count + 1
    let v = 0
    levels.forEach((ring, i) => {
      let u = 0
      if (i) v += ring[seam].distanceTo(levels[i-1][seam])
      for (let j = 0; j <= count; j++) {
        const k = (seam + j) % count
        const { x, y, z } = ring[k]
        if (j) u += levels[1][k].distanceTo(levels[1][(k + count - 1) % count])
        p.push(x, y, z)
        uv.push(u, v)
        if (!i || !j) continue
        const a = start + (i - 1) * stride + j - 1, b = a + 1
        indices.push(a, b, b + stride, a, b + stride, a + stride)
      }
    })
    const top = start + (levels.length - 1) * stride
    for (let k = 1; k < count - 1; k++) indices.push(top, top + k, top + k + 1)
  }
  function cap(m, ring) {
    const { p, uv, indices } = batch(m), start = p.length / 3
    const u = ring[1].clone().sub(ring[0]).normalize()
    const v = ring[ring.length - 1].clone().sub(ring[0]).normalize()
    ring.forEach((point, i) => {
      p.push(point.x, point.y, point.z)
      const dp = point.clone().sub(ring[0])
      uv.push(dp.dot(u), dp.dot(v))
      if (i >= 2) indices.push(start, start + i - 1, start + i)
    })
  }
  function beam(m, a, b, w, h, bevel = 0, open = false, crossGrain = false) {
    const axis = b.clone().sub(a).normalize()
    const z = axis.clone().cross(Math.abs(axis.y) > .9999 ? east : up).normalize()
    const y = z.clone().cross(axis)
    const r = Math.min(bevel, h * .32, w * .32), W = w / 2, H = h / 2
    const shape = r ? [
      [-H + r, -W], [H - r, -W], [H, -W + r], [H, W - r],
      [H - r, W], [-H + r, W], [-H, W - r], [-H, -W + r]
    ] : [[-H, -W], [H, -W], [H, W], [-H, W]]
    const end = point => shape.map(([dy, dz]) => point.clone().addScaledVector(y, dy).addScaledVector(z, dz))
    const s = end(a), t = end(b)
    let u = rand() * 2, v = rand() * 2
    for (let i = 0; i < s.length; i++) {
      const j = (i + 1) % s.length
      if (crossGrain) facet(m, s[i], s[j], t[j], t[i], u, v)
      else facet(m, s[j], t[j], t[i], s[i], u, v)
      v += s[i].distanceTo(s[j])
    }
    if (!open) {
      cap(m, t)
      cap(m, s.reverse())
    }
  }
  function box(m, x, y, z, w, h, d, bevel = 0) {
    if (w >= h && w >= d) beam(m, V(x - w / 2, y, z), V(x + w / 2, y, z), d, h, bevel)
    else if (h >= d) beam(m, V(x, y - h / 2, z), V(x, y + h / 2, z), d, w, bevel)
    else beam(m, V(x, y, z - d / 2), V(x, y, z + d / 2), w, h, bevel)
  }
  function spindle(m, profile, sides = 10) {
    let prev, dist = 0
    const { p, uv, indices } = batch(m)
    const smooth = sides >= 12
    for (const [x, y, z, rx, rz = rx] of profile) {
      const ring = Array.from({ length: sides }, (_, i) => {
        const a = tau * i / sides
        return V(x + Math.cos(a) * rx, y, z - Math.sin(a) * rz)
      })
      if (!prev) cap(m, [...ring].reverse())
      if (smooth) {
        const k = p.length / 3
        if (prev) dist += Math.abs(y - prev[0].y)
        for (let i = 0; i <= sides; i++) {
          const v = ring[i % sides]
          p.push(v.x, v.y, v.z)
          uv.push(i / sides * .61, dist)
          if (i && prev) {
            const a = k + i, b = a - sides - 1
            indices.push(b - 1, b, a, b - 1, a, a - 1)
          }
        }
      } else if (prev) {
        join(m, prev, ring, 0, dist)
        dist += Math.abs(y - prev[0].y)
      }
      prev = ring
    }
    cap(m, prev)
  }
  function finish() {
    const group = new THREE.Group()
    for (const [material, { p, uv, indices }] of batches) {
      const g = new THREE.BufferGeometry()
      g.setIndex(indices)
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
      g.computeVertexNormals()
      const mesh = new THREE.Mesh(g, material)
      mesh.castShadow = mesh.receiveShadow = true
      group.add(mesh)
    }
    return group
  }
  return { rand, facet, beam, box, spindle, foundation, finish }
}

export function build({ mat, variant }) {
  const shifted = variant === 'miyakami'
  const { rand, facet, beam, box, spindle, foundation, finish } = workshop()
  const timber = mat('wood', 0x875d41, 1.6)
  const honey = mat('wood', 0xa77a54, 1.6)
  const cedar = mat('wood', 0x674533, 1.6)
  const teak = mat('wood', 0x4c3428, 1.6)
  const dark = mat('wood', 0x231912, 1.6)
  const black = mat('wood', 0x3f3530, 2, { roughness: .44 })
  const iron = mat('bronze', 0x503e30, .8)
  const golden = mat('gold', 0xffd05c, 1.308, { roughness: .32, metalness: .61 })
  const gilt = mat('gold', 0xffe580, 1.308, { roughness: .255, metalness: .71 })
  const ochre = mat('gold', 0xeaae52, 1.308, { roughness: .41, metalness: .59 })
  const shadow = mat('wood', 0x110d0b, 2)
  const paper = mat('plaster', 0xefe6ce, 2)
  const stone = [0x6f7574, 0x525856, 0x85827b].map(c => mat('stone', c, 1.1))
  const bark = [0x7a6b5b, 0x695d50, 0x756555].map(c => mat('wood', c, .83))
  const barkEdge = mat('wood', 0x44392e, .76)
  const mid = shifted ? black : golden, midTrim = shifted ? black : gilt
  const midShade = shifted ? dark : ochre, topRail = shifted ? black : golden

  // The centre lines come from the published measurements of the lost
  // structure. The conspicuously wider second bay is in the western room.
  const W = 5.8495, D = 4.254, T = 2.736
  const X = [-W, -3.7225, -.5315, 1.5955, 3.7225, W]
  const Z = [-D, -2.127, 0, 2.127, D]
  const U = [-T, -.912, .912, T]
  const tx = shifted ? (X[0] + X[3]) / 2 : 0
  const deck = .72, middle = 4.05, upper = 8.06
  const ext = .965, rimX = W + ext, rimZ = D + ext

  // Local coordinates in each elevation. The four facades face south, east,
  // north and west, in that order. Wall depth increases towards the viewer.
  function side(index, origin = 0) {
    const at = (x, y, d) => [
      () => V(origin + x, y, d), () => V(origin + d, y, -x),
      () => V(origin - x, y, -d), () => V(origin - d, y, x)
    ][index]()
    function block(m, x, y, d, w, h, z, bevel) {
      const p = at(x, y, d)
      box(m, p.x, p.y, p.z, index % 2 ? z : w, h, index % 2 ? w : z, bevel)
    }
    function line(m, a, b, width, height, bevel = 0, open = false) {
      beam(m, at(...a), at(...b), width, height, bevel, open)
    }
    return { at, block, line }
  }

  // Low stone bank, individual foundation pads and posts below the veranda.
  function rock(x, y, z, w, h, d) {
    const c = stone[Math.floor(rand() * stone.length)], n = 13 + Math.floor(rand() * 6)
    const phase = rand() * tau, split = .64 + rand() * .33
    const base = Array.from({ length: n }, (_, i) => {
      const a = (i + rand() * .37) * tau / n
      const r = Math.min(1 + .092 * Math.sin(3 * a + phase), split / Math.max(.1, Math.cos(a - phase)))
      return [Math.cos(a) * r * (.86 + rand() * .19), -Math.sin(a) * r * (.84 + rand() * .21)]
    })
    const sx = (rand() - .5) * .38, sz = (rand() - .5) * .41
    const layers = [[-.62,.91],[-.15,1.04],[.057,.99],[.248,.94],[.401,.86],[.539,.62],[.604,.38],[.63,.16]]
    const levels = layers.map(([height, r]) =>
      base.map(([a, b]) => V(x + w * (a * r * (.91 + rand() * .16) + sx * height),
        y + h * (height + (rand() * .069 + sx * b * .39) * r),
        z + d * (b * r * (.9 + rand() * .185) + sz * height))))
    foundation(c, levels, Math.abs(x) > 6 && Math.abs(z) < 4.28)
  }
  box(stone[1], 0, -.28, 0, 12.36, .745, 9.18)
  for (const x of series(-6.08, 6.08, 12)) rock(x, -.18, 4.60, .73 + rand() * .24, .75 + rand() * .37, .46 + rand() * .25)
  for (const x of series(-5.87, 5.87, 18)) {
    const extent = .29 + .19 * rand()
    rock(x, -.203, 4.92 + .143 * rand(), extent, .33 + rand() * .28, extent * .78)
  }
  for (const s of [-1, 1]) {
    for (const z of series(-4.2, 4.25, 10)) rock(s * 6.09, -.15, z, .49, .72 + rand() * .31, .62)
    for (const z of [-rimZ, -2.13, 0, 2.13, rimZ]) {
      rock(s * (rimX - .10), -.28, z, .56, 1.04, .48)
      box(cedar, s * (rimX - .1), .37, z, .164, .55, .164, .015)
    }
    for (const x of X.slice(1, -1)) {
      rock(x, -.28, s * (rimZ - .1), .48, 1.0, .38)
      box(teak, x, .36, s * (rimZ - .1), .16, .58, .16, .012)
    }
  }
  // A planked deck with narrow joints. The front aisle of the first storey
  // is open. On the second it returns only in front of the western room.
  function floor(y, hx, hz, ox, colour, trim, divisions) {
    box(dark, ox, y - .16, 0, hx * 2 - .06, .16, hz * 2 - .06)
    for (let i = 0; i < divisions; i++) {
      const d = hz * 2 / divisions
      box(colour, ox, y - .042, -hz + (i + .5) * d, hx * 2, .084, d - .006, .003)
    }
    for (let s = 0; s < 4; s++) {
      const { block } = side(s, ox), length = 2 * (s % 2 ? hz : hx), offset = s % 2 ? hx : hz
      block(trim, 0, y - .145, offset - .04, length, .13, .125, .014)
      block(trim, 0, y - .225, offset - .116, length - .1, .051, .09)
      block(cedar, 0, y - .266, offset - .5, length - .8, .081, .15)
    }
  }
  floor(deck, rimX, rimZ, 0, honey, timber, 46)
  floor(middle, 7.03, 5.43, 0, black, mid, 48)
  floor(upper, 3.84, 3.84, tx, black, topRail, 35)
  for (const x of X) {
    box(teak, x, .34, 0, .172, .46, 2 * D + .07, .016)
    box(cedar, x, 3.63, 0, .184, .405, 2 * D, .018)
  }
  for (const z of Z) box(cedar, 0, .46, z, W * 2 + .42, .18, .18)
  for (let i = 1; i <= 4; i++) {
    box(timber, -4.77, deck - .18 * i - .037, -rimZ - i * .25 + .125, 1.6, .075, .267, .015)
  }
  for (const x of [-5.4, -4.14]) beam(cedar, V(x, .60, -rimZ), V(x, -.095, -rimZ - .84), .11, .13)
  for (const z of Z) {
    for (const x of Math.abs(z) === D || z === 2.127 ? X : [X[0], X[3], X[5]]) {
      if (z === D && (x === X[2] || x === X[4])) continue
      if (x !== X[3] || (z !== 0 && z !== -2.127)) {
        box(timber, x, (deck + 3.84) / 2, z, .182, 3.84 - deck, .182, .018)
        box(cedar, x, .8, z, .19, .16, .19, .013)
      }
      if (z === D && x !== X[5]) continue
      box(mid, x, (middle + 6.05) / 2, z, .184, 6.05 - middle, .184, .018)
    }
  }
  for (const x of [X[0], X[1], X[3]]) box(mid, x, 5.05, D, .184, 2.0, .184, .018)
  // No fixed altar is projected back into the lower hall from its later use.
  for (const x of [X[1], X[2]]) box(timber, x, 2.28, -2.127, .185, 3.12, .185, .018)
  for (const z of [-D, D, 2.127]) {
    box(cedar, 0, 3.62, z, 2 * W + .14, .39, .216, .015)
    box(honey, 0, 3.418, z, 2 * W + .19, .07, .236, .009)
    box(cedar, 0, 3.79, z, 2 * W, .11, .209)
  }

  function lattice(face, x, y, d, w, h, wood, fill, nx, ny, raised = false) {
    // The upper half of a split shutter pivots out under the eaves.
    const { block } = face
    const strip = (m, a, b, z, u, v, t) => {
      if (raised) block(m, x + a, y + h / 2 + z, d + h / 2 - b, u, t, v)
      else block(m, x + a, y + b, d + z, u, v, t)
    }
    if (fill) strip(fill, 0, 0, -.021, w - .03, h - .03, .035)
    for (const sign of [-1, 1]) {
      strip(wood, sign * (w - .055) / 2, 0, .011, .055, h, .085)
      strip(wood, 0, sign * (h - .059) / 2, .01, w - .108, .059, .089)
    }
    for (let i = 1; i < nx; i++) strip(wood, (i / nx - .5) * w, 0, .026, .029, h - .1, .047)
    for (let i = 1; i < ny; i++) strip(wood, 0, (i / ny - .5) * h, .012, w - .1, .024, .027)
  }
  function door(face, x, y, d, w, h, wood) {
    const { block, line } = face
    block(dark, x, y, d - .045, w, h, .065)
    for (const sign of [-1, 1]) {
      const a = x + sign * w / 4
      for (let i = 0; i < 4; i++) block(wood, a + (i - 1.5) * w / 8, y, d, w / 8 - .005, h, .064, .004)
      for (const side of [-1, 1]) {
        block(wood, a + side * (w / 4 - .04), y, d + .036, .075, h, .067, .008)
        block(wood, a, y + side * (h / 2 - .04), d + .031, w / 2 - .14, .08, .06, .008)
      }
      for (const dy of [-h / 2 + .12, h / 2 - .12, 0]) {
        const pin = a + sign * (w / 4 - .043)
        block(iron, pin - sign * .09, y + dy, d + .075, .28, .047, .02)
        for (const slope of [-1, 1]) {
          line(iron, [pin, y + dy, d + .078], [pin - .16 * sign, y + dy + .082 * slope, d + .078], .021, .022)
        }
      }
      block(iron, x + sign * .067, y, d + .08, .085, .16, .021)
      block(gilt, x + sign * .074, y, d + .104, .038, .089, .04, .01)
    }
  }
  function trim(face, x, y, d, width, height, wood, accent) {
    for (const sign of [-1, 1]) {
      const yy = y + sign * height / 2
      face.block(wood, x, yy, d, width + .21, .105, .226, .01)
      face.block(accent, x, yy + .062, d + .087, width + .19, .024, .073)
    }
  }
  for (const s of [0, 2]) {
    const face = side(s), depth = s === 0 ? 2.127 : D
    for (let i = 0; i < 5; i++) {
      const x = (X[i] + X[i + 1]) * (s === 0 ? .5 : -.5)
      const w = X[i + 1] - X[i] - .143
      const open = s === 0 && i > 0 && i < 4
      if (s === 2 && i === 0) door(face, x, 1.94, depth, w, 2.32, timber)
      else {
        lattice(face, x, 1.367, depth, w, 1.154, timber, teak, i === 1 ? 24 : 16, 10)
        lattice(face, x, 2.52, depth, w, 1.16, timber, cedar, i === 1 ? 24 : 16, 10, open)
      }
      face.block(paper, x, 3.338, depth, w, .47, .11)
    }
    trim(face, 0, 1.94, depth, 2 * W, 2.39, timber, honey)
  }
  for (const s of [1, 3]) {
    const face = side(s), sign = s === 1 ? -1 : 1
    for (let i = 0; i < 3; i++) {
      const x = sign * (1.0635 - i * 2.127)
      if (!i) door(face, x, 1.94, W, 1.986, 2.32, timber)
      else face.block(paper, x, 1.94, W, 2.01, 2.32, .113)
      face.block(paper, x, 3.33, W, 2.01, .41, .113)
    }
    trim(face, -sign * 1.0635, 1.94, W, 6.381, 2.39, timber, honey)
    face.block(cedar, 0, 3.63, W, D * 2, .39, .216, .015)
  }

  // Meiji 36 plan 024_016. A long open bay fronts the western room. The
  // staggered eastern room comes right out to the front corner of the frame.
  const sep = X[3], west = (X[0] + sep) / 2
  box(midShade, sep, 5.07, 0, .095, 2.05, 2 * D - .08)
  box(midShade, 0, 6.123, 0, W * 2 + .08, .228, D * 2 + .08)
  box(mid, 3.7225, 5.05, D, .183, 2.0, .183, .018)
  for (let s = 0; s < 4; s++) {
    const face = side(s), sign = s <= 1 ? 1 : -1
    const depth = s % 2 ? W : D, span = s % 2 ? D : W
    face.block(mid, 0, 5.989, depth, 2 * span + .18, .144, .228, .016)
    face.block(midTrim, 0, 5.894, depth + .078, 2 * span + .12, .048, .115, .005)
    if (s % 2) {
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 2.127 * sign
        if (!i && s === 3) continue
        if (i === 1) {
          lattice(face, x, 5.335, depth, 1.985, 1.067, mid, shadow, 16, 3)
          face.block(mid, x, 4.423, depth, 1.985, .76, .128)
          face.block(midTrim, x, 4.803, depth, 2.08, .076, .175)
        } else face.block(mid, x, 4.995, depth, 1.985, 1.90, .102)
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const x = (X[i] + X[i + 1]) / 2 * sign
        const d = i <= 2 && s === 0 ? 2.127 : D
        const w = X[i + 1] - X[i] - .14
        if (i <= 2 && i !== 1 || s === 2 && i === 4) {
          lattice(face, x, 5.34, d, w, 1.10, mid, shadow, 17, 3)
          face.block(mid, x, 4.427, d, w, .74, .12)
          face.block(midTrim, x, 4.80, d, w, .077, .169)
        } else if (i === 1) door(face, x, 4.992, d, w, 1.88, mid)
        else if (s === 0) lattice(face, x, 4.99, d, w, 1.88, mid, midShade, 2, 24)
        else face.block(mid, x, 4.995, d, w, 1.90, .102)
      }
      if (s === 0) {
        trim(face, west, 4.995, 2.127, 7.445, 1.861, mid, midTrim)
        face.block(midShade, west, 5.99, 2.127, 7.445, .13, .19)
      }
    }
    face.block(mid, 0, 4.105, depth, 2 * span + .16, .097, .21, .012)
    face.block(midTrim, 0, 4.155, depth + .071, 2 * span + .17, .022, .099)
  }
  for (const x of series(-W, sep, 13)) box(midShade, x, 5.99, 3.19, .074, .112, 2.07)

  // Top storey, sections 024_009 and 024_019. Each tapering arch is
  // formed around an actual opening, with crossed bars set behind it.
  const arch = [
    [.495, .126], [.477, .27], [.45, .54], [.445, .755], [.45, .86],
    [.438, .945], [.408, 1.012], [.355, 1.048], [.343, 1.095], [.298, 1.153],
    [.23, 1.188], [.16, 1.207], [.081, 1.219], [.038, 1.242], [0, 1.276]
  ]
  function window(face, x) {
    const { at, block, line } = face
    const d = T + .04
    const sill = upper + .106
    block(shadow, x, upper + .74, T - .113, 1.29, 1.45, .045)
    block(ochre, x, sill, T, 1.72, .252, .122, .01)
    block(gilt, x, sill + .104, T + .025, 1.73, .054, .16, .008)
    for (const sign of [-1, 1]) {
      const pt = (w, y, z) => at(x + w * sign, sill + y, z)
      for (let i = 1; i < arch.length; i++) {
        const [p, a] = arch[i - 1], [q, b] = arch[i]
        const out = i <= 7 ? .86 : .86 * q / arch[7][0]
        const last = i <= 7 ? .86 : .86 * p / arch[7][0]
        const prevY = i <= 7 ? a : 1.771
        const nextY = i < 7 ? b : 1.771
        const facePoints = [pt(p, a, d), pt(last, prevY, d), pt(out, nextY, d), pt(q, b, d)]
        const inner = [pt(p, a, T - .073), pt(p, a, d), pt(q, b, d), pt(q, b, T - .073)]
        facet(golden, ...(sign === 1 ? facePoints : facePoints.reverse()), 0, 0, p => [p.x + p.z, p.y])
        facet(ochre, ...(sign === 1 ? inner : inner.reverse()))
        beam(gilt, pt(p, a, d + .009), pt(q, b, d + .009), .043, .039)
      }
    }
    for (let i = -7; i <= 7; i++) block(gilt, x + i * .063, sill + .69, T - .01, .022, 1.25, .035)
    for (const y of [.304, .53, .766, .975, 1.13]) block(ochre, x, sill + y, T - .043, 1.055, .028, .026)
    block(gilt, x, sill + .676, T + .019, .053, 1.145, .039)
  }
  for (const x of U) for (const z of U) if (Math.abs(x) === T || Math.abs(z) === T) {
    box(golden, tx + x, upper + .982, z, .152, 1.964, .152, .028)
    box(gilt, tx + x, upper + .121, z, .16, .242, .16, .028)
  }
  for (let s = 0; s < 4; s++) {
    const face = side(s, tx)
    window(face, -1.824)
    window(face, 1.824)
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * .409
      face.block(ochre, x, upper + .753, T, .401, 1.51, .082, .004)
      for (const y of [.08, .196, .607, .724, 1.107, 1.509]) {
        face.block(gilt, x, upper + y, T + .055, .401, .04, .055, .005)
      }
      for (const sign of [-1, 1]) {
        face.block(golden, x + sign * .175, upper + .787, T + .045, .05, 1.486, .085, .009)
      }
      for (const y of [.404, .904]) face.block(golden, x, upper + y, T + .041, .285, .314, .038, .008)
      lattice(face, x, upper + 1.316, T + .023, .365, .372, gilt, dark, 5, 4)
    }
    face.block(golden, 0, upper + 1.739, T, 1.685, .41, .116)
    trim(face, 0, upper + 1.006, T, T * 2, 1.84, golden, gilt)
    face.block(ochre, 0, upper + 1.572, T, T * 2 + .114, .081, .155)
    face.block(gilt, 0, upper + 1.621, T + .048, T * 2 + .11, .029, .087)
    for (const sign of [-1, 1]) for (const y of [.17, 1.432]) {
      face.block(iron, sign * .79, upper + y, T + .097, .104, .042, .022)
    }
  }
  box(golden, tx, upper + 2.055, 0, 5.62, .28, 5.62)

  // The 1485 visit records a discussion of this very inscription. The
  // miniature relief spells 究竟頂. It cannot reproduce the calligraphy.
  function plaque() {
    const at = (x, y, dz = 0) => V(tx + x, upper + 1.587 + y, T + .147 + .336 * y + dz)
    const line = (m, a, b, w, h) => beam(m, at(...a), at(...b), w, h)
    facet(black, at(-.197,.543,-.023), at(.197,.543,-.023), at(.197,.007,-.023), at(-.197,.007,-.023))
    for (const sign of [-1, 1]) {
      const x = sign * .205
      for (let i = 0; i < 7; i++) {
        const y = i * .081
        line(gilt, [x, y], [x + .012 * sign, y + .041], .043,.034)
        line(golden, [x + .012 * sign, y + .041], [x, y + .081], .043,.034)
      }
      const y = sign === 1 ? .519 : .025
      line(ochre, [-.22,y], [.22,y], .042,.034)
    }
    // Align the broad panels to the inclined hanging frame.
    for (const [xl, yl, zh, width, height, m] of [
      [0,.277,0,.397,.54,black], [0,.277,.032,.305,.459,gilt]
    ]) {
      const left = xl - width / 2, right = xl + width / 2
      const bottom = yl - height / 2, top = yl + height / 2
      facet(m, at(left,bottom,zh), at(right,bottom,zh), at(right,top,zh), at(left,top,zh))
    }
    const strokes = [
      [[5,0, 5.6,1.15],[1.25,1.3, .93,3],[1.25,1.65, 8.9,1.65, 8,3],[4,2.45, 2.05,4.35],[6.2,2.5, 6.3,3.7, 8.7,4],
        [1.67,5.7, 7,5.52, 6.53,8.6, 7.29,9.05, 9.17,8.91, 9.2,7.89],[4.55,4.01, 4.19,6.82, 3.33,8.24, 1.36,9.58]],
      [[4.8,.04, 5.15,1.17],[1.65,1.3, 8.41,1.3],[2.69,1.65, 3.42,3.07],[7,1.69, 6.2,3.07],[.55,3.22, 9.38,3.22],
        [2.25,4.06, 2.24,7.13], [2.18,4.06, 7.67,4.06, 7.65,7.13],[2.4,5.45, 7.34,5.45],[2.25,6.9, 7.68,6.9],
        [3.85,7.06, 3.26,8.35, 1.05,9.4],[6.05,7.13, 6.04,8.99, 8.9,9.03, 9.15,8.01]],
      [[.05,1.39, 3.9,1.39],[2.23,1.54, 2.23,8.43, 1.18,8.13],[4.29,.65, 9.75,.65],[6.93,.9, 6.18,2.24],
        [4.72,2.41, 4.72,7.49],[4.6,2.41, 9.12,2.41, 9.12,7.49],[4.98,4.02, 8.86,4.02],[4.98,5.61, 8.86,5.61],
        [4.73,7.23, 9.12,7.23],[6.12,7.57, 3.52,9.38],[7.47,7.71, 9.75,9.37]]
    ]
    strokes.forEach((letter, j) => letter.forEach(stroke => {
      const p = i => [(stroke[i] - 5) * .013, .489 - .145 * j - stroke[i + 1] * .013, .034]
      for (let i = 2; i < stroke.length; i += 2) line(shadow, p(i - 2), p(i), .009, .011)
    }))
  }
  plaque()

  // Bracket arms return in three directions. Shaped bearing blocks carry
  // the overhanging gallery beams, following 024_020 and 024_024.
  function capital(face, m, x, y, d, span, overhang, height) {
    const { block, line } = face
    block(m, x, y - height * .30, d, .201, .161, .197, .023)
    line(m, [x, y - height, d], [x, y - height * .64, d + overhang * .69], .112, .118)
    block(m, x, y - height * .62, d + overhang / 2, .122, .132, overhang + .21, .011)
    block(m, x, y - .11, d + overhang, span, .122, .13, .019)
    for (const dir of [-1, 0, 1]) {
      const off = dir * span * .37
      block(m, x + off, y - .03, d + overhang, .123, .092, .133, .011)
    }
  }
  for (let s = 0; s < 4; s++) {
    const posts = s % 2 ? Z : s === 2 ? X.map(x => -x) : X
    const face = side(s), high = side(s, tx)
    const depth = s % 2 ? W : D
    for (const x of posts) {
      capital(face, timber, x, middle - .228, depth, .55, .77, .384)
      face.block(honey, x, middle - .256, depth + .48, .151, .115, 1.32, .009)
      capital(face, mid, x, 6.155, depth, .502, .36, .265)
      face.block(midTrim, x, 6.019, depth + .32, .128, .094, .47, .008)
    }
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * .912
      if (!shifted || s !== 1) {
        high.block(topRail, x, upper - .323, 3.62, .378, .105, .11, .022)
        high.block(topRail, x, upper - .351, 3.42, .094, .138, .52, .018)
      }
      if (i && i < 8 && !(s === 0 && i === 4)) {
        capital(high, golden, x, 10.19, T, .33, .267, .259)
        high.block(gilt, x, 10.043, T + .27, .134, .109, .105, .014)
      }
    }
  }

  function balcony(s, y, hx, hz, ox, material, number, high) {
    const face = side(s, ox)
    const d = s % 2 ? hx : hz, span = s % 2 ? hz : hx
    const h = high ? .793 : .704
    const edge = high ? .12 : .33
    const left = -span - edge
    const right = span + edge
    for (const yy of [.072, h * .59, h]) {
      face.block(material, (left + right) / 2, y + yy, d, right - left, yy === .072 ? .103 : .057, .085, .012)
      if (yy === h) face.block(material, (left + right) / 2, y + yy + .044, d, right - left, .047, .08, .019)
    }
    for (const x of series(-span, span, number)) {
      if (x === span && !(shifted && high && s === 0)) continue
      const corner = Math.abs(x) === span, postH = high && corner ? h + .195 : h
      face.block(material, x, y + postH / 2, d, corner ? .127 : .078, postH, corner ? .127 : .078, .009)
      face.block(material, x, y + h - .055, d, .169, .061, .094, .012)
      if (high && corner) {
        const p = face.at(x, y + postH, d)
        spindle(gilt, [[p.x,p.y-.061,p.z,.076],[p.x,p.y,p.z,.085],[p.x,p.y+.067,p.z,.04],[p.x,p.y+.135,p.z,.015]], 8)
      }
    }
  }
  for (let s = 0; s < 4; s++) {
    balcony(s, middle, 6.88, 5.286, 0, mid, s % 2 ? 6 : 8, false)
    if (!shifted || s !== 1) balcony(s, upper, 3.704, 3.704, tx, topRail, 4, true)
    const face = side(s)
    const d = s % 2 ? rimX - .083 : rimZ - .083
    const w = s % 2 ? rimZ - .083 : rimX - .083
    const runs = s === 3 ? [[-w, -.06], [2.19, w]] : s === 2 ? [[-w, 3.928], [5.65, w]] : [[-w, w]]
    for (const [a, b] of runs) {
      for (const h of [.106, .432, .694]) face.block(timber, (a + b) / 2, deck + h, d, b - a, .062, .082, .009)
      for (const x of series(a, b, Math.ceil((b - a) / 1.5))) {
        if (x === w) continue
        face.block(cedar, x, deck + .345, d, .07, .697, .079, .01)
      }
    }
  }

  // The lower hip runs from an oblong eave to a square terrace. Hips,
  // rafters, bark courses and edge laminations follow the same cambered
  // surface, so they stay connected even at an off-axis corner.
  function roof(high) {
    const ox = high ? tx : 0
    const hx = high ? 4.841 : 8.18, hz = high ? 4.841 : 6.58
    const ix = high ? .495 : shifted ? 5.712 : 3.674
    const iz = high ? .495 : 3.674
    const xShift = !high && shifted ? -.089 : 0
    const outerY = high ? 10.316 : 6.422
    const innerY = high ? 12.5 : 7.84
    const sweep = high ? .372 : .366
    const fascia = high ? golden : mid, accent = high ? gilt : midTrim
    const soffit = high ? ochre : midShade
    const wallW = high ? T : W, wallD = high ? T : D
    const nc = high ? 60 : 46
    const sections = high ? 34 : 44
    for (let s = 0; s < 4; s++) {
      const face = side(s, ox)
      const w = s % 2 ? hz : hx, d = s % 2 ? hx : hz
      const b = s % 2 ? wallW : wallD, c = s % 2 ? wallD : wallW
      const dw = s % 2 ? iz : ix, dd = s % 2 ? ix : iz
      const off = (s < 2 ? 1 : -1) * xShift
      const lift = (u, t) => sweep * Math.abs(u) ** 3.38 * (1 - t) ** 2.5
      const shape = high ? .547 : .28
      function point(u, t, drop = 0) {
        const x = mix(w, dw, t) * u + (s % 2 ? 0 : off * t)
        const z = mix(d, dd, t) + (s % 2 ? off * t : 0)
        const y = mix(outerY, innerY, t * (1 - shape + shape * t)) + lift(u, t)
        return face.at(x, y - drop, z)
      }
      const us = series(-1, 1, sections)
      // Real overlaps at the exposed edges of each course. The spacing
      // represents bundles of the individual thin bark layers.
      for (let j = 0; j < nc; j++) {
        const t = j / nc, next = (j + 1) / nc
        // The thin strips of bark bunch together at the turn of the hip.
        // Vary the edge continuously so the joints meet across each course.
        const seam = (u, t) => (.0062 + .0012 * Math.sin(16*u+56*t) +
          .0007 * Math.cos(31*u-15*t)) * (1 - .32 * t)
        const material = bark[Math.floor(rand() * 3)]
        for (let k = 0; k < sections; k++) {
          const u = us[k], v = us[k + 1]
          const a = point(u, t), b = point(v, t)
          const x = (u + 1) * mix(w, dw, t) + (j % 8) * .36
          const m = Math.sin(2.71*k+3.23*j) > .74 ? bark[(k+j)%3] : material
          facet(m, a, b, point(v, next, seam(v,next)), point(u, next, seam(u,next)), x, 4 * t)
          if (j) facet(barkEdge, point(u, t, seam(u,t)), point(v, t, seam(v,t)), b, a, x, t)
        }
      }
      // Underside, section cap and two edge bands.
      const ankle = (u, t, lowered = 0) => {
        const x = mix(w, c - .08, t) * u
        const z = mix(d, b - .08, t)
        return face.at(x, outerY - .205 + (high ? .127 : -.012) * t * t + lift(u, t) - lowered, z)
      }
      for (let k = 0; k < sections; k++) {
        const u = us[k], v = us[k + 1]
        // The trim below the bark exposes the laminated section at the eave.
        const edges = [0, .015, .019, .032, .037, .05, .055, .069, .073, .089, .094, .109, .127, .185, .205]
        const colours = [bark[0], barkEdge, bark[2], barkEdge, bark[1], barkEdge,
          bark[0], barkEdge, bark[2], barkEdge, teak, dark, fascia, soffit]
        for (let j = 0; j < colours.length; j++) {
          facet(colours[j], point(u, 0, edges[j + 1]), point(v, 0, edges[j + 1]),
            point(v, 0, edges[j]), point(u, 0, edges[j]), (u + 1) * w, 0)
        }
        for (let j = 0; j < 7; j++) {
          const t = j / 7, a = (j + 1) / 7
          facet(soffit, ankle(v, t), ankle(u, t), ankle(u, a), ankle(v, a), (u + 1) * w, t * 2)
        }
        for (const t of [.44, .87]) beam(fascia, ankle(u, t, .073), ankle(v, t, .073), .069, .092, 0, true)
      }
      // Parallel rafters terminate at the diagonal hip on each corner.
      const count = high ? 9 : s % 2 ? 13 : 17
      for (const x of series(-(w - .53), w - .53, count)) {
        const inner = Math.min(.996, (w - Math.abs(x)) / (w - c + .08))
        const endAt = t => ankle(x / mix(w, c - .08, t), t, .048)
        const a = endAt(.016), b = endAt(inner), m = endAt(inner * .56)
        beam(fascia, a, m, .084, .101)
        beam(fascia, m, b, .084, .101)
        beam(shifted && !high ? paper : accent, endAt(.01), a, .081, .099)
      }
      for (let i = 0; i < 14; i++) {
        const a = i / 14, b = (i + 1) / 14
        beam(bark[2], point(1, a, .004), point(1, b, .004), .101, .057, .011)
      }
      for (let i = 0; i < 5; i++) {
        const a = i / 5, b = (i + 1) / 5
        beam(fascia, ankle(1, a, .077), ankle(1, b, .077), .166, .161)
      }
      const p = ankle(1, .035, .149)
      const x = p.x, y = p.y, z = p.z
      // Suspended corner ornament from the detail sheet 024_021.
      spindle(iron, [[x,y-.182,z,.014],[x,y+.072,z,.014]], 6)
      spindle(iron, [[x,y-.366,z,.104],[x,y-.33,z,.082],[x,y-.192,z,.052],[x,y-.171,z,.027]], 10)
      spindle(gilt, [[x,y-.371,z,.107],[x,y-.354,z,.108]], 10)
      spindle(iron, [[x,y-.415,z,.017],[x,y-.347,z,.017]], 6)
    }
  }
  roof(false)
  roof(true)

  // Miyakami's proposal places a hip-and-gable end beside the third
  // storey. The upper ridgeline and its joint with the west roof are
  // inferred. The pre-fire measured elevations show no such gable.
  if (shifted) {
    const peak = 9.83
    const start = tx + T, end = 5.607
    const profile = t => mix(peak, 7.782, .59 * t + .41 * (2 * t - t * t))
    for (const sign of [-1, 1]) {
      const wall = t => V(end - .288, profile(t) - .044, sign * t * 3.769)
      const at = (x, z, r = 0) => V(x, profile(z) + r, sign * z * 3.769)
      const span = 3.769
      for (let i = 0; i < 42; i++) {
        const a = i / 42, b = (i + 1) / 42
        const x1 = start + .057, x2 = end + .074
        const pts = [at(x1, b), at(x2, b), at(x2, a, -.005), at(x1, a, -.005)]
        const outer = [at(x1, b, -.005), at(x2, b, -.005), at(x2, b), at(x1, b)]
        facet(bark[i % 3], ...(sign === 1 ? pts : pts.reverse()), 0, a * span)
        facet(teak, ...(sign === 1 ? outer : outer.reverse()), 0, a * span)
        const head = [at(x2, a), at(x2, b), at(x2, b, -.15), at(x2, a, -.15)]
        facet(black, ...(sign === 1 ? head : head.reverse()))
        const soffit = [at(x1, a, -.15), at(x2, a, -.15), at(x2, b, -.15), at(x1, b, -.15)]
        facet(black, ...(sign === 1 ? soffit : soffit.reverse()))
      }
      for (let j = 0; j < 12; j++) {
        const a = j / 12, b = (j + 1) / 12
        const tri = [wall(a), wall(b), V(end - .288, 7.672, 0)]
        facet(dark, ...(sign === 1 ? tri : tri.reverse()))
        beam(black, at(end + .083, a, -.077), at(end + .083, b, -.077), .095, .15)
      }
      for (let j = 0; j < 32; j++) {
        const p = wall(j / 32)
        beam(black, V(p.x + .032, 7.696, p.z), p.add(V(.032, 0, 0)), .055, .053)
      }
    }
    box(iron, (end + start) / 2, peak + .048, 0, end - start + .4, .136, .194, .026)
    box(black, end - .208, 7.834, 0, .175, .122, 7.492)
    // The western face of the cross-roof meets the eastern side of the
    // upper chamber. Fascias conceal the join over the deck edge.
    for (const sign of [-1, 1]) {
      box(black, 3.08, 7.846, sign * 3.678, 5.06, .126, .171)
      box(black, .67, 8.035, sign * 3.076, .125, .404, .082)
    }
  }

  // Open, gabled landing over Kyōko-chi on the western side. Its columns
  // are 10.05 by 7.22 shaku apart, considerably closer than the outer eaves.
  function landing() {
    const x1 = -10.856, x2 = x1 + 10.05 * 10 / 33
    const z0 = 1.064, hz = 7.22 * 5 / 33
    const stem = x1 - .997, root = -6.915
    const middleX = (root + stem) / 2, span = root - stem
    const dx = -rimX - x1
    for (const x of [x1, x2]) {
      for (const z of [z0 - hz, z0 + hz]) {
        rock(x, -.39, z, .418, .537, .426)
        box(timber, x, 1.358, z, .147, 3.295, .147, .012)
        box(teak, x, .054, z, .154, .752, .154, .013)
        box(cedar, x, 2.736, z, .242, .139, .236, .017)
        box(honey, x, 2.828, z, .352, .077, .16, .008)
        for (const dir of [-1, 1]) beam(cedar, V(x, 2.55, z), V(x + dir * .263, 2.793, z), .068, .074)
      }
      box(cedar, x, .488, z0, .144, .221, hz * 2 + .19)
      box(cedar, x, 2.874, z0, .16, .114, hz * 2 + .436, .014)
      box(honey, x, 3.164, z0, .182, .58, .182, .019)
    }
    // The lower landing joins the main veranda over a gentle incline.
    const count = 21, run = -rimX - x2
    const rise = x => (deck - .6545) * Math.max(0, (x - x2) / run)
    for (let j = 0; j < count; j++) {
      const x = x1 + dx * (j + .5) / count
      const plank = x => V(x, .615 + rise(x), z0)
      const a = x - dx / count * .48, b = x + dx / count * .48
      beam(honey, plank(a), plank(b), hz * 2 + .14, .079, .003, false, true)
    }
    box(cedar, x1, .51, z0, .149, .21, 2 * hz + .083)
    // The bench returns along the north and west edges in plan 024_014.
    const north = z0 - hz, west = x1 + .242
    const seat = (x, z, width, depth) => {
      box(timber, x, .979, z, width, .069, depth, .012)
      box(cedar, x, .919, z, width - .119, .081, depth - .115, .008)
      for (const sign of [-1, 1]) {
        box(teak, x + sign * (width / 2 - .156), .777, z + sign * (depth / 2 - .156), .106, .312, .106, .011)
      }
    }
    seat((x1 + x2) / 2, north + .242, x2 - x1 - .14, .34)
    seat(west, z0 + .174, .34, 2 * hz - .49)
    for (const sign of [-1, 1]) {
      const z = z0 + sign * hz
      box(cedar, x1 + dx / 2, .532, z, dx, .163, .13, .013)
      box(timber, (x1 + x2) / 2, 2.889, z, x2 - x1 + .656, .102, .152, .008)
      for (const y of [.742, 1.058, 1.275]) {
        box(timber, (x1 + x2) / 2, y, z, x2 - x1, .068, .076, .009)
        beam(timber, V(x2, y, z), V(-rimX, y + rise(-rimX), z), .076, .068, .009)
        if (sign === 1) box(timber, x1, y, z0, .076, .068, hz * 2, .009)
      }
      for (const x of series(x1, x2, 3).slice(1, -1)) box(cedar, x, .983, z, .06, .561, .064)
      box(cedar, x1, .983, z0 + sign * .382, .06, .561, .064)
      const line = (t, x, r = 0) => {
        const y = 2.917 + .797 * (1 - t) ** 1.793 + .092 * (2 * (x - middleX) / span) ** 4
        return V(x, y + r, z0 + sign * 1.937 * t)
      }
      const n = 32
      for (let j = 0; j < n; j++) {
        const a = j / n, b = (j + 1) / n
        for (let k = 0; k < 8; k++) {
          const lo = stem + span * k / 8, hi = lo + span / 8
          const strip = [line(b, lo), line(b, hi), line(a, hi, -.005), line(a, lo, -.005)]
          const shadow = [line(b, lo, -.005), line(b, hi, -.005), line(b, hi), line(b, lo)]
          const base = [line(a, lo, -.143), line(a, hi, -.143), line(b, hi, -.143), line(b, lo, -.143)]
          facet(bark[j % 3], ...(sign === 1 ? strip : strip.reverse()), lo, a)
          facet(teak, ...(sign === 1 ? shadow : shadow.reverse()), lo, a)
          facet(cedar, ...(sign === 1 ? base : base.reverse()), lo, a)
          if (j === n - 1) {
            const edge = [line(1, lo, -.143), line(1, hi, -.143), line(1, hi), line(1, lo)]
            facet(cedar, ...(sign === 1 ? edge : edge.reverse()))
          }
        }
        for (const x of [stem, root]) {
          beam(cedar, line(a, x, -.068), line(b, x, -.068), .075, .159)
          beam(honey, line(a, x, -.163), line(b, x, -.163), .081, .047)
        }
      }
      for (const x of series(stem + .118, root - .114, 14)) {
        for (let j = 0; j < 5; j++) beam(timber, line(j / 5, x, -.157), line((j + 1) / 5, x, -.157), .055, .055)
      }
      for (const x of [x1, x2]) {
        beam(honey, V(x, 3.46, z0), V(x, 2.91, z), .092, .109)
      }
    }
    box(teak, middleX, 3.584, z0, span, .212, .169, .018)
    box(iron, middleX, 3.773, z0, span, .19, .294, .02)
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 26; j++) {
        const x = stem + (j + i * .12 + .35) * span / 26
        box(iron, x, 3.722 + .066 * i, z0, .183, .061, .365 - i * .028, .012)
      }
    }
    for (let j = 0; j < 20; j++) {
      const x = stem + (j + .5) * span / 20, y = 3.894 + .084 * (2 * (x - middleX) / span) ** 4
      box(iron, x, y, z0, span / 20, .109, .256, .034)
    }
    for (const [x, sign] of [[stem, -1], [root, 1]]) beam(iron, V(x - sign * .054, 3.94, z0), V(x + sign * .082, 4.1, z0), .214, .082)
  }
  landing()

  // A low stepped pedestal and a south-facing gilt copper phoenix. The
  // model uses the bird's outline and disposition, with simplified chased
  // ornament and paired individual tail and flight feathers.
  function phoenix() {
    for (const [width, y, h, material] of [
      [1.248, 12.489, .135, iron], [1.228, 12.576, .047, gilt],
      [1.143, 12.661, .147, golden], [1.096, 12.742, .046, gilt],
      [.881, 12.846, .186, ochre], [.889, 12.951, .037, golden]
    ]) box(material, tx, y, 0, width, h, width, .012)
    for (let s = 0; s < 4; s++) {
      const { block } = side(s, tx)
      for (const sign of [-1, 1]) {
        block(golden, sign * .219, 12.851, .442, .386, .117, .02, .009)
        block(gilt, sign * .219, 12.851, .451, .333, .125, .012)
      }
    }
    const y = 12.965
    const position = (x, h, z) => V(tx + x, y + h, z)
    const round = (m, levels, n = 12) => spindle(m, levels.map(([x, h, z, ...r]) => [tx + x, y + h, z, ...r]), n)
    round(ochre, [[0, 0, 0, .119], [0, .038, 0, .076], [0, .052, 0, .054]])
    round(golden, [[0,.31,.027,.039,.094], [0,.333,.027,.089,.133], [0,.401,.047,.137,.176],
      [0,.473,.051,.131,.18], [0,.524,.067,.104,.134], [0,.569,.116,.067,.091], [0,.613,.131,.058,.059],
      [0,.68,.119,.042,.044], [0,.748,.116,.044,.047], [0,.81,.126,.07,.078], [0,.854,.125,.062,.086],
      [0,.896,.101,.044,.052], [0,.902,.088,.028,.029]], 18)
    for (const sign of [-1, 1]) {
      const x = sign * .052
      round(gilt, [[x,.035,0,.018], [x,.219,.015,.012], [x,.271,.016,.017], [x,.291,.021,.028], [x,.368,.031,.033]], 8)
      for (let t = -1; t <= 1; t++) {
        beam(gilt, position(x, .056, 0), position(x + t * .025, .035, .059), .013, .011)
      }
      for (let i = 0; i < 4; i++) {
        const p = position(sign * .04, .842 - i * .014, .115)
        const q = position(sign * .073, .887 - i * .024, .035)
        const r = position(sign * .078, .963 - i * .035, -.017 - i * .012)
        beam(ochre, p, q, .023, .017)
        beam(gilt, q, r, .016, .011)
      }
      round(iron, [[sign * .061,.835,.153,.008],[sign * .063,.848,.153,.009]], 7)
      // Bevel each feather into two faces meeting on a fine raised shaft.
      function feather(a, b, bend, width, normal, material) {
        const axis = b.clone().sub(a).normalize()
        const lateral = normal.clone().cross(axis).normalize()
        const sections = 8
        let prev
        for (let i = 0; i <= sections; i++) {
          const t = i / sections, size = (.05 + .92 * Math.sin(Math.PI * (t * .77 + .23))) * width
          const p = a.clone().lerp(b, t).addScaledVector(bend, Math.sin(t * Math.PI))
          const ring = [p.clone().addScaledVector(lateral, size), p.clone().addScaledVector(normal, size * .42),
            p.clone().addScaledVector(lateral, -size), p.clone().addScaledVector(normal, -size * .21)]
          if (prev) for (let k = 0; k < 4; k++) {
            const next = (k + 1) % 4
            facet(k === 1 ? gilt : k === 3 ? ochre : material, prev[k], prev[next], ring[next], ring[k])
          }
          prev = ring
        }
      }
      for (let i = 0; i < 11; i++) {
        const t = i / 10
        feather(position(sign * .102, .424 + .086 * t, -.031 + .111 * t),
          position(sign * (.338 + .085 * Math.sin(2.1 * t)), .771 + .244 * t, -.324 + .244 * t),
          V(sign * .081, .061, -.047), .031, V(sign * .78, -.41, .281).normalize(), golden)
      }
      for (let i = 0; i < 7; i++) {
        const t = i / 6
        feather(position(sign * .091, .433 + .026 * t, -.103),
          position(sign * (.261 - .211 * t), .218 + .183 * t, -.401 - .439 * t),
          V(sign * (.057 - .034 * t), -.093 + .131 * t, -.018), .029, V(0, 1, .128).normalize(), ochre)
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * .016
      beam(golden, position(x,.882,.139), position(x,.939 + .017 * i,.089), .014,.022)
    }
    beam(golden, position(0,.823,.173), position(0,.810,.252), .064, .035, .012)
    beam(gilt, position(0,.825,.231), position(0,.793,.26), .026,.013)
  }
  phoenix()

  const result = finish()
  const wood = [timber, honey, cedar, teak, dark, black]
  for (const { geometry, material } of result.children) {
    const roof = bark.includes(material), grain = wood.includes(material)
    if (!stone.includes(material) && !roof && !grain) continue
    const uv = geometry.attributes.uv
    const pos = geometry.attributes.position, colour = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
      if (roof) {
        // Long-weathered cypress. Keep the patches of greyed bark
        // continuous across the separate layers on each slope.
        const wash = Math.cos(2.5*x+1.8*z+.7*Math.sin(z*3.7))*.36 +
          Math.sin(3.7*z-1.65*x)*.29 + Math.sin(8.7*y+6.6*x-4.85*z)*.19 +
          Math.cos(13.3*x+5.61*z+4.13*y)*.17
        const ny = geometry.attributes.normal.getY(i)
        const edge = Math.abs(ny) < .41
        // On each exposed bundle the leading lip catches more light. The
        // slight gradient also survives when the actual overlap is subpixel.
        const shade = ny > .64 && (i % 4) > 1 ? .807 : 1
        const fade = (edge ? .73 : .986 * shade) + .241*wash
        colour.set([fade,fade+.042*wash,fade+.104*wash], i*3)
        continue
      }
      if (grain) {
        // The sampled wood grain follows V. The mesher keeps the long
        // side on U so that the measurement of each beam stays explicit.
        uv.setXY(i,uv.getY(i),uv.getX(i))
        const tone = .94 + .083*Math.sin(.71*x+1.4*z+2.08*y) + .043*Math.sin(7.2*x-3*y+.78*z)
        const dry = .68+.32*THREE.MathUtils.smoothstep(y,-.25,.37)
        colour.set([tone*dry,tone*dry*1.02,tone*dry*1.11],i*3)
        continue
      }
      const cloud = Math.sin(x*11.2+z*7.3)+.6*Math.cos(z*17.2+y*18.9)+.34*Math.sin(x*30.1-y*23.9)
      const dry = THREE.MathUtils.smoothstep(y + .034 * cloud, -.302, -.123)
      const algae = THREE.MathUtils.smoothstep(cloud - y*3, .61, 1.87)
      colour.set([(.31 + .69 * dry)*(1-.36*algae), .39+.61*dry, (.29 + .71 * dry)*(1-.46*algae)], i * 3)
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colour, 3))
  }
  return result
}
