import {trace} from './combat-trace.js'
import { HARD } from './difficulty.js'
// A shipment from the ferry has washed ashore somewhere on the first road.
// A seed fixes both the scenery and the encounter, without rerolling the map.
export const cargoes = [
  {name:'The orchard cart', pack:32, tone:0xffa14d,
    clue:'Bite marks cover the cider barrels. Something dragged them uphill.',
    find:'The cider is intact. Refilled potions.', kind:'barrel',
    ground:[0xb9ba5b,0xcac464,0xbcb957,0xc9af55],moss:[0x938641,0x9d963d],
    tuft:[0xe48139,0xb48e36,0xffc458],bloom:[0xffe29a,0xe15636,0xf49544],leaves:[0xb04e2c,0xe57839,0xf4b641,0xfed872]},
  {name:'The dyer’s camp',pack:46,tone:0xc795ff,
    clue:'A torn bolt of purple silk runs from the river to the camp.',
    find:'Found 4 crystals sewn into the hem.', kind:'silk',
    ground:[0x86a080,0x89a48b,0x98ad8c,0x9caa8b],moss:[0x637960,0x607961],
    tuft:[0x988bc6,0x789d78,0xe1b0fc],bloom:[0xf6cafc,0x9663c9,0xde88fb],leaves:[0x537567,0x569584,0x9ca1a1,0x8ebf98]},
  {name:'The wrecked mail boat',pack:58,tone:0x67e4fc,
    clue:'Wet letters cling to the bank. A patrol has the courier’s strongbox.',
    find:'Recovered 32 gold in ferry fares.',kind:'boat',
    ground:[0x6ea590,0x6dad93,0x75b19a,0x73ac96],moss:[0x498476,0x49876b],
    tuft:[0x53816d,0x71c4ac,0xc9dcb4],bloom:[0xaef7ea,0xffffcf,0xb4dfeb],leaves:[0x3f8471,0x639f72,0x8fbf6f,0xc8d792]},
]
export const cargoAt = seed => cargoes[(seed >>> 0)%cargoes.length]
export function findCargo(g,book,awake,log){
  if(book.cargo || g.cycle || g.area!==0)return
  const cargo=cargoAt(book.seed)
  if(!awake.some(e=>e.pack===cargo.pack))return
  book.cargo={pack:cargo.pack}
  log(g,'map',cargo.name+' · '+cargo.clue,'#ffdb73')
}
export function recoverCargo(g,book,log){
  const c=book.cargo
  if(!c || c.done || [...g.wild,...g.enemies].some(e=>e.hp>0 && e.pack===c.pack))return
  c.done=true
  const cargo=cargoAt(book.seed)
  if(cargo.kind==='barrel'){
    const before=g.hero.hp
    g.kit=3
    g.hero.hp=Math.min(g.hero.max,g.hero.hp+Math.ceil(g.hero.max*.22))
    trace(g,'heal','Supplies',g.hero.hp-before,'HP')
  }
  else if(cargo.kind==='silk')g.gems+=4
  else g.gold+=32
  log(g,'bag',cargo.find,'#baf5b1')
}

// Two patrol formations. Both have a counter available to a level-one hero.
export function formation(g,e,others){
  // Keep the existing counters and combat labels. A retreated enemy
  // must lose the extra guard if the player lowers difficulty.
  if(e.hardGuard){
    delete e.hardGuard
    delete e.guardStyle
    delete e.lastType
    delete e.hardened
  }
  if(g.difficulty===HARD && (g.cycle || g.area>=2) && !e.guardStyle &&
    (e.elite || (g.cycle && (e.marshal || e.kind==='warden'))) && !e.bossKey){
    e.hardGuard=true
    e.guardStyle=others.some(q=>q!==e && q.pack===e.pack && !q.elite && !q.boss)?'escort':'mirror'
    return
  }
  if(g.area<2 || e.boss || e.elite || e.role || e.namedLeader || e.below || e.side || g.contract || g.outing)return
  if(e.pack===58 && e.champion && others.some(q=>q.pack===58 && q!==e))
    e.guardStyle='escort'
  if(e.pack===102 && e.champion)e.guardStyle='mirror'
}
export function guarded(g,e,element,tick){
  if(!e.guardStyle || e.stun>0 || e.breach>0 || e.rooted>0 || tick)return 1
  if(e.guardStyle==='escort')
    return !element && g.enemies.some(q=>q!==e && q.hp>0 && q.pack===e.pack) ? .45 : 1
  const type=element||'physical'
  if(e.lastType===type && g.seconds-e.lastHit<2.5){
    e.lastHit=g.seconds
    e.hardened=Math.min(3,(e.hardened||0)+1)
    return 1-e.hardened*.15
  }
  const broken=e.hardened>0 && e.lastType!==type
  e.lastType=type
  e.lastHit=g.seconds
  e.hardened=0
  return broken?1.35:1
}
export const counterHint = e=>e.guardStyle==='escort'?'Shield bearer · Defeat the escort or use elemental damage.':'Mirror hide · Alternate damage types to break its guard.'

