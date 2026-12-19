// Use the paintings’ 1672 × 941 coordinates for all ambient motion.
export function paintTitle(canvas) {
  const ctx = canvas.getContext('2d')
  const el = canvas.closest('dialog')
  canvas.width = 1672
  canvas.height = 941
  let frame,
    last = -1000
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function hearth(x, y, t, size) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(size, size)
    const radius = 122 + Math.sin(t * 0.008) * 9 + Math.cos(t * 0.017) * 8
    const flame = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
    flame.addColorStop(0, '#ffed808c')
    flame.addColorStop(0.4, '#ff921f4a')
    flame.addColorStop(1, '#ff501000')
    ctx.fillStyle = flame
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2)
    for (let j = 0; j < 23; j++) {
      const p = (t * 0.00035 + j * 0.38) % 1
      const rise = p * 168
      const drift = Math.sin(j * 3.5 + rise * 0.04) * 14 + Math.cos(j * 2) * 18 + rise * 0.13
      ctx.globalAlpha = (1 - p) * 0.95
      ctx.fillStyle = j % 3 ? '#ffcf53' : '#fffad4'
      ctx.beginPath()
      ctx.moveTo(drift, -rise)
      ctx.lineTo(drift + 3, -rise - 5)
      ctx.lineTo(drift + 2, -rise + 2)
      ctx.fill()
    }
    ctx.restore()
  }
  function glow(x, y, radius, color, t) {
    const r = radius * (1 + Math.sin(t * 0.0024) * 0.12)
    const pool = ctx.createRadialGradient(x, y, 0, x, y, r)
    pool.addColorStop(0, color)
    pool.addColorStop(1, color.slice(0, 7) + '00')
    ctx.fillStyle = pool
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  function water(x, y, depth, width, t) {
    ctx.fillStyle = '#ffe892a8'
    for (let j = 0; j < 18; j++) {
      const phase = t * 0.0017 + j * 8.4
      const v = (j + Math.sin(phase) * 0.5) / 18
      const w = (4 + 3.7 * Math.sin(phase)) * (1 + v)
      ctx.fillRect(x + width * Math.sin(3.9 * j + t * 0.00055) - w / 2, y + depth * v, w, 1.55)
    }
  }
  function falls(x, y, length, drift, t) {
    ctx.fillStyle = '#fffde85e'
    for (let j = 0; j < 14; j++) {
      const v = (t * (0.00048 + j % 3 * 0.0001) + j * 0.33) % 1
      ctx.fillRect(x + Math.sin(9 * j) * 5 + drift * v, y + length * v, 1.8, v * 14 + 2)
    }
  }
  function landscape(kind, t) {
    switch (kind) {
      case 'ranger':
        hearth(1099, 720, t, 0.81)
        falls(987, 285, 103, -7, t)
        falls(741, 340, 79, -13, t + 200)
        break
      case 'arcanist':
        glow(1186, 542, 46, '#64e8ffab', t)
        glow(976, 255, 58, '#ffd07d88', t)
        water(1007, 491, 60, 41, t)
        break
      case 'vanguard':
        falls(927, 278, 217, -15, t)
        falls(846, 412, 91, -47, t + 250)
        glow(900, 523, 79, '#ffefd857', t)
        break
      case 'reaver':
        glow(1162, 756, 89, '#ffb84bac', t)
        glow(1115, 107, 48, '#ffda95b5', t + 150)
        water(984, 584, 111, 48, t)
        break
    }
  }
  const draw = (t) => {
    if (!el.open || reduced.matches) return
    frame = requestAnimationFrame(draw)
    if (t - last < 65) return
    last = t
    ctx.clearRect(0, 0, 1672, 941)
    const page = el.dataset.page
    if (page === 'classes' || page === 'look') {
      hearth(100, 552, t, 0.86)
      hearth(1568, 552, t + 171, 0.86)
    } else if (page === 'home') {
      if (el.dataset.lead) return landscape(el.dataset.lead, t)
      hearth(1086, 757, t, 1)
      // Flecks of sunset reflected between the two shores.
      for (let j = 0; j < 28; j++) {
        const v = j / 28
        const x = 1103 + Math.sin(4 * j + t * 0.001) * (37 - 18 * v)
        const w = (10 + Math.sin(9 * j + t * 0.002) * 9) * (1 - v * 0.5)
        ctx.fillStyle = '#fff2a9ac'
        ctx.fillRect(x, 463 + v * 87, w, 1.7)
      }
    }
  }
  const refresh = () => {
    cancelAnimationFrame(frame)
    ctx.clearRect(0, 0, 1672, 941)
    if (!reduced.matches) frame = requestAnimationFrame(draw)
  }
  reduced.addEventListener('change', refresh)
  refresh()
  return () => {
    cancelAnimationFrame(frame)
    reduced.removeEventListener('change', refresh)
    ctx.clearRect(0, 0, 1672, 941)
  }
}
