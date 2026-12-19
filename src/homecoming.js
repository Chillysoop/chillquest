// Three campaign facts, independent of the scrolling log. Persistent clues and
// the actual gear still belong to their original systems. A note grants nothing.
export const landingLead = 'The ferryman’s bell was stolen. Look for the Bell Keeper in Thornwatch Crypt.'
export const sections = ['place', 'find', 'lead']
export const unread = (g) => (g.homecoming?.seq || 0) > (g.homecoming?.read || 0)
export function remember(g, kind, key, text, target, meta = {}) {
  g = g.root || g
  const book = (g.homecoming ??= { seq: 0, read: 0 })
  if (!sections.includes(kind)) return
  const old = book[kind]
  if (old?.key === key && old.text === text) return
  // A later ordinary upgrade must not bury a pinned find in a busy Idle run.
  if (kind === 'find' && old?.seq > book.read && old.weight > meta.weight && locateFind(g, old.id)) return
  book[kind] = { key, text, target, ...meta, seq: ++book.seq }
}
export function locateFind(g, id) {
  for (const [place, list, owner] of [
    ['Pack', g.bag], ['Held', g.overflow], ['Town chest', g.storage],
    ['Worn', g.gear, g],
  ]) {
    const index = list?.findIndex(it => it.id === id && !it.empty) ?? -1
    if (index >= 0) return { place, index, owner, it: list[index] }
  }
}
export function recordFindNote(g, it, pin, upgrade) {
  const [text, weight] =
    pin ? ['Pinned · ' + pin, 8] :
    it.worldItem != null ? ['World treasure', 7] :
    it.relic ? ['Relic power', 6] :
    it.bossTrait ? ['Signature from ' + it.trophy, 5] :
    it.hunted ? ['Loot hunt reward', 4] :
    Object.values(it.rolls || {}).some(v => v.greater) ? ['Greater roll', 3] :
    it.infusion != null ? ['Infused gear', 2] :
    upgrade ? ['Possible upgrade for ' + upgrade.heroName, 1] : []
  if (text) remember(g, 'find', 'item-' + it.id, text, 'item', { id: it.id, name: it.name, weight })
}
export function homeNotes(g, recent = false) {
  const book = g.homecoming
  if (!book) return []
  return sections.flatMap((kind, index) => {
    const note = book[kind]
    if (!note || (!recent && note.seq <= book.read)) return []
    if (note.target === 'shore' && note.key === 'second-rope')
      return [{ ...note, index, text: landingLead }]
    if (kind !== 'find') return [{ ...note, index }]
    const entry = locateFind(g, note.id)
    return [{
      ...note, index,
      text: entry
        ? entry.it.name + ' · ' + note.text + ' · ' + (entry.owner?.heroName || entry.place)
        : note.name + ' · No longer carried or stored',
      target: entry ? 'item' : 'treasures',
    }]
  })
}
export function markRead(g) {
  if (g.homecoming) g.homecoming.read = g.homecoming.seq
}
