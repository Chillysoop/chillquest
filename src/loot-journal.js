import { climate, lootRun, infusions, favor, pulseText } from './drops.js'
import { positions, symbols } from './equipment.js'
import { guideLink } from './boss-guide.js'

export function infusionLine(it) {
  if (it.infusion == null) return ''
  return `<div class="infusionLine" style="--ink:${infusions[it.infusion].color}">✦ ${pulseText(it)}</div>`
}

export function treasures(g, btn, ico, district) {
  const record = lootRun(g)
  const local = infusions[climate(g)]
  const found = infusions.filter((a) => record.worldFound & (1 << a.id))
  return `<div class="lootJournal">
 <section class="lootLead" style="--ink:${local.color}">
 <div class="coffer" role="img" aria-label="Treasure chest"></div>
 <div><div class="eyebrow">${district} · Local finds</div><h3>${local.title} infusion</h3>
 <p>Look for ${local.title} gear here. Every fifth basic attack triggers its effect.</p><strong>${local.effect}</strong></div>
 </section>
 <div class="subhead">World treasures <span>${found.length} / ${infusions.length} found</span></div>
 <p>Any enemy can carry one. These Mythics trigger every third basic attack. Different infusions work together. Duplicate effects fire once per swing.</p>
 <div class="worldFinds">${infusions
   .map((row) => {
     const owned = found.includes(row)
     return `<article style="--ink:${row.color}" class="${owned ? 'collected' : ''}"><div>${ico(symbols[row.slot])}<span><strong>${row.name}</strong><small>${row.title} · ${positions[row.slot]}</small></span>${owned ? '<b aria-label="Found">✓</b>' : ''}</div><p>${row.effect}</p></article>`
   })
   .join('')}</div>
 <details><summary>Where to look for gear</summary>
 <p>Elites carry better gear. Defeat a dungeon boss to claim a piece of gear. Explore deeper floors or take on entrance challenges to hunt signature pieces.</p>
 <div class="species">${Object.values(favor)
   .map(
     ([title, slots]) =>
       `<div><b>${title}</b> favor ${[...new Set(slots.map((i) => ([2, 10].includes(i) ? 'Rings' : positions[i])))].join(' · ')}</div>`,
   )
   .join('')}</div>
 </details>
 <div class="actions">${btn('bag', 'Inventory', 0, 'mini')}${g.level>=4||g.hunt?btn('hunt', 'Loot hunt', 0, 'mini'):''}${guideLink(g, btn)}</div></div>`
}
