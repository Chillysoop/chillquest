import { packNearFull } from './equipment.js'
// Player decisions belong to the campaign, independently of the playback
// button and open menus. Never use wall time to answer a question in Base.
export const pauseOptions = [
  ['trades', 'Shops and forges'],
  ['doors', 'Caves and dungeons'],
  ['rewards', 'Quest and contract rewards'],
  ['levels', 'Level-ups after combat'],
]
export const pauseOn = (g, key) => g.pauses?.[key] !== false
export function offerMode(g) {
  return g.baseQuests === false ? 'Skip' : pauseOn(g, 'offers') ? 'Ask' : 'Accept'
}
export function cycleOffers(g) {
  const mode = offerMode(g)
  g.baseQuests = mode !== 'Ask'
  g.pauses ??= {}
  g.pauses.singleJob = false
  g.pauses.offers = mode !== 'Skip'
}

export function decision(g) {
  if (g.idle || g.phase === 'dead' || g.phase === 'win') return null
  if (g.firstLight?.entry?.compare && !g.assistance?.gear) return 'roadGear'
  if (g.town?.prologue === 'talk') return 'hearth'
  if (g.phase === 'walk' && g.explore?.regroup && !g.enemies.length) return 'regroup'
  if (g.review && (g.review.council || pauseOn(g, 'rewards'))) return 'reward'
  if (g.town?.trade && pauseOn(g, 'trades')) return 'trade'
  if ((g.phase === 'offer' || g.town?.invite) && offerMode(g) === 'Ask') return 'offer'
  if (g.phase === 'stop' && pauseOn(g, 'trades')) return 'stop'
  if (
    g.deep?.portal &&
    !g.town &&
    !g.enemies.length &&
    ((g.phase === 'walk' && g.deep.portal.ask) ||
      (g.phase === 'discover' &&
        (g.site === 'portal' || (g.site === 'bounty' && g.contract?.paid)) &&
        pauseOn(g, 'doors') && (!g.pauses?.selectDoors || g.manual || g.policy===3 || g.bag.length+g.overflow.length>=packNearFull)))
  )
    return 'exit'
  if (g.phase === 'discover' && g.site === 'descent' && pauseOn(g, 'doors')) return 'descent'
  if (g.phase === 'door' && pauseOn(g, 'doors') && !(g.routineDoor && g.pauses?.selectDoors && !g.manual && g.policy!==3)) return 'door'
  if (
    (g.pendingLevel || g.invitation) &&
    !g.enemies.length &&
    !g.hero.motion &&
    !g.explore.retreat &&
    (g.phase === 'walk' || (g.phase === 'town' && !g.town.invite))
  )
    return g.invitation ? 'alliance' : 'level'
  return null
}

// Record the item identity at payout. The UI can reopen the same comparison
// after saving, sorting, equipping or switching heroes without granting it twice.
export function reviewReward(g, it, quest, extra = {}) {
  if (g.idle || (!pauseOn(g, 'rewards') && !extra.council)) return
  g.review = {
    title: quest.title || quest.name,
    item: it.id,
    name: it.name,
    slot: it.slot,
    quality: it.quality,
    gold: quest.gold,
    gems: quest.gems,
    xp: quest.xp,
    ...extra,
  }
}

export function clearReview(g) {
  if (g.explore) delete g.explore.regroup
  delete g.review
  delete g.pendingLevel
  delete g.invitation
  if (g.town) delete g.town.trade
}
