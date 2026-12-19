import { objective } from './contracts.js'
import { townAt, found } from './settlements.js'
import { drawSurface } from './cartography.js'
import { entry, base, along } from './road.js'
import { branch, depth, story, trailGoal } from './quests.js'
import { field, riverX, memory, cache, seeded, gap, nameAt, clear } from './atlas.js'
import { nav, hereNow } from './scout.js'

const colors = [
  ['#283b36', '#375342', '#6d924b', '#273f31', '#48683e'],
  ['#503937', '#6b4630', '#aa7745', '#56382a', '#825839'],
  ['#2a2b47', '#393e67', '#6f699f', '#35305a', '#555389'],
]
const caches = new WeakMap()
const transforms = new WeakMap()
const pans = new WeakMap()
export function bindFloor(g, canvas, click) {
  let drag = null,
    moved = false
  canvas.onpointerdown = (e) => {
    moved = false
    if (e.button !== 0 || (g.deep.zoom || 1) === 1) return
    drag = { x: e.clientX, y: e.clientY, view: transforms.get(canvas) }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!drag) return
    const vx = drag.x - e.clientX,
      vy = drag.y - e.clientY
    if (!moved && Math.hypot(vx, vy) < 5) return
    moved = true
    const m = field(g),
      b = canvas.getBoundingClientRect()
    const { W, H, ox, oz, sx, sz } = drag.view
    pans.set(canvas, {
      x: Math.min(m.x0 + m.w, Math.max(m.x0, ox + (vx * W) / b.width / sx)),
      z: Math.min(m.z0 + m.h, Math.max(m.z0, oz + (vy * H) / b.height / sz)),
    })
    drawMap(g, canvas, true)
  }
  canvas.onpointerup = canvas.onpointercancel = () => {
    drag = null
  }
  canvas.onclick = (e) => {
    if (!moved) click(e)
  }
}
export function floorPoint(canvas, e) {
  const view = transforms.get(canvas)
  if (!view) return null
  const { W, H, ox, oz, sx, sz } = view
  const b = canvas.getBoundingClientRect()
  return {
    x: ox + (((e.clientX - b.left) / b.width - 0.5) * W) / sx,
    z: oz + (((e.clientY - b.top) / b.height - 0.5) * H) / sz,
  }
}
export function drawMap(g, canvas, big = false) {
  if (!big) {
    canvas.parentElement.hidden = g.minimap === false
    if (g.minimap === false) return
  }
  if(inKeep(g))return drawCastle(g,canvas,big)
  if (!g.deep && !g.town) return drawSurface(g, canvas, big)
  const h = g.hero,
    d = g.deep,
    a = g.area,
    book = d || memory(g),
    n = nav(g)
  const m = field(g),
    compact = d && big && canvas.clientWidth < 570,
    W = big ? (compact ? 420 : 866) : 200,
    H = big ? (compact ? 375 : 362) : 110
  if (compact && canvas.width !== W * 2) {
    canvas.width = W * 2
    canvas.height = H * 2
  }
  const ctx = canvas.getContext('2d')
  const street = big && g.town && m.city
  const zoom = d?.zoom || 1
  const fit = d && big ? Math.min((W - 45) / m.w, (H - 18) / m.h) * zoom : 0
  const sx = fit || (street ? W / 53 : big ? W / 142 : 4.68)
  const sz = fit || (street ? H / 41 : big ? H / (m.city ? 99 : 69) : 3.92)
  const center = pans.get(canvas) || h
  const ox = street ? m.city.x : big && zoom === 1 ? (d ? m.x0 + (m.w - 1) / 2 : entry(a) + 66) : center.x
  const oz = street
    ? m.city.z + 4
    : big && zoom === 1
      ? d
        ? m.z0 + (m.h - 1) / 2
        : m.city
          ? -16.5
          : -1.5
      : center.z
  if (d) transforms.set(canvas, { W, H, ox, oz, sx, sz })
  const x = (u) => W / 2 + (u - ox) * sx,
    z = (u) => H / 2 + (u - oz) * sz
  const palette = colors[Math.floor(a / 3)]
  const path = (p, weight, c, dots = []) => {
    if (!p.length) return
    ctx.beginPath()
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    for (let i = 0; i < p.length; i++) ctx[i ? 'lineTo' : 'moveTo'](x(p[i].x), z(p[i].z))
    ctx.lineWidth = weight
    ctx.strokeStyle = c
    ctx.setLineDash(dots)
    ctx.stroke()
    ctx.setLineDash([])
  }
  const point = (px, py, r, c, edge = '#131322') => {
    ctx.beginPath()
    ctx.arc(px, py, r, 0, Math.PI * 2)
    ctx.fillStyle = c
    ctx.fill()
    if (edge) {
      ctx.strokeStyle = edge
      ctx.lineWidth = big ? 2.5 : 1.55
      ctx.stroke()
    }
  }
  const label = (str, px, py, size, col) => {
    ctx.textAlign = 'center'
    ctx.font = '800 ' + size + 'px Nunito, sans-serif'
    ctx.lineWidth = 4
    ctx.strokeStyle = '#181624'
    ctx.lineJoin = 'round'
    ctx.strokeText(str, px, py)
    ctx.fillStyle = col
    ctx.fillText(str, px, py)
  }
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
  ctx.fillStyle = d ? '#151321' : palette[0]
  ctx.fillRect(0, 0, W, H)
  if (d) {
    for (const edge of [true, false])
      for (let i = 0; i < m.cost.length; i++)
        if (m.cost[i]) {
          const p = m.at(i)
          if (Math.abs(p.x - ox) > W / (2 * sx) + 2 || Math.abs(p.z - oz) > H / (2 * sz) + 2) continue
          ctx.fillStyle = edge
            ? d.kind === 'cave'
              ? '#70babb'
              : '#bf8353'
            : d.kind === 'cave'
              ? '#345675'
              : '#654654'
          const stroke = edge ? 2.7 : 0.6
          ctx.fillRect(x(p.x) - sx / 2 - stroke, z(p.z) - sz / 2 - stroke, sx + stroke * 2, sz + stroke * 2)
        }
  } else {
    const r = seeded(m.seed),
      left = entry(a)
    for (let j = 0; j < (big ? 780 : 190); j++) {
      const px = big ? ox - 30 + r() * 60 : Math.floor(ox) - 24 + r() * 48
      const pz = big ? oz - 23 + r() * 46 : Math.floor(oz) - 18 + r() * 36
      const size = big ? 8 + r() * 21 : r() * 10
      ctx.fillStyle = palette[1] + (j % 2 ? '66' : '36')
      ctx.fillRect(x(px), z(pz), size, size * 0.86)
    }
    const tree = (px, py, l) => {
      ctx.fillStyle = '#111b24a8'
      ctx.fillRect(px - 1, py - l, 2, l + 1)
      for (const [top, shade] of [
        [0, palette[3]],
        [-0.29, palette[4]],
      ]) {
        ctx.fillStyle = shade
        ctx.beginPath()
        ctx.moveTo(px - l * 0.46, py + l * top - 1)
        ctx.lineTo(px, py - l * 0.88 + top * l)
        ctx.lineTo(px + l * 0.47, py + top * l - 1)
        ctx.fill()
      }
    }
    for (const s of m.groves) {
      if (gap(s, h) > (big ? 65 : 25)) continue
      for (let i = 0; i < 9; i++) {
        const px = x(s.x + (Math.cos(i * 2.4) * s.radius * i) / 9),
          py = z(s.z + (Math.sin(i * 2.4) * s.radius * i) / 9)
        if (s.kind === 'trees') tree(px, py, big ? 10 : 6)
        else point(px, py, big ? 3 : 2, '#727276', '#393743')
      }
    }
    for (const xx of [15.6, 76.8]) {
      const water = Array.from({ length: 106 }, (_, j) => ({
        x: riverX(along(a, xx), base(a) + j - 68, a),
        z: base(a) + j - 68,
      }))
      path(water, sx * 4.9, '#2d3740')
      path(water, sx * 3.97, '#347486')
      path(water, 1.3, '#96cedc88', [4, 7])
    }
    for (const [j, line] of m.parts[a].lines.entries()) {
      path(line, j ? 5.3 : 9, '#1c2025')
      path(line, j ? 3 : 6.5, j ? '#ac8e68' : '#cda971')
      if (!j) path(line, 1.3, '#efcf95')
    }
    if (g.trip || g.quests[a] === 'done' || g.quests[a] === 'offered') {
      const ar = Array.from({ length: depth + 1 }, (_, i) => branch(a, i))
      path(ar, 6, '#322939')
      path(ar, 3.4, '#c8a4ee')
    }
  }
  // Persistent fog follows visited ground, independent of east-west progress.
  let veil = caches.get(canvas)
  if (!veil) {
    veil = document.createElement('canvas')
    caches.set(canvas, veil)
  }
  if (veil.width !== W) {
    veil.width = W
    veil.height = H
  }
  const f = veil.getContext('2d')
  f.globalCompositeOperation = 'source-over'
  f.clearRect(0, 0, W, H)
  const fog = f.createLinearGradient(0, 0, 0, H)
  fog.addColorStop(0, '#171728')
  fog.addColorStop(0.6, '#1e2034')
  fog.addColorStop(1, '#151627')
  f.fillStyle = fog
  f.fillRect(0, 0, W, H)
  if (big) {
    const dust = seeded(31692)
    for (let i = 0; i < 360; i++) {
      f.fillStyle = i % 5 === 0 ? '#b3bade26' : '#b3bade10'
      f.fillRect(dust() * W, dust() * H, (i % 3) + 1, 1.5)
    }
  }
  f.globalCompositeOperation = 'destination-out'
  function reveal(p, r) {
    const px = x(p.x),
      py = z(p.z)
    if (px < -r || px > W + r || py < -r || py > H + r) return
    const grad = f.createRadialGradient(px, py, r * 0.46, px, py, r)
    grad.addColorStop(0, '#000')
    grad.addColorStop(1, '#0000')
    f.fillStyle = grad
    f.fillRect(px - r, py - r, r * 2, r * 2)
  }
  for (const p of book.fog) reveal(p, (d ? 6.2 : 10.1) * sz)
  reveal(h, (d ? 9.6 : 15) * sz)
  ctx.drawImage(veil, 0, 0)
  if (big) {
    ctx.fillStyle = '#bcb6eb12'
    for (let i = 1; i < 12; i++) ctx.fillRect((i * W) / 12, 0, 1, H)
    for (let j = 1; j < 6; j++) ctx.fillRect(0, (j * H) / 6, W, 1)
  }
  path(n.track, big ? 5.8 : 4.3, '#372029b3')
  path(n.track, big ? 3.4 : 2.3, '#ffce62')
  if (m.city) {
    const t = townAt(a)
    const seen = g.settlements[t.id].seen
    for (const p of t.places) {
      if (!seen[p.kind]) continue
      const px = x(p.x),
        py = z(p.z)
      const color = p.kind === 'waypoint' ? '#cdadff' : p.kind === 'portal' ? '#75efff' : '#ffda7f'
      point(px, py, big ? 5 : 3.7, color)
      if (street) {
        const below = ['waypoint', 'localJob'].includes(p.kind)
        label(p.kind === 'portal' ? 'Portal' : p.title, px, py + (below ? 31 : -21), 17, color)
      }
      if (!big && p.kind === 'localJob') label('!', px, py - 5, 14, '#ffeb88')
    }
    for (const node of Object.values(m.city.nodes))
      if (node.end && g.settlements[t.id].roads[node.key])
        label('×', x(node.x), z(node.z) + 4, 14, '#e79b73')
  }
  if (!g.town && !g.outing && !g.trip) {
    const nodes = n.roam?.nodes || {}
    for (const p of Object.values(nodes)) {
      if (p.exits.length < 3) continue
      for (const q of p.exits) {
        if (nodes[q.key] || gap(q, h) < 2 || (n.goal && gap(n.goal, q) < 0.1)) continue
        const px = x(q.x),
          py = z(q.z)
        point(px, py, big ? 5.1 : 3.6, '#14283a', '#62e1de')
      }
    }
    for (const p of book.deadEnds || [])
      label('×', x(p.x), z(p.z) + (big ? 7 : 5), big ? 23 : 16, '#ff987d')
  }
  if(!d&&!g.town&&!g.trip&&!g.outing&&book.outpost){
    const {x:px,z:pz,name,points,active,returning,stage}=book.outpost
    points.forEach((p,i)=>{
      if(i>2&&(!active||returning||i!==3+stage))return
      point(x(p.x),z(p.z),big?4:2,'#302938',i===1?'#80eed2':'#ffcb57')
      if(big)label(i===0?'!':i===1?'$':i===2?'+':'◆',x(p.x),z(p.z)+5,15,'#fff6ce')
    })
    point(x(px),z(pz),big?7:4,'#382538','#ffd381')
    if(big)label(name,x(px),z(pz)-13,15,'#ffdf9f')
  }
  if (d?.seen.hall && !d.inscription?.open && !g.contract)
    for (const [i, p] of (d.inscription?.pads || []).entries())
      point(x(p.x), z(p.z), big ? 4.2 : 2, '#162135', ['#ffbe66', '#90e2ff', '#dba0ff'][i])
  const route = g.town ? g.town.path : n.path.filter((p) => g.outing || n.pin || gap(h, p) < 8)
  if (!g.trip && route.length)
    path([h, ...route], big ? 3 : 2, n.pin ? '#76f8ff' : '#fff3b4', big ? [2, 7] : [1.3, 5])
  const roomLabels = []
  for (const s of d?.rooms || g.stops) {
    const k = s.kind
    if ((!(k === 'settlement' && found(g, townAt(a))) && !book.seen[k]) || ['tracks', 'runes'].includes(k))
      continue
    const visited = d ? d.taken[k] : s.visited
    const px = x(s.x),
      py = z(s.z)
    if (px < -14 || px > W + 14 || py < -14 || py > H + 14) continue
    if (d && k.startsWith('way') && !s.role) continue
    const symbol = s.role
      ? { valve: s.bit === 1 ? '☀' : '☾', spring: '+', seam: '✦', nest: '!', stair: '≡', sluiceVault: '≈' }[s.role] || '·'
      : k === 'settlement'
        ? '◆'
        : k.startsWith('errand')
          ? '!'
          : cache(k)
            ? '◆'
            : {
                cave: '▲',
                dungeon: '♜',
                postern: '✦',
                shop: '$',
                forge: '⚒',
                quest: '!',
                exit: '›',
                guardian: '☠',
                shrine: '+',
                grove: '✧',
                hall: '●',
                entry: '‹',
                reliquary: '✧',
                archive: '✦',
                belfry: '♫',
                den: '♦',
                passage: '+',
                sanctum: '☠',
                vault: '◆',
              }[k]
    const color =
      s.role === 'valve'
        ? visited
          ? '#78ffc7'
          : '#72edff'
        : s.role === 'nest' && !visited
          ? '#ff8665'
          : k === 'settlement'
            ? found(g, townAt(a))
              ? '#83faff'
              : '#ffe27a'
            : visited
              ? '#98e8ac'
              : k === 'quest'
                ? '#dda8ff'
                : k === 'cave'
                  ? '#8deaff'
                  : k === 'dungeon' || k === 'guardian' || k === 'sanctum'
                    ? '#ffa079'
                    : k === 'shrine'
                      ? '#92e7b8'
                      : '#ffdb80'
    const title = d?.tale ? nameAt(g,k) :
      {
        quest: story(g, a).npc,
        shop: 'Shop',
        forge: 'Forge',
        exit: 'Exit',
        grove: 'Stones',
        shrine: 'Spring',
        guardian: 'Guardian',
        entry: 'Entry',
        reliquary: 'Echo reliquary',
        archive: 'Treasury',
        belfry: 'Belfry',
        den: 'Crystals',
        passage: 'Font',
        sanctum: 'Guardian',
        hall: 'Hall',
        vault: 'Vault',
      }[k] || nameAt(g, k)
    const radius = d && big ? Math.min(10, Math.max(7, fit * 1.85)) : big ? (cache(k) ? 7 : 11) : 6.5
    point(px, py, radius, color)
    ctx.font =
      'bold ' + (d && big ? radius * 1.52 : big && !cache(k) ? 16 : 11) + 'px Segoe UI Symbol,Arial'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#251b30'
    ctx.fillText(visited && k !== 'settlement' ? '✓' : symbol, px, py + radius * 0.52)
    if (d && big) {
      const tag =
        s.role === 'seam'
          ? 'Ore'
          : s.role === 'spring'
            ? 'Spring'
            : s.role === 'nest'
              ? 'Nest'
              : k === 'reliquary'
                ? 'Echo'
                : title
      const margin = tag.length * 3.6 + 6
      const tx = Math.min(W - margin, Math.max(margin, px))
      if (py > H || py < 0 || px < 0 || px > W) continue
      for (const ty of [py + radius + 14, py - radius - 6]) {
        if (
          ty > H - 3 ||
          ty < 12 ||
          roomLabels.some(([a, b, w]) => Math.abs(tx - a) < margin + w && Math.abs(ty - b) < 14)
        )
          continue
        if (
          d.rooms.some(
            (q) =>
              q !== s &&
              book.seen[q.kind] &&
              Math.abs(x(q.x) - tx) < margin + radius &&
              Math.abs(z(q.z) - ty + 4) < radius + 7,
          )
        )
          continue
        roomLabels.push([tx, ty, margin])
        label(tag, tx, ty, 12, color)
        break
      }
      continue
    }
    if (big && !cache(k)) {
      const offset =
        k === 'settlement'
          ? -18
          : k === 'cave' || k === 'dungeon'
            ? s.z > 0
              ? 30
              : -18
            : ['shrine', 'forge', 'shop', 'sanctum', 'guardian'].includes(k)
              ? -17
              : 29
      const margin = title.length * 4.5 + 4
      label(
        title,
        Math.min(W - margin, Math.max(margin, px)),
        Math.min(H - 5, Math.max(17, py + offset)),
        14,
        color,
      )
    }
  }
  for (const e of [...g.wild, ...g.enemies]) {
    if (hereNow(g, e) && gap(e, h) < (d ? 6.8 : 9) && clear(m, h, e))
      point(
        x(e.x),
        z(e.z),
        e.boss || e.elite || e.bounty != null ? 5 : 3.3,
        e.bounty != null ? '#ffda7b' : '#ff7261',
      )
  }
  if (d?.portal) {
    const px = x(d.portal.x),
      py = z(d.portal.z)
    point(px, py, big ? 9 : 6, '#114369', '#ffd678')
    point(px, py, big ? 6 : 4, '#79ffeb')
    point(px, py, big ? 3 : 2, '#12356f')
  }
  const target = g.trip?trailGoal(g):objective(g)
  if (target) {
    const tx = Math.max(9, Math.min(W - 9, x(target.x))),
      ty = Math.max(10, Math.min(H - 10, z(target.z)))
    point(tx, ty, 8, '#ffce66')
    point(tx, ty, 4, '#352237')
    if (big) label('Objective', tx, ty - 13, 14, '#ffdf92')
  }
  if (n.pin) {
    const px = x(n.pin.x),
      py = z(n.pin.z)
    point(px, py, 8, '#4adfe2')
    point(px, py, 3, '#18405a', null)
    if (big) label('Scout', px, py - 15, 14, '#a7ffff')
  }
  if (big) {
    const px = W - 34,
      py = 43
    label('N', px, py - 17, 14, '#edd59d')
    ctx.fillStyle = '#efd797'
    ctx.beginPath()
    ctx.moveTo(px, py - 12)
    ctx.lineTo(px - 8, py + 11)
    ctx.lineTo(px, py + 6)
    ctx.lineTo(px + 8, py + 11)
    ctx.fill()
  }
  ctx.save()
  ctx.translate(x(h.x), z(h.z))
  ctx.rotate(Math.PI - h.facing)
  if (big) ctx.scale(1.58, 1.58)
  ctx.beginPath()
  ctx.moveTo(0, -9)
  ctx.lineTo(6.6, 7.2)
  ctx.lineTo(0, 4)
  ctx.lineTo(-6.6, 7.2)
  ctx.closePath()
  ctx.fillStyle = '#fff8ca'
  ctx.fill()
  ctx.lineWidth = 2.3
  ctx.strokeStyle = '#291933'
  ctx.stroke()
  ctx.restore()
}

import {inKeep,gateIndex,gateX,aisle,halls,counters} from './keep.js'
function drawCastle(g,canvas,big) {
  const W=canvas.width,H=canvas.height,ctx=canvas.getContext('2d'),m=field(g)
  const last=gateIndex(g),end=gateX(last)
  const sx=big?Math.min(W/(end-322+6),H/24):Math.min(W/36,H/21),sz=sx
  const ox=big?(322+end)/2:g.hero.x+3,oz=aisle
  transforms.set(canvas,{W,H,ox,oz,sx,sz})
  const X=x=>W/2+(x-ox)*sx,Y=z=>H/2+(z-oz)*sz
  ctx.save()
  ctx.resetTransform()
  ctx.fillStyle='#151329'
  ctx.fillRect(0,0,W,H)
  for(let i=0;i<m.cost.length;i++)if(m.cost[i]) {
    const {x,z}=m.at(i)
    ctx.fillStyle=z===aisle?'#aa685a':'#50516b'
    ctx.fillRect(X(x-.5),Y(z-.5),sx+.5,sz+.5)
  }
  function dot(p,c,r){
    ctx.beginPath()
    ctx.arc(X(p.x),Y(p.z),r,0,Math.PI*2)
    ctx.fillStyle=c
    ctx.fill()
    ctx.lineWidth=2
    ctx.strokeStyle='#15132a'
    ctx.stroke()
  }
  if(big) {
    ctx.textAlign='center'
    ctx.font='bold 28px sans-serif'
    for(let i=0;i<=last;i++){
      ctx.fillStyle=i===last?'#ffdf96':'#acddd3'
      ctx.fillText(halls[i].name,X(halls[i].x),Y(aisle-halls[i].d-1.3),sx*(halls[i].w*2+2))
    }
  }
  if(last>=3)for(const p of counters)dot({...p,z:p.z-2},p.kind==='shop'?'#ffdf83':'#ff9554',big?11:6)
  for(const e of [...g.wild,...g.enemies])dot(e,'#ff665c',big?11:5)
  if(g.explore.pin)dot(g.explore.pin,'#69fff0',big?12:7)
  dot(g.hero,'#fff5c6',big?14:8)
  ctx.restore()
}
