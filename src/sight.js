// The camera is presentation state, never part of a campaign. Keep its offset
// from the hero so several simulation steps can run between rendered frames.
const frames = new WeakMap()
export function frameSight(g, x, z, width, height, scale, pitch, shift) {
  frames.set(g, {
    floor: g.deep,
    area: g.area,
    close: g.closeView,
    x: x - g.hero.x,
    z: z - g.hero.z,
    halfW: width / (2 * scale),
    halfH: height / (2 * scale),
    sin: Math.sin(pitch),
    cos: Math.cos(pitch),
    shift,
  })
}
// A normal landscape view during startup, offline steps and headless play.
const standard = { x: 0, z: 0, halfW: 10.3, halfH: 6.44, sin: 0.5, cos: 0.866, shift: 0.54 }
const close = { ...standard, halfW: 5.85, halfH: 3.66, shift: 1.16 }
export function inView(g, p, height = 1, zOffset = 0, slack = 0) {
  const last = frames.get(g)
  const view =
    last && last.floor === g.deep && last.area === g.area && last.close === g.closeView
      ? last
      : g.closeView
        ? close
        : standard
  const x = p.x - g.hero.x - view.x
  const y = (p.z + zOffset - g.hero.z - view.z) * view.sin - height * view.cos + view.shift
  return Math.abs(x) <= view.halfW + slack && Math.abs(y) <= view.halfH + slack
}
export function landmarkInView(g, s) {
  if (s.kind.startsWith('cache') || s.kind === 'wild2' || s.kind === 'wild0') {
    const chest = { x: s.x + (s.kind === 'wild0' ? 0.28 : 0.84), z: s.z - 0.8 }
    return inView(g, chest, 0.45) || inView(g, s, 0.72)
  }
  if (s.role === 'valve') return inView(g, s, 1.14, -1.9) || inView(g, s, 0.3, -0.6)
  if (s.kind === 'settlement') return inView(g, s, 1.8) || inView(g, s, 0.15)
  return inView(g, s, 0.72)
}
