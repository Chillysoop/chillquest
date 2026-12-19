import {lookoutName} from './lookouts.js'
import { seenTravelers } from './living.js'
import { bounds, along, base, section } from './road.js'
import { field, riverX, untamed, cache, nameAt, clear, gap, seeded } from './atlas.js'
import { towns, found, landing, berth } from './settlements.js'
import { activeRanger, commission, factions } from './factions.js'
import { story } from './quests.js'
const W = 866,
  H = 362
const { left, right, top, bottom } = bounds
const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
const frames = new WeakMap(),
  maps = new WeakMap()
let camera = null
export function mapCamera(g, mode) {
  if (mode === 'center' || !camera) camera = { x: g.hero.x, z: g.hero.z, scale: 5.2 }
  if (mode === 'all') camera = { x: (left + right) / 2, z: (top + bottom) / 2, scale: 0.96 }
  if (mode === 'in' || mode === 'out')
    camera.scale = clamp(camera.scale * (mode === 'in' ? 1.6 : 1 / 1.6), 0.96, 10)
}
function view(g, big) {
  if (!big) return { w: 200, h: 110, x: g.hero.x, z: g.hero.z, scale: 3.3 }
  if (!camera) mapCamera(g, 'center')
  const s = camera.scale
  const center = (v, a, b, span) =>
    span > s * (b - a) ? (a + b) / 2 : clamp(v, a + (span * 0.31) / s, b - (span * 0.31) / s)
  return { w: W, h: H, scale: s, x: center(camera.x, left, right, W), z: center(camera.z, top, bottom, H) }
}
export function fromCanvas(canvas, ev) {
  const f = frames.get(canvas)
  if (!f) return
  const r = canvas.getBoundingClientRect()
  return {
    x: f.x + (((ev.clientX - r.left) / r.width - 0.5) * f.w) / f.scale,
    z: f.z + (((ev.clientY - r.top) / r.height - 0.5) * f.h) / f.scale,
  }
}
export function bindCamera(g, canvas, redraw, pin) {
  let drag = null
  canvas.style.touchAction = 'none'
  canvas.onwheel = (e) => {
    e.preventDefault()
    const p = fromCanvas(canvas, e)
    const ratio = camera.scale
    mapCamera(g, e.deltaY < 0 ? 'in' : 'out')
    const k = ratio / camera.scale
    camera.x = p.x + (camera.x - p.x) * k
    camera.z = p.z + (camera.z - p.z) * k
    redraw()
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    const f = frames.get(canvas)
    camera.x = f.x
    camera.z = f.z
    drag = { at: fromCanvas(canvas, e), x: e.clientX, y: e.clientY, moved: false }
  }
  canvas.onpointermove = (e) => {
    if (!drag) return
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return
    drag.moved = true
    const p = fromCanvas(canvas, e)
    camera.x += drag.at.x - p.x
    camera.z += drag.at.z - p.z
    redraw()
  }
  canvas.onpointercancel = () => {
    drag = null
  }
  canvas.onpointerup = (e) => {
    const tap = drag && !drag.moved
    drag = null
    if (tap) pin(fromCanvas(canvas, e))
  }
}
// One terrain raster for the continent. Only revealed pixels are composited
// onto the map. Unseen terrain has no low-opacity preview.
const resolution = 4
function makeCanvas() {
  const c = document.createElement('canvas')
  c.width = (right - left) * resolution
  c.height = (bottom - top) * resolution
  const t = c.getContext('2d')
  t.setTransform(resolution, 0, 0, resolution, -left * resolution, -top * resolution)
  return t
}
import { waystone } from './road.js'
function terrain(m) {
  const c = makeCanvas(),
    r = seeded(71321)
  for (let z = top; z < bottom; z++) {
    const region = Math.floor((z - top) / 120)
    const palette = [
      ['#345d46', '#417447', '#608947'],
      ['#905437', '#88503a', '#b57536'],
      ['#42425d', '#584c83', '#726395'],
    ][region]
    c.fillStyle = palette[0]
    c.fillRect(left, z, right - left, 1)
    for (let i = 0; i < 65; i++) {
      c.fillStyle = r() > 0.5 ? palette[1] : palette[2]
      c.globalAlpha = 0.44
      c.fillRect(left + 420 * r(), z, 1 + r() * 6, 1 + r() * 4)
    }
    c.globalAlpha = 1
  }
  function path(points, col, w) {
    c.beginPath()
    c.lineWidth = w
    c.strokeStyle = col
    c.lineJoin = c.lineCap = 'round'
    points.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p.x, p.z))
    c.stroke()
  }
  for (let a = 0; a < 9; a++) {
    for (const i of [15.6, 76.8]) {
      const line = Array.from({ length: 95 }, (_, j) => {
        const z = base(a) + j - 58
        return { x: riverX(along(a, i), z, a), z }
      })
      path(line, '#1e383d', 5)
      path(line, '#3c92a6', 3.9)
      path(line, '#71c1c8', 0.43)
    }
  }
  for (const p of m.groves) {
    c.fillStyle = p.kind === 'trees' ? '#172c29' : '#504754'
    c.beginPath()
    c.arc(p.x, p.z, p.radius, 0, Math.PI * 2)
    c.fill()
    for (let j = 0; j < 5; j++) {
      const x = p.x + Math.cos(j * 2.4) * p.radius * 0.68,
        z = p.z + Math.sin(j * 2.4) * p.radius * 0.68
      c.fillStyle = p.kind === 'trees' ? '#528052' : '#96868b'
      c.beginPath()
      c.moveTo(x - 1, z + 1)
      c.lineTo(x, z - 1.4)
      c.lineTo(x + 1, z + 1)
      c.fill()
    }
  }
  for (const line of m.lines) {
    const main = line.mark === 'road'
    path(line, '#373437', main ? 2.1 : 1.23)
    path(line, main ? '#dfb974' : '#b59063', main ? 1.6 : 0.72)
  }
  return { land: c.canvas, fog: makeCanvas(), drawn: {} }
}
export function drawSurface(g, canvas, big) {
  const m = field(g),
    h = g.hero,
    n = g.explore,
    f = view(g, big)
  frames.set(canvas, f)
  const { w, h: ht, scale: s } = f,
    x = (u) => w / 2 + (u - f.x) * s,
    y = (u) => ht / 2 + (u - f.z) * s
  const visible = (p, extra = 16) =>
    x(p.x) > -extra && x(p.x) < w + extra && y(p.z) > -extra && y(p.z) < ht + extra
  if (maps.get(g.atlas)?.key !== m.key) maps.set(g.atlas, { ...terrain(m), key: m.key })
  const { land, fog, drawn } = maps.get(g.atlas)
  for (const [a, b] of Object.entries(g.atlas)) {
    for (let i = drawn[a] || 0; i < b.fog.length; i++) {
      const p = b.fog[i]
      const shade = fog.createRadialGradient(p.x, p.z, 5.4, p.x, p.z, 9.2)
      shade.addColorStop(0, '#fff')
      shade.addColorStop(1, '#fff0')
      fog.fillStyle = shade
      fog.fillRect(p.x - 10, p.z - 10, 20, 20)
    }
    drawn[a] = b.fog.length
  }
  const c = canvas.getContext('2d')
  c.setTransform(canvas.width / w, 0, 0, canvas.height / ht, 0, 0)
  const blit = (source) => c.drawImage(source, x(left), y(top), (right - left) * s, (bottom - top) * s)
  c.clearRect(0, 0, w, ht)
  blit(land)
  c.globalCompositeOperation = 'destination-in'
  blit(fog.canvas)
  c.globalCompositeOperation = 'source-atop'
  const hx = x(h.x),
    hy = y(h.z)
  const shade = c.createRadialGradient(hx, hy, s * 5, hx, hy, s * 12)
  shade.addColorStop(0, '#100e2000')
  shade.addColorStop(1, '#11112672')
  c.fillStyle = shade
  c.fillRect(0, 0, w, ht)
  c.globalCompositeOperation = 'destination-over'
  c.fillStyle = '#191b2b'
  c.fillRect(0, 0, w, ht)
  c.globalCompositeOperation = 'source-over'
  c.strokeStyle = '#cabeff13'
  c.lineWidth = 0.8
  const step = s < 2 ? 36 : 12
  c.fillStyle = '#d4d5ff13'
  for (let i = left; i <= right; i += step) c.fillRect(x(i), 0, 0.7, ht)
  for (let j = top; j <= bottom; j += step) c.fillRect(0, y(j), w, 0.7)
  c.strokeStyle = '#ab956a84'
  c.strokeRect(x(left), y(top), (right - left) * s, (bottom - top) * s)
  c.fillStyle = '#0c0c1999'
  c.fillRect(0, 0, clamp(x(left), 0, w), ht)
  c.fillRect(clamp(x(right), 0, w), 0, w, ht)
  c.fillRect(0, 0, w, clamp(y(top), 0, ht))
  c.fillRect(0, clamp(y(bottom), 0, ht), w, ht)
  function dot(px, py, r, color, border = '#161622') {
    c.beginPath()
    c.arc(px, py, r, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
    c.strokeStyle = border
    c.lineWidth = big ? 2 : 1.4
    c.stroke()
  }
  const labelAreas=[]
  function text(str, px, py, size, color, movable=false) {
    c.font = '900 ' + size + 'px Nunito, sans-serif'
    if(big){
      const dx=(c.measureText?.(str)?.width??str.length*size*.6)/2+5
      if(movable){
        px=clamp(px,dx,w-dx)
        const free=y=>y>=size+4&&y<ht-4&&!labelAreas.some(b=>Math.abs(b.x-px)<dx+b.dx&&Math.abs(b.y-y)<Math.max(b.size,size)+6)
        const line=[0,-22,48,-44,70,-66,92].map(d=>py+d).find(free)
        if(line==null)return
        py=line
      }
      labelAreas.push({x:px,y:py,size,dx})
    }
    c.textAlign = 'center'
    c.lineJoin = 'round'
    c.lineWidth = 3
    c.strokeStyle = '#171426'
    c.strokeText(str, px, py)
    c.fillStyle = color
    c.fillText(str, px, py)
  }
  function path(points, color, width, dash = []) {
    c.beginPath()
    c.lineWidth = width
    c.lineCap = c.lineJoin = 'round'
    c.strokeStyle = color
    c.setLineDash(dash)
    points.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](x(p.x), y(p.z)))
    c.stroke()
    c.setLineDash([])
  }
  path(n.track, '#281928af', big ? 4.4 : 3.5)
  path(n.track, '#ffcb67', big ? 2.3 : 1.65)
  // Keep a pin visible through the fog without drawing a hidden safe route.
  if (!g.trip)
    path(
      [h, ...n.path.filter((p) => gap(h, p) < 9)],
      n.pin ? '#68ffff' : n.goal?.kind === 'detour' ? '#81ffbd' : '#fff0ab',
      2,
      [1, 4],
    )
  if (s > 2.8) {
    const nodes = n.roam?.nodes || {}
    for (const p of Object.values(nodes))
      if (p.exits.length >= 3 && visible(p, 45))
        for (const q of p.exits)
          if (!nodes[q.key] && gap(q, h) > 2) dot(x(q.x), y(q.z), big ? 4 : 2.7, '#17192b', '#64ddd9')
  }
  const labels = new Set()
  for (const [id, b] of Object.entries(g.atlas)) {
    const a = +id,
      stops = a === g.area ? g.stops : g.sleeping?.[id]?.stops
    const region = Math.floor(a / 3)
    if(b.lookout&&visible(b.lookout)){
      const p=b.lookout
      text('✧',x(p.x),y(p.z)+4,big?18:14,p.charted?'#7ffff1':'#ffdd8b')
      if(big&&s>3.2)text(lookoutName(p.key),clamp(x(p.x),55,w-55),y(p.z)-12,12,'#ffe1ac')
    }
    if (big && s < 2 && b.fog.length && !labels.has(region)) {
      labels.add(region)
      text((g.cycle?['Hollow Marches','The Salt Sea','Twilight Crown']:['Briarwood', 'Ember Vale', 'Starfall'])[region], x(left) - 64, y(base(a)), 14, '#ffe1ac')
      text(['I', 'II', 'III'][region], x(left) - 64, y(base(a)) - 18, 12, '#95a4bf')
    }
    if (s > 2.8)
      for (const p of b.deadEnds || []) if (visible(p)) text('×', x(p.x), y(p.z) + 5, 15, '#ff927b')
    for (const bank of [0, 1]) {
      if (!b.stones?.[bank]) continue
      const stone = waystone(a, bank)
      if (!visible(stone)) continue
      const px = x(stone.x),
        py = y(stone.z)
      dot(px, py, big ? 6 : 4, '#192441', '#7cfff5')
      dot(px, py, big ? 3 : 2, '#7cfff5')
      if (big && s > 3.2) text(stone.title, clamp(px, 40, w - 40), py + 22, 12, '#91fff4')
    }
    for (const p of stops || []) {
      const k = p.kind
      if (!b.seen[k] || !visible(p) || ['tracks', 'runes'].includes(k)) continue
      const town = k === 'settlement'
      const label =
        {
          quest: story(g, a).npc,
          shop: 'Shop',
          forge: 'Forge',
          guardian: 'Guardian',
          grove: 'Stones',
          shrine: 'Spring',
          exit: 'Beacon',
        }[k] || nameAt({ ...g, area: a }, k)
      const color = town
        ? '#72ffff'
        : p.visited
          ? '#89d791'
          : untamed(k)
            ? '#88f8ca'
            : k === 'guardian'
              ? '#ff846c'
              : '#ffda85'
      const px = x(p.x),
        py = y(p.z)
      if (!big || s < 2.8) {
        if (s > 1.8 || town || !p.visited) dot(px, py, town ? 5 : s < 2.8 ? 2.6 : 3.8, color)
        if (k === 'quest' && !p.visited) text('!', px, py - 3, 13, '#ffe89d')
      } else {
        dot(px, py, cache(k) ? 5 : 8, color)
        if (!cache(k)) {
          const glyph =
            p.visited && !town
              ? '✓'
              : {
                  quest: '!',
                  guardian: '!',
                  shop: '$',
                  forge: '⚒',
                  settlement: '◆',
                  cave: '▲',
                  dungeon: '♜',
                }[k] || '✦'
          c.font = 'bold 12px Segoe UI Symbol,Arial'
          c.textAlign = 'center'
          c.fillStyle = '#171727'
          c.fillText(glyph, px, py + 4)
          if (k !== 'grove' || s >= 5)
            text(label, clamp(px, 48, w - 48), py + (k === 'quest' || k === 'shrine' ? 23 : -13), 13, color)
        }
      }
    }
  }
  for (const t of towns)
    if (found(g, t) && !g.atlas[t.area]?.seen.settlement) {
      const p = m.cities[t.region].nodes.gate
      dot(x(p.x), y(p.z), 5, '#82faff')
    }
  for (const p of n.hazards || []) {
    if (!visible(p, 80)) continue
    const px = x(p.x),
      py = y(p.z)
    c.beginPath()
    c.arc(px, py, s * 8, 0, Math.PI * 2)
    c.fillStyle = '#fa51473b'
    c.fill()
    c.setLineDash([4, 3])
    c.strokeStyle = '#fa8073'
    c.lineWidth = 1.4
    c.stroke()
    c.setLineDash([])
    text('!', px, py + 5, 16, '#ff9587')
    if (big && s > 2) text('Too strong', px, py - 13, 13, '#ffc0ad')
  }
  for (const e of [...g.wild, ...g.enemies])
    if (!e.below && !!e.side === !!g.trip && gap(e, h) <= 9.5 && clear(m, h, e))
      dot(x(e.x), y(e.z), e.boss ? 5 : 3, '#ff7461')
  for (const u of seenTravelers(g)) {
    const color = u.merchant ? '#ffd476' : factions[u.guild].color
    const px = x(u.x),
      py = y(u.z)
    dot(px, py, big ? 6 : 4, color)
    if (big && s > 2) text(u.merchant ? u.name + ' · Trader' : u.title, px, py - 12, 13, color)
  }
  for (const t of towns) {
    const r = g.rivals?.[t.id]
    if (!r || r.state !== 'raid' || !found(g, t)) continue
    const gate = m.cities[t.region].nodes.gate
    if (!visible(gate)) continue
    text('⚔', x(gate.x) + 10, y(gate.z), 19, '#ff93ed')
    if (big && s > 2) text(r.name, x(gate.x), y(gate.z) + 21, 13, '#ffa4f9')
  }
  if (m.ferry && visible({ x: 14, z: -12 })) {
    dot(x(14), y(-12), big ? 7 : 4, '#79faff')
    if (big) text('Ferry', x(14), y(-12) - 14, 14, '#8fffff')
  }
  if (g.shore?.sawCycle === g.cycle && visible(landing)) {
    const open = g.shore.answered && !g.shore.tally
    const p = open ? berth : landing
    if (g.shore.answered) path([landing, berth], '#e7b669', big ? 4 : 2)
    dot(x(p.x), y(p.z), big ? 6 : 4, g.shore.lit ? '#85fbd2' : '#ffc56d')
    if (big && s > 2)
      text(g.shore.lit ? 'Fen’s lanterns' : open ? 'Ferry ticket' : 'Old ferry landing', x(p.x), y(p.z) + 20, 13, '#ffe29c')
  }
  const ranger = activeRanger(g)
  if (ranger && visible(ranger)) dot(x(ranger.x), y(ranger.z), big ? 6 : 4, factions[ranger.guild].color)
  const hunt = g.contract
  if (hunt?.point && !hunt.paid) {
    const px = clamp(x(hunt.point.x), 12, w - 12),
      py = clamp(y(hunt.point.z), 17, ht - 12)
    const col = hunt.id === commission ? factions[hunt.townId].color : hunt.id === 2 ? '#ffdb74' : '#ff9377'
    dot(px, py, big ? 10 : 7, col)
    dot(px, py, big ? 6 : 4, '#36213b')
    dot(px, py, big ? 3 : 2, col)
    if (big) text(hunt.steps[hunt.stage][1], clamp(px, 92, w - 92), py < 35 ? py + 23 : py - 16, 14, col)
  }
  if (!g.town && !g.trip && !n.pin && n.goal?.kind === 'detour') {
    const px = x(n.goal.x),
      py = y(n.goal.z)
    c.save()
    c.translate(px, py)
    c.rotate(Math.PI / 4)
    c.lineWidth = big ? 3 : 2
    c.strokeStyle = '#182e29'
    const radius = big ? 10 : 6
    c.strokeRect(-radius, -radius, radius * 2, radius * 2)
    c.strokeStyle = '#82ffc0'
    c.strokeRect(1 - radius, 1 - radius, radius * 2 - 2, radius * 2 - 2)
    c.restore()
    if (big && !n.order && !n.pin && !g.town?.order) text(n.goal.label, clamp(px, 88, w - 88), py > ht - 38 ? py - 39 : py + 32, 15, '#a2ffd2')
  }
  const mark = g.town ? g.town.order : n.pin || n.order
  if (mark) {
    const px = x(mark.x),
      py = y(mark.z)
    const cx = clamp(px, 9, w - 9),
      cy = clamp(py, 16, ht - 9)
    c.beginPath()
    c.moveTo(cx, cy)
    c.lineTo(cx - 5, cy - 9)
    c.lineTo(cx + 5, cy - 9)
    c.fillStyle = '#72ffff'
    c.fill()
    dot(cx, cy - 10, 6, '#68ffff')
    dot(cx, cy - 10, 1.7, '#101624')
    if (big) text(n.order ? 'Order' : 'Pin', cx, cy - 21, 14, '#94ffff', true)
  }
  text('N', w - (big ? 21 : 10), big ? 21 : 12, big ? 14 : 10, '#f5ddb1')
  c.save()
  c.translate(hx, hy)
  c.rotate(Math.PI - h.facing)
  if (big) c.scale(1.2, 1.2)
  c.beginPath()
  c.moveTo(0, -9)
  c.lineTo(6, 7)
  c.lineTo(0, 4)
  c.lineTo(-6, 7)
  c.closePath()
  c.fillStyle = '#fffee0'
  c.fill()
  c.lineWidth = 2
  c.strokeStyle = '#151628'
  c.stroke()
  c.restore()
}
