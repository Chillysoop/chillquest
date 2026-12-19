import { easyBoost } from './difficulty.js'
import { EASY, HARD, playable, guidance, lockIcon, oneLife, unlockHint, hardRun } from './difficulty.js'
import { hardcoreUnlocked } from './chronicle.js'
import { branches, learned, eligible, balance, crafts, aspects, quote, rank, offers } from './paths.js'
import { sky, sales, turns, suggestedTier, tiers, canTier, season, watchLeft } from './frontier.js'

export function passivePage(g, btn, ico) {
  const locked = g.idle || (g.enemies.length && g.phase !== 'dead')
  return `<div class="powerLink"><div><b>${balance(g)} passive point${balance(g)===1?'':'s'} available · Level ${g.level}</b><span>${g.idle ? 'Idle spends passive points automatically.' : locked ? 'Finish combat before retraining.' : 'Advance down any path. Choose one finisher per path. Reset freely between fights.'}</span></div>${btn('resetPaths', 'Reset paths', 0, 'mini', !!locked || !g.passives?.length)}</div>
 <div class="phaseGrid">${branches
   .map(
     ([name, ic, color, ...list], k) =>
       `<section class="powerPane pathPanel" style="--path:${color}"><div class="powerTitle">${ico(ic)}<h3>${name}</h3></div>${list
         .map(([title, desc], i) => {
           const id = k * 5 + i,
             on = learned(g, id),
             enabled = !locked && eligible(g, id)
           return `${i === 3 ? '<small>CHOOSE A FINISHER</small>' : ''}<button class="capcard" data-act="pathPick" data-id="${id}" aria-pressed="${on}" ${enabled ? '' : 'disabled'}><b>${on ? '◆ ' : i < 3 ? i + 1 + ' · ' : i === 3 ? 'A · ' : 'B · '}${title}</b>${desc}</button>`
         })
         .join('')}</section>`,
   )
   .join(
     '',
   )}</div><div class="footline">Saved with your equipment loadouts.</div>`
}
export const aspectInfo = (it) =>
  (it.enchant ? `<small>Runesmith · ${crafts[it.enchant.id][0]} +${it.enchant.n}</small>` : '') +
  (it.aspect != null
    ? `<div class="runePower"><b>◆ ${aspects[it.aspect][0]}</b> ${aspects[it.aspect][1]}</div>`
    : '')
const mastery = (g, key) =>
  'Rank ' +
  rank(g, key) +
  ' · ' +
  (rank(g, key) === 3 ? 'Master' : (g[key] || 0) + ' / ' + (rank(g, key) === 1 ? 3 : 8) + ' trades')
export function exchangePanel(g, btn) {
  const n = rank(g, 'trading')
  return `<details class="powerPane tradeBook"><summary>Merchant guild · ${mastery(g, 'trading')} · ${g.credit || 0} writs</summary><p>Earn writs from bosses and roaming bounties. Better ranks pay more per writ. New stock follows the current watch.</p>${offers.map(([name, cost], i) => `<div class="powerLink"><div><b>${name}</b><span>${['+' + (n + 1) + ' star ore', '+' + (3 + n * 2) + ' crystals', '+' + (75 + n * 30) + ' gold'][i]}</span></div>${btn('tradeWrit', cost + ' writ' + (cost === 2 ? 's' : ''), i, 'mini goldbtn', !(g.credit >= cost))}</div>`).join('')}</details>`
}
import { goldValue } from './item-values.js'
export function inscription(g, i, btn) {
  const it = g.gear[i],
    lv = rank(g, 'enchanting')
  const row = (name, desc, id) => {
    const q = quote(g, it, id)
    const blocked = !q || g.gold < q.gold || g.gems < q.gems || !(g.ore >= q.ore)
    return `<div class="powerLink"><div><b>${name}</b><span>${desc}</span></div>${q ? btn('etch', q.ore + ' ore · ' + q.gold + 'g · ' + q.gems + '♦', id, 'mini goldbtn', blocked) : '<small>' + (id >= 6 ? (it.aspect === id ? 'Inscribed' : 'Locked') : it.enchant?.id === id ? 'Current rank' : 'Unavailable') + '</small>'}</div>`
  }
  return `<div class="powerLink"><div><b>${it.name}${goldValue(it)} · ${g.ore || 0} star ore</b><span>${mastery(g, 'enchanting')} · Earn ore from elites, bosses and roaming bounties.</span></div>${btn('backForge', 'Forge', i, 'mini')}</div>
 <div class="powerColumns"><div class="powerPane"><h3>Enchant a stat</h3><p>Choose one permanent stat per item. Upgrade up to your profession rank.</p>
 ${crafts.map(([name, key, v], n) => row(name, '+' + v + (key === 'def' ? ' ' : '% ') + key + ' per rank', n)).join('')}</div>
 <div class="powerPane"><h3>Legendary inscriptions</h3><p>${lv < 2 ? 'Reach rank 2 to inscribe an Epic or Mythic.' : 'Once per Epic or Mythic. Identical effects do not stack.'} Rank 3 reduces the ore cost.</p>${aspects.map(([name, desc], n) => row(name, desc, 6 + n)).join('')}</div></div>`
}
export function watch(g, btn) {
  const day = sky(g),
    q = g.calendar
  return `<div class="powerLink"><div><b>Day ${1 + Math.floor(g.seconds / 300)} · ${turns[day]} · ${tiers[g.difficulty || 0][0]}</b><span>${q && q.name && q.epoch === season(g) ? q.name + (q.paid ? ' · Bounty claimed' : ' · District ' + (q.area + 1) + ' · Hunt the gold diamond · ' + watchLeft(g) + 's left') : 'No current bounty'} · New stock offers 20% off ${sales[day].toLowerCase()}.</span></div>${btn('realm', 'World', 0, 'mini')}</div>`
}
export function realmPage(g) {
  const next=suggestedTier(g)
  const current=g.difficulty||0
  const unlocked=hardcoreUnlocked()
  const status=unlocked?'Unlocked for new campaigns.':hardRun(g)?'On track to unlock Hardcore. Changing difficulty ends eligibility for this run.':unlockHint
  const [,hp,damage,gold]=tiers[current]
  return `${next?'<div class="powerLink"><div><b>Try '+next+'?</b><span>Several minutes in combat without losing health. Try a tougher setting or stay here.</span></div><button class="btn" data-act="keepTier">Keep current</button></div>':''}
  ${g.ascension?'<p>Ascension · Difficulty locked. Enemy strength increases with each active guard.</p>':g.hardcore?'<div class="powerLink"><div><b>Hardcore · One life</b><span>'+oneLife+'</span></div></div>':`
  <div class="powerLink"><div><b>Campaign difficulty</b><span>${canTier(g,current)?'Your play style stays the same.':'Change difficulty between encounters in the open world or in town.'}</span></div></div>
  <div class="difficultyGrid">${playable.map(i=>`<button class="capcard" data-act="tier" data-id="${i}" aria-pressed="${i===current}" ${canTier(g,i)?'':'disabled'}><b>${tiers[i][0]}${i===current?' · Selected':''}</b><span>${guidance[i]}</span>
  <small>${i===HARD?'Counter elites and bosses with reactions and strikes during openings. Watch for stronger heavy attacks.':i===EASY?'Attack and health at this level +'+easyBoost(g)+'%. Each hit has a damage limit.':'Regular enemy health, damage and gold.'}</small></button>`).join('')}
  <div class="capcard"><b>${unlocked?'Hardcore · Unlocked':lockIcon+' Hardcore · Locked'}</b><span>${status}</span><small>Hard combat with permanent defeat.</small></div></div>`}
  <p class="tierFacts" aria-live="polite"><b>${tiers[current][0]} base rates</b> <span>Enemy health ×${hp}</span> <span>Damage ×${damage}</span> <span>Kill gold ×${gold}</span></p>
 ${!g.area&&!g.high&&!g.cycle?'':`<div class="powerColumns"><div class="powerPane"><h3>Caravan bounties</h3><p>${turns[sky(g)]} ends in ${watchLeft(g)}s. Time stands still while you’re here.</p><p>Beyond the first district, a wandering pack may appear every 75 seconds of travel and combat. Defeat a marked enemy that watch to earn two star ore and a guild writ.</p><h3>Trade winds</h3>${turns.map((t, i) => `<div class="powerLink"><b>${i === sky(g) ? '◆ ' : ''}${t}</b><span>${sales[i]} −20% on restock</span></div>`).join('')}</div>
 <div class="powerPane"><h3>Field guide</h3><p>Briar wolves snare you while sap singers heal. Interrupt Mend or hunt the singer first.</p><p>Kiln sappers throw firepots. Iron shields reduce damage to their pack by 35%.</p><p>Veil seers leave a safe center inside their storm rings. Star cantors restore the wounded.</p><h3>Deep expeditions</h3><p>Best clear · ${g.bestDepth || 0} / 10. After the final guardian, set the depth at a cave or dungeon entrance. Clear each depth to open the next.</p></div></div>`}`
}
