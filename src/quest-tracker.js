import {rivalryTask} from './road-rivals.js'
import { chapters, goal, openingLead } from './voyage.js'
import { visiting, storyChapter } from './campaign.js'
import { objective, story } from './quests.js'
import { nameAt } from './atlas.js'
import { stageText } from './contracts.js'
import { tales, taleTarget } from './tales.js'
import { towns, localStories, jobFor, objectiveText } from './settlements.js'
import { onBank } from './far-bank.js'
import { villages, jobOf, jobLabel } from './outposts.js'
import * as couriers from './couriers.js'

// Read live quest state. Nothing in the tracker becomes part of a save.
export function activeQuests(g) {
  const rows = []
  const add = (kind, title, task, progress = '') => rows.push({ kind, title, task, progress })
  const c = g.contract, o = g.outing, d = g.deep
  if (c && !c.paid) {
    add('Contract', c.name, stageText(c), (c.stage + 1) + '/' + c.steps.length)
  } else if (o) {
    const job = jobFor(g)
    if (job) add('Town', job.title, objectiveText(g), o.step < job.stages.length ?
      (o.step + 1) + '/' + job.stages.length : '')
  } else if (g.trip) {
    const q = story(g)
    add('Trail', q.title, objective(g), q.type==='lights'?'':g.trip.returning?'2/2':'1/2')
  } else if (d?.tale && !d.taken.vault) {
    add('Dungeon', tales[d.tale].title, taleTarget(d)[1])
  } else if (!c && d && !d.taken.vault) {
    add('Dungeon',nameAt(g,d.kind),d.slain?'Open the vault':d.valves===1||d.valves===2?'Defeat the guardian · Sluices 1/2':'Defeat the guardian',
        d.run?.limit>1?'Floor '+d.run.floor+'/'+d.run.limit:'')
  }
  const local = g.atlas[g.area]?.outpost
  function village(v) {
    if (v?.active && v.stage < 3) add('Village',jobOf(v)[0],jobLabel(v),(v.stage+1)+'/3')
  }
  village(local)
  if (!g.postgame && g.phase !== 'win' && !(g.trip && openingLead(g))) {
    const chapter = storyChapter(g)
    const back = visiting(g)
    add('Campaign', chapters[back ? +!!chapter.cycle : +!!g.cycle][0],
      back ? 'Resume Chapter '+chapter.number+' at a town waypoint' : goal(g))
  }
  const rival=rivalryTask(g)
  if(rival){
    add('Rival',...rival)
    if(g.phase==='fight' && rows[0].kind==='Campaign')rows.unshift(rows.pop())
  }
  for (const t of towns) {
    const state = g.settlements[t.id]
    if (!state?.unlocked || !state.jobs?.includes('accepted')) continue
    const town = onBank(g,t)
    localStories(g,t).forEach((job,i)=>{
      if (state.jobs[i] === 'accepted' && !(o?.townId === t.id && o.index === i))
        add('Town',job.title,g.town?.id===t.id && g.town.depart===i ?
          'Leave through the gate' : 'Set out from '+town.keeper+' in '+town.name)
    })
  }
  for (const district of Object.values(g.atlas)) if (district.outpost!==local) village(district.outpost)
  for (const r of Object.values(g.roads || {})) {
    if ((r.id>=3)!==!!g.cycle || r.step==='settled' || r.postponed && r.step==='sent') continue
    const route=couriers.routes[r.id]
    add('Courier',route.title,couriers.objective(r)+' in '+villages[route.to][0])
  }
  return rows
}

export function questTracker(root) {
  const toggle=root.querySelector('.questFold'), list=root.querySelector('.questRows')
  let last, first
  toggle.addEventListener('click',()=>{
    list.hidden=!list.hidden
    toggle.setAttribute('aria-expanded', String(!list.hidden))
  })
  return g=>{
    const rows=activeQuests(g)
    const key=JSON.stringify(rows)
    if (key===last) return
    last=key
    if (first!==rows[0]?.title) list.scrollTop=0
    first=rows[0]?.title
    root.hidden=!rows.length
    toggle.querySelector('small').textContent=rows.length
    // Preserve focus and scroll position as progress changes during combat.
    rows.forEach(({kind,title,task,progress},i)=>{
      let el=list.children[i]
      if (!el) {
        el=document.createElement('button')
        el.type='button'
        el.dataset.act='quests'
        el.innerHTML='<b><span></span><small></small></b><span class="trackerTask"></span>'
        list.append(el)
      }
      el.dataset.type=kind
      el.setAttribute('aria-label',kind+' quest · '+title+' '+progress+' · '+task+' · Open journal')
      el.querySelector('b span').textContent=title
      el.querySelector('small').textContent=progress
      el.querySelector('.trackerTask').textContent=task
    })
    while (list.children.length>rows.length) list.lastChild.remove()
  }
}
