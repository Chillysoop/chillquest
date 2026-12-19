import { forms } from './callings.js'

// A cast is one sound event even if it strikes several targets. Keep the
// audio out of saved campaigns, combat RNG and the lifetime of visual effects.
const pending = new WeakMap()
// Layer existing rotating sound takes, using the weapon as the attack and
// a quieter class effect as the tail. No additional files in the download.
const layers={
  vanguard:[[2,'hook'],[1,'maul'],[4,'blade']],
  arcanist:[[2,'wand'],[1,'orb'],[4,'focus']],
  ranger:[[1,'shortbow'],[2,'arbalest'],[4,'longbow']],
  reaver:[[1,'reaper'],[3,'sickle'],[2,'hook']]
}
export function queueAction(g, action) {
  const world = g.root || g
  if (!world.sound) return
  let batch = pending.get(world)
  if (!batch) pending.set(world, batch = [])
  if (batch.length >= 12) return
  const kind = g.archetype || 'vanguard'
  const weapon = action === 0 ? g.gear[0]?.weapon || forms[kind][0] : null
  const layer=layers[kind]?.[action-5]
  if(layer)action=layer[0]
  batch.push({
    key: typeof action === 'number' ? kind + '_' + action : action,
    weapon:layer?.[1]||weapon, x:g.hero.x
  })
}
export function takeActions(world) {
  const batch = pending.get(world)
  if (batch) pending.delete(world)
  return batch
}

// One independent bag per sound. All three takes play before a refill.
// Never repeat the last take at a bag boundary, even across battles.
export function rotation(seed = 92173) {
  const bags = new Map()
  const draw = n => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor(seed / 4294967296 * n)
  }
  return key => {
    let bag = bags.get(key)
    if (!bag) bags.set(key, bag = { pool: [], last: -1 })
    if (!bag.pool.length) {
      bag.pool = [0, 1, 2]
      if (bag.last !== -1) {
        bag.pool.splice(bag.last, 1)
        const next = bag.pool.splice(draw(2), 1)[0]
        bag.pool.push(bag.last)
        return bag.last = next
      }
    }
    return bag.last = bag.pool.splice(draw(bag.pool.length), 1)[0]
  }
}

