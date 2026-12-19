// Simulation and scenery use the same world coordinates, including the side paths.
export const span = 132
// The old caravan road bends south twice. These indices describe the
// surrounding landscape. They never bound movement or split the map.
export const pitch = 120
export const bounds = { left: -12, right: 408, top: -72, bottom: 288 }
export const row = (a) => Math.floor(a / 3)
export const base = (a) => row(a) * pitch
export const direction = (a) => (row(a) === 1 ? -1 : 1)
export const entry = (a) => (direction(a) > 0 ? (a % 3) * span : (3 - (a % 3)) * span)
export const along = (a, u) => entry(a) + direction(a) * u
export const offset = (a, x) => direction(a) * (x - entry(a))
export const section = (x, z = 0) => {
  const j = Math.max(0, Math.min(2, Math.floor((z + 72) / pitch)))
  const i = Math.max(0, Math.min(2, Math.floor(x / span)))
  return j * 3 + (j === 1 ? 2 - i : i)
}
const pi = Math.PI,
  sin = Math.sin
const side = (area) => (area % 2 === 0 ? 1 : -1)
export function road(x, area = section(x)) {
  const t = (offset(area, x) * pi * 2) / span
  return (
    base(area) +
    (side(area) * (2.08 * sin(t * 3) + 1.16 * sin(t * 5) + 0.49 * sin(t * 7)) +
      (area % 3) * 0.73 * sin(t * 2))
  )
}
export function route(x, a = section(x)) {
  const u = offset(a, x)
  const spur = (mid, length) =>
    Math.abs(u - mid) < length ? Math.cos(((u - mid) * pi) / (2 * length)) ** 2 : 0
  return road(x, a) + side(a) * (3.35 * spur(39, 8.8) - 3.8 * spur(92, 10))
}
export function ford(x, a = section(x)) {
  return along(a, offset(a, x) < 50 ? 15.6 : 76.8)
}
export function waypoints(area) {
  const at = (u) => along(area, u)
  const reverse = area % 3 === 1
  return [
    [22.5, reverse ? 'forge' : 'shop'],
    [39, 'chest'],
    [68, reverse ? 'shop' : 'forge'],
    [92, 'shrine'],
    [120, 'guardian'],
    [132, 'exit'],
  ].map(([offset, kind]) => ({ kind, x: at(offset), z: route(at(offset), area), visited: false }))
}
// Two fixed landmarks on the main road in each district. Their positions
// are independent of the uncharted dungeon entrances and side trails.
export function waystone(area, bank) {
  const x = along(area, bank ? 98 : 47)
  return { x, z: route(x, area), area, bank, id: 2 * area + bank, title: bank ? 'Highroad' : 'Lowroad' }
}
export const labels = {
  quest: 'Traveler',
  shop: 'Trail merchant',
  forge: 'Wayside forge',
  chest: 'Hidden cache',
  shrine: 'Wildspring',
  guardian: 'Guardian',
  exit: 'Trail end',
}
export const marker = {
  quest: 'map',
  shop: 'shop',
  forge: 'forge',
  chest: 'bag',
  shrine: 'leaf',
  guardian: 'attack',
  exit: 'map',
}
export const isTown = (kind) => kind === 'shop' || kind === 'forge'
export function progress(g) {
  return Math.max(0, Math.min(span, Math.floor(offset(g.area, g.trail) + 0.0001)))
}
export const here = (g, kind) =>
  g.town
    ? g.town.at === kind && !g.town.target
    : g.phase === 'stop' && g.site === kind && Math.abs(g.hero.x - g.trail) < 0.25
export const nextStop = (g) => g.stops.find((s) => !s.visited)
