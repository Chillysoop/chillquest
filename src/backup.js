import { resumeCampaign } from './game.js'
import { callings } from './callings.js'

const maxBytes = 16 * 1024 * 1024
const tag = 'Chillquest campaign 1'
// This checksum catches truncation and accidental edits. Validation is separate.
function checksum(data) {
  let hash = 2166136261
  for (let i = 0; i < data.length; i++) hash = Math.imul(hash ^ data.charCodeAt(i), 16777619)
  return (hash >>> 0).toString(16)
}
export function packCampaign(g) {
  if(g.hardcore)return null
  const state = { ...g, fx: [], savedAt: Date.now() }
  return JSON.stringify({ format: tag, checksum: checksum(JSON.stringify(state)), state })
}
export function downloadBackup(g) {
  if(g.hardcore)return false
  const name = (g.campaignName || 'Adventure').replace(/[^a-z0-9_-]+/gi, '-').slice(0, 32)
  const file = new Blob([packCampaign(g)], { type: 'application/json' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.download =
    'Chillquest-' + name + '-Lv' + g.level + '-' + new Date().toISOString().slice(0, 10) + '.json'
  link.href = url
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
function validHero(g) {
  return (
    callings.includes(g?.archetype) &&
    typeof g.heroName === 'string' &&
    Number.isFinite(g.hero?.hp) &&
    Number.isFinite(g.hero.x) &&
    Number.isFinite(g.hero.z) &&
    Array.isArray(g.slots) &&
    Array.isArray(g.build) &&
    Array.isArray(g.gear) &&
    Array.isArray(g.plans) &&
    g.plans.length === 3 &&
    g.plans.every((p) => typeof p?.name === 'string') &&
    g.gear.every((it) => it && Number.isInteger(it.slot))
  )
}
export function unpackCampaign(text) {
  try {
    if (!text || text.length > maxBytes) return null
    const envelope = JSON.parse(text, (k, v) => {
      if (['__proto__', 'constructor', 'prototype'].includes(k) || /[<>"\x00-\x1f]/.test(k)) throw Error()
      if (typeof v === 'number' && !Number.isFinite(v)) throw Error()
      return v
    })
    const g = envelope.state
    if (g?.hardcore || envelope.format !== tag || checksum(JSON.stringify(g)) !== envelope.checksum) return null
    if (!Number.isInteger(g.level) || g.level < 1 || !validHero(g) || (g.partner && !validHero(g.partner)))
      return null
    if (
      !['walk', 'discover', 'fight', 'door', 'town', 'offer', 'stop', 'dead', 'win'].includes(g.phase) ||
      (g.mode && !['idle', 'chill', 'active'].includes(g.mode)) ||
      !Number.isInteger(g.area) ||
      g.area < 0 ||
      g.area > 8 ||
      !g.explore ||
      !g.stats ||
      !Number.isFinite(g.seconds) ||
      !Array.isArray(g.fx) ||
      !['wild', 'log', 'storage', 'overflow', 'bag', 'enemies', 'shop', 'stops'].every((k) =>
        Array.isArray(g[k]),
      )
    )
      return null
    // Campaign and tactic labels are user-provided, escaped by their renderers.
    const names = new Set([g, ...g.plans, ...(g.partner?.plans || [])])
    for (const owner of [g, g.partner])
      for (const page of Object.values(owner?.classBook || {}))
        for (const plan of page.plans || []) names.add(plan)
    function check(value, depth = 0) {
      if (depth > 60) throw Error()
      if (!value || typeof value !== 'object') return
      for (const [k, v] of Object.entries(value)) {
        if (typeof v === 'string') {
          if (v.length > 4096) throw Error()
          if (names.has(value) && (k === 'name' || k === 'campaignName')) continue
          if (/<[!/?A-Za-z]/.test(v)) throw Error()
        } else check(v, depth + 1)
      }
    }
    check(g)
    if (g.campaignName != null && typeof g.campaignName !== 'string') return null
    g.fx = []
    return resumeCampaign(g)
  } catch {
    return null
  }
}
export async function loadBackup(file) {
  if (!file || file.size > maxBytes) return null
  try {
    return unpackCampaign(await file.text())
  } catch {
    return null
  }
}
