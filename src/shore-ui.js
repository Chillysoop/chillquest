import { towns } from './settlements.js'
import { here } from './road.js'
import { decision } from './decisions.js'
import { canPin } from './scout.js'
import { html } from './tactics.js'
import {
  canBorrow,
  canMarkWharf,
  fenVisiting,
  findPossession,
  innContact,
  locateBell,
  rivalOf,
  sighted,
} from './shore.js'

function line(title, detail, tools = '', resolved = false, next = '') {
  return (
    '<article class="questPaper shoreLead' +
    (resolved ? ' kept' : '') +
    '">' +
    '<div><strong>' +
    html(title) +
    '</strong><p>' +
    html(detail) +
    '</p>' +
    (next ? '<div class="nextAction">' + html(next) + '</div>' : '') +
    '</div>' +
    (tools ? '<div class="shoreTools">' + tools + '</div>' : '') +
    '</article>'
  )
}
function walk(g, btn, town, key) {
  if (g.town?.id !== town.id || g.town.depart != null || decision(g) || !g.settlements[town.id].seen[key])
    return ''
  const i = town.places.findIndex((p) => p.kind === key)
  return btn('visit', 'Visit ' + (town.places[i].owner || town.places[i].title), i, 'mini')
}
export function itemStory(g, it) {
  const text =
    g.keepsake && it.id === g.keepsake.id
      ? 'Worn when Runa was freed · Kilnreach' + (g.keepsake.display ? ' · Cast in bronze' : '')
      : it.relic === 'undertow' && g.shore?.sawCycle != null && !g.shore.answered
        ? 'Wear the Undertow Bell beside the empty bell rope at the old ferry landing.'
        : ''
  return text ? '<small class="shoreEtching">' + text + '</small>' : ''
}
function bell(g, btn, counter = false) {
  const s = g.shore,
    region = g.settlements.hearthmere
  if (s?.sawCycle == null || (counter && g.town?.id !== 'hearthmere')) return ''
  const visit = counter ? '' : walk(g, btn, towns[0], 'localJob')
  if (s.lit)
    return line(
      'The ferryman’s last ticket',
      'Fen hangs a second lantern at the landing for her father. “Dad cut a notch for each passenger. He made this ticket the day he went missing. One for him and one for me.”',
      '', true,
    )
  if (s.tally) {
    if (!fenVisiting(g))
      return line(
        'Find the ferryman’s daughter',
        'The wooden ticket is tied with a red ribbon. Fen went looking for her father at the old landing and hasn’t come home.',
        visit, false,
        region.jobs[1] === 'active' ? 'Finish rescuing Fen in One Last Passenger. Then take the ticket to the ferry desk.'
          : 'Ask Nell at the Hearthmere ferry desk about One Last Passenger. Rescue Fen first.',
      )
    return line(
      'Return the ticket to Fen',
      counter ? 'Fen reaches for the ticket. “That’s my red ribbon. Where did you find this?”'
        : 'The ferryman asked you to give his daughter the wooden ticket. Fen is waiting with Nell in Hearthmere.',
      counter ? btn('shoreFen', 'Give Fen the ticket', 0, 'goldbtn') : visit, false,
      counter ? '' : 'Give Fen the ticket at the ferry desk.',
    )
  }
  const reminder = !sighted(g) ? ' Find the old landing again on this journey.' :
    g.town ? ' Leave town to pin the landing.' : ''
  const mark = canMarkWharf(g) ? btn('shorePin', s.answered ? 'Pin ticket' : 'Pin landing', 0, 'mini') : ''
  if (s.answered)
    return line(
      'Take the ferryman’s ticket',
      'A drowned ferryman lifts the broken boards out of the river. “I’ve raised the dock. Please take my ticket back to my daughter, Fen.”',
      mark, false, 'Walk to the end of the raised dock and pick up the wooden ticket.' + reminder,
    )
  if (s.loan)
    return line(
      'Call the drowned ferryman',
      'Nell gave you the iron striker from the old ferry bell. It can still call the ferryman.',
      mark, false, 'Walk up to the empty bell rope at the old ferry landing. The clapper works automatically.' + reminder,
    )
  if (canBorrow(g))
    return line(
      'Borrow a bell clapper',
      counter ? 'Nell reaches into her toolbox. “I kept the iron piece that rings the bell. Tap it against the post at the old landing. He’ll hear it.”'
        : 'You defeated the Bell Keeper, but you don’t have the Undertow Bell. Nell kept a spare clapper that can call the ferryman.',
      counter ? btn('shoreLoan', 'Borrow clapper', 0, 'goldbtn') : visit, false,
      counter ? '' : 'Ask Nell for the clapper at the Hearthmere ferry desk.',
    )
  const bell = locateBell(g)
  const hook = 'A wet hand reaches up between the boards of the old dock. It tugs twice on an empty bell rope, then slips back underwater.'
  if (bell) {
    const step = {
      'equipped':'You’re wearing the Undertow Bell. Walk up to the empty rope.',
      'in your pack':'Equip the Undertow Bell from your pack and walk up to the empty rope.',
      'in the town chest':'Take the Undertow Bell from the town chest. Equip it and return to the empty rope.',
      'in held loot':'Move the Undertow Bell from held loot to your pack. Equip it and return to the empty rope.',
      'on the ground':'Pick up the Undertow Bell, equip it and return to the empty rope.',
    }[bell.where]
    return line('Ring the missing bell', 'A wet hand tugs at the cut rope beneath the old dock. The name on the post matches the Undertow Bell you found.', mark, false, step + reminder)
  }
  return line(
    'Investigate the old ferry landing',
    hook + ' A notice nailed to the post says the Bell Keeper stole the Undertow Bell.',
    '', false, 'Defeat the Bell Keeper in Thornwatch Crypt. Wear the Undertow Bell when you return to the dock.' + (!sighted(g)?reminder:''),
  )
}
function order(g, btn, counter = false) {
  const r = rivalOf(g)
  if (!r) return ''
  const o = g.tornOrder,
    t = innContact(g) || towns.find((v) => v.id === o.contact)
  if (counter && t?.id !== g.town?.id) return ''
  const owner = t
    ? t.owners[1] + ' at the ' + t.name + ' apothecary'
    : 'the apothecary in any town'
  const visit = counter || !t ? '' : walk(g, btn, t, 'brew')
  if (o.closed)
    return line(
      'End the illegal tolls · Complete',
      r.name + ' is dead. The order to rob passing wagons hangs over the hearth in ' + (t?.name || 'town') + '. “The wagoners cross for free again.”',
      '',
      true,
    )
  if (r.state === 'slain')
    return line('Report the captain’s death', r.name + ' is dead. The wagon drivers still think the road is unsafe.', visit, false, 'Take the torn order to ' + owner + '.')
  const place = g.settlements[r.guild].unlocked
    ? towns.find((v) => v.id === r.guild).name
    : 'a settlement'
  const raid = r.state === 'raid'
  const state = raid
    ? 'Besieging ' + place
    : r.state === 'marching'
      ? 'Marching toward ' + place
      : 'Back in the field'
  const title = 'Stop ' + r.name + ' · ' + state
  if (!o.contact)
    return line(
      title,
      'The captain dropped a torn order while escaping. It tells the guards to rob every wagon that passes through the gate.',
      visit, false, 'Show the seal on the order to ' + owner + '.',
    )
  const region = towns.findIndex((v) => v.id === r.guild)
  const pin =
    !counter &&
    raid &&
    g.atlas[towns[region].area]?.seen.settlement &&
    g.settlements[r.guild].unlocked &&
    canPin(g) &&
    !g.contract &&
    !decision(g)
      ? btn('defendRoad', 'Pin gate road', region, 'mini')
      : ''
  return line(
    title,
    (t?.owners[1] || 'The apothecary') + ' recognizes the seal. “That captain robbed every wagon on this road. Get past the guards and take the captain down first.”',
    btn('tactics', 'Edit tactics', 0, 'mini') + pin, false,
    'Choose Nemesis first in Tactics. The captain resists ' + (r.scar || 'physical') + ' damage. Use a different damage type.',
  )
}
function smith(g, btn, counter = false) {
  const m = g.keepsake
  if (!m || !g.settlements.kilnreach.smith || (counter && (!m.met || g.town?.id !== 'kilnreach')))
    return ''
  const item = findPossession(g, (it) => it.id === m.id)
  const now = !item
    ? '“Parted with it? I could still draw it with my eyes shut.”'
    : item.it.name !== m.name
      ? '“You’ve changed it since the rescue. I still recognize that mark.”'
      : item.where === 'in the town chest'
        ? '“Safe in the chest? Good. I remember every scratch.”'
        : '“I saw it through the smoke at the quarry.”'
  if (m.display)
    return line(
      'Runa · ' + m.name,
      'Runa hung a bronze copy of the gear you wore during her rescue above the forge in Kilnreach. ' + now,
      '',
      true,
    )
  return line(
    'Visit Runa at the forge',
    counter ? now + ' Runa offers to make a bronze copy of ' + m.name + '. She can work from memory.'
      : 'Runa remembers seeing ' + m.name + ' through the smoke when you freed her in the quarry. She wants to make a bronze copy for her stall.',
    counter ? btn('shoreCast', 'Display a replica', 0, 'goldbtn') : walk(g, btn, towns[1], 'forge'),
    false, counter ? '' : 'Talk to Runa at Varr’s forge in Kilnreach.',
  )
}
export function atCounter(g, btn, key) {
  if (!g.town || !here(g, key)) return ''
  const render = { localJob: bell, brew: order, forge: smith }[key]
  return render(g, btn, true)
}
export function shoreJournal(g, btn) {
  const rows = bell(g, btn) + order(g, btn) + smith(g, btn)
  return rows
    ? '<section id="shore-leads"><div class="subhead">Loose threads <span>Optional stories</span></div>' +
        rows +
        '</section>'
    : ''
}
