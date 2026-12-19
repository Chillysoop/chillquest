import { paidItem } from './living.js'
import { sell } from './game.js'
import { positions, isRing } from './equipment.js'

export function goldValue(it, label = false) {
  if (!it || it.empty) return ''
  // Only the purchase price includes temporary town discounts.
  if (it.retail != null) {
    it = {...it}
    paidItem(it)
  }
  const n = sell(it)
  if (!Number.isFinite(n)) return ''
  return '<span class="itemGold" data-gold="'+n+'" title="Sell value · '+n+' gold" aria-label="Sell value '+n+' gold">'+
    (label ? 'Sell value ' : '')+'<i aria-hidden="true"></i>'+n+'</span>'
}

const type = it => isRing(it.slot) ? 'Ring' : positions[it.slot]
const labels = ['Value', 'Rarity', 'Type']
const byValue = (a,b) => sell(b.it)-sell(a.it)
const byRarity = (a,b) => b.it.quality-a.it.quality
const byType = (a,b) => type(a.it).localeCompare(type(b.it),'en')
const keys = [byValue,byRarity,byType]

// Sort only the view. Transfers and pack selections still use the original
// indices, and Idle's gear decisions see the same collection in the same order.
export function orderedItems(rows, sort, fallback) {
  const compare = keys[Math.abs(sort)-1]
  if (!compare) return fallback ? [...rows].sort(fallback) : rows
  return [...rows].sort((a,b)=>Math.sign(sort)*compare(a,b) || byValue(a,b) ||
    byRarity(a,b) || byType(a,b) || a.it.name.localeCompare(b.it.name,'en') || a.i-b.i)
}

export function sortBar(g, bank) {
  const action=bank?'vaultSort':'packSort'
  const sort=g[action]||0
  return '<div class="itemSort" role="group" aria-label="Sort '+(bank?'town chest':'backpack')+'"><span>Sort</span>'+
    labels.map((label,i)=>{
      const active=Math.abs(sort)===i+1
      const up=active && (i===2 ? sort>0 : sort<0)
      const hint=active?'Reverse order':i===2?'Equipment slot A to Z':i===1?'Rarest first':'Highest sell value first'
      return '<button type="button" data-act="'+action+'" data-id="'+(i+1)+'" aria-pressed="'+active+'" title="'+hint+'">'+
        label+(active?(up?' ↑':' ↓'):'')+'</button>'
    }).join('')+(sort?'<button type="button" class="sortClear" data-act="'+action+'" data-id="0" aria-label="Restore default order" title="Restore default order">↺</button>':'')+'</div>'
}
