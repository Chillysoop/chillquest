// Sizes are in CSS pixels at the reference camera scale. Only crits use yellow.
const styles = {
  hit: ['#ffffff', 41],
  bleed: ['#ff879c', 31],
  venom: ['#b0ef72', 31],
  void: ['#d9a2ff', 37],
  crit: ['#ffec15', 58],
  hurt: ['#ff8278', 38],
  heal: ['#85ff9a', 34],
  block: ['#a9edff', 29],
  linked: ['#73ffdb', 30],
  phase: ['#ffc29a', 34],
}
const offsets = new WeakMap()
const limit = (x, a, b) => Math.max(a, Math.min(x, b))

function obstacles(canvas) {
  const { left, top } = canvas.getBoundingClientRect()
  const boxes = []
  for (const el of document.querySelectorAll(
    '#overlay > .plate, #overlay > .zone, .playback, #boss, #spend, #journal, #auto, #status, #tour',
  )) {
    const r = el.getBoundingClientRect()
    if (r.width && r.height)
      boxes.push({
        x: r.left - left + r.width / 2,
        y: r.top - top + r.height / 2,
        w: r.width / 2,
        h: r.height / 2,
      })
  }
  return boxes
}

// Reserve the arc at impact. A number keeps its place when the one above it fades.
function position(x, y, w, h, rise, side, width, height, boxes) {
  let best,
    min = Infinity
  for (const [a, b] of [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, -1],
    [1, -1],
    [-1, -1],
    [1, 1],
    [-1, 1],
    [0, -2],
    [2, 0],
    [-2, 0],
    [0, 1],
    [1, 2],
    [-1, 2],
  ]) {
    const cx = limit(x + a * side * (2 * w + 6), w + 3, width - w - 3)
    const cy = limit(y + b * (2 * h + 6), h + rise + 3, height - h - 3)
    let cost = Math.abs(cx - x) + Math.abs(cy - y) * 1.05
    for (const r of boxes) {
      const dx = r.w + w - Math.abs(r.x - cx),
        dy = r.h + h + rise / 2 - Math.abs(r.y - cy + rise / 2)
      if (dx > 0 && dy > 0) cost += Math.min(dx, dy) * 14
    }
    if (cost < min) {
      best = { dx: cx - x, dy: cy - y, width, height }
      min = cost
    }
    if (cost === 0) break
  }
  return best
}

function glint(ctx, x, y, r) {
  ctx.beginPath()
  for (let j = 0; j < 8; j++) {
    const angle = (j * Math.PI) / 4,
      length = j % 2 ? r * 0.31 : r
    ctx.lineTo(x + length * Math.cos(angle), y + length * Math.sin(angle) * 1.18)
  }
  ctx.closePath()
  ctx.lineWidth = r * 0.33
  ctx.stroke()
  ctx.fill()
}

export function drawNumbers(ctx, fx, xy, width, height, sc, bars, quiet = false) {
  const labels = fx.filter(e=>e.type==='text'&&e.life>0).reverse()
    .sort((a,b)=>Number(b.kind==='crit')-Number(a.kind==='crit')).slice(0,width<600?7:14)
  if (!labels.length) return
  const factor = limit(sc, 0.71, 1.33)
  const rise = quiet ? 0 : 32 * factor
  const boxes = [...bars]
  let measured=false
  const drawn=[]
  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  for (const e of labels) {
    const [fill, size] = e.color ? [e.color, 30] : styles[e.kind] || styles.hit
    const critical = e.kind === 'crit'
    const time = 1 - e.life / e.max
    const [x, head] = xy(e.x, e.z, e.h)
    const y = head - (critical ? 45 : 39) * factor
    const font = Math.round(size * factor)
    ctx.font = font + 'px Jersey, sans-serif'
    const w = ctx.measureText(e.text).width / 2 + (critical ? 13 : 5) * factor,
      h = font * 0.37
    let offset = offsets.get(e)
    if (!offset || offset.width !== width || offset.height !== height || offset.quiet !== quiet) {
      if(!measured){boxes.push(...obstacles(ctx.canvas));measured=true}
      // Reserve the largest size of the initial pulse before nearby hits arrive.
      offset = position(x, y, w*1.25+4, font*.58+2, rise, e.drift < 0 ? -1 : 1, width, height, boxes)
      offset.quiet = quiet
      offsets.set(e, offset)
    }
    const pop = quiet ? 0 : Math.sin(Math.PI * Math.min(time / 0.23, 1))
    const zoom = 1 + (critical ? 0.23 : 0.14) * pop
    const margin = w * zoom + 6
    const cx = limit(x + offset.dx + (quiet ? 0 : e.drift * factor * 20 * time), margin, width - margin)
    const lift = rise * (time * 1.55 - 0.55 * time * time)
    const cy = limit(y + offset.dy - lift, h * zoom + 5, height - h * zoom - 5)
    // Recheck actual screen positions after drift, camera motion and zoom.
    const rw=w*zoom+2,rh=font*.46*zoom+2
    if(drawn.some(b=>Math.abs(cx-b.x)<rw+b.w && Math.abs(cy-b.y)<rh+b.h))continue
    drawn.push({x:cx,y:cy,w:rw,h:rh})
    boxes.push({ x: cx, y: cy - (rise - lift) / 2, w:w*1.25+4, h:font*.58+2 + (rise - lift) / 2 })
    ctx.save()
    ctx.globalAlpha = Math.min(1, e.life / 0.23)
    ctx.translate(Math.round(cx), Math.round(cy))
    ctx.scale(zoom, zoom)
    ctx.strokeStyle = '#211527'
    ctx.lineWidth = font * 0.16
    ctx.strokeText(e.text, 0, 0)
    ctx.fillStyle = critical ? '#a84608' : '#4c3245'
    ctx.fillText(e.text, 0, 2 * factor)
    ctx.fillStyle = fill
    ctx.fillText(e.text, 0, 0)
    if (critical) {
      glint(ctx, w - 5 * factor, -h * 0.63, (7 + 2 * pop) * factor)
      glint(ctx, -w + 5 * factor, h * 0.3, 4.7 * factor)
    }
    ctx.restore()
  }
  ctx.restore()
}
