import {prepareCampaign,readCampaign,archivePages,hydrate,missingPages,forgetCampaign} from './archive.js'
import {ended} from './difficulty.js'
import { snapshot } from './save-size.js'
import { resumeCampaign } from './game.js'
export const slots = [1, 2, 3]
export const loadArchives=()=>hydrate(slots.map(storageKey))
export const storageKey = (n) => 'chillquest.campaign.v3' + (n === 1 ? '' : '.' + n)
// Preserve the previous release's retirement of pre-campaign prototypes.
// The three live slots share the v3 schema and are never swept here.
export function clearRetired() {
  try {
    localStorage.removeItem('chillquest.campaign.v1')
    localStorage.removeItem('chillquest.campaign.v2')
  } catch {}
}
// Compare the exact snapshot we loaded, even for saves made in the same
// millisecond. Keep this association outside the serialized campaign.
const loaded=new WeakMap(), checkpoints=new Map()
// A player can reload a checkpoint while its archive transaction is
// still running. Share the token only for that exact local snapshot.
function remember(g,id,raw){
  let token=checkpoints.get(id)
  if(token?.raw!==raw){
    token={id,raw}
    checkpoints.set(id,token)
  }
  loaded.set(g,token)
  return token
}
export function changedSlot(id,g) {
  const prior=loaded.get(g)
  if(!prior || prior.id!==id)return false
  try{return localStorage.getItem(storageKey(id))!==prior.raw}
  catch{return false}
}
export function readSlot(id) {
  if (!slots.includes(id)) return null
  try {
    const raw = localStorage.getItem(storageKey(id))
    if (!raw) return { id }
    try {
      if(missingPages(raw))return {id,damaged:true,offline:true}
      const data = resumeCampaign(readCampaign(raw))
      if (data && (!data.mode || ['idle', 'chill', 'active'].includes(data.mode))) {
        remember(data,id,raw)
        return { id, data, stamp: data.savedAt || 0 }
      }
    } catch {}
    return { id, damaged: true }
  } catch {
    return { id, unavailable: true }
  }
}
export const catalog = () => slots.map(readSlot)
export const newest = (list) => list.filter((s) => s.data && !ended(s.data)).sort((a, b) => b.stamp - a.stamp)[0]
export const free = (list) => list.find((s) => !s.data && !s.damaged && !s.unavailable) || list.find(s=>ended(s.data))
export function writeSlot(id, g, fresh = false) {
  if (!slots.includes(id)) return false
  try {
    const key = storageKey(id)
    const savedAt = Date.now()
    const old=localStorage.getItem(key)
    if(!fresh && changedSlot(id,g))return false
    let raw=prepareCampaign(id,snapshot(g,savedAt),old)
    if(fresh && localStorage.getItem(key)!==null){
      const prior=readSlot(id)
      if(!ended(prior?.data)||changedSlot(id,prior.data))return false
    }
    if(localStorage.getItem(key)!==old)return false
    try { localStorage.setItem(key,raw) }
    catch(error){
      // If the last battle pushed the save over quota, seal the prior
      // checkpoint rather than leaving it playable after a defeat.
      if(!ended(g) || fresh || changedSlot(id,g))throw error
      const prior=readCampaign(loaded.get(g)?.raw)
      if(!prior?.hardcore || prior.runId!==g.runId)throw error
      Object.assign(prior,{phase:'dead',wait:0,downs:g.downs,savedAt,log:[],fx:[],wild:[],enemies:[]})
      prior.hero.hp=0
      if(prior.partner)prior.partner.hero.hp=0
      raw=prepareCampaign(id,prior,old)
      localStorage.setItem(key,raw)
    }
    const token=remember(g,id,raw)
    archivePages(id,key,old,raw,compact=>{token.raw=compact})
    g.savedAt = savedAt
    return true
  } catch {
    return false
  }
}
export function erase(id) {
  if (!slots.includes(id)) return false
  try {
    const raw=localStorage.getItem(storageKey(id))
    localStorage.removeItem(storageKey(id))
    checkpoints.delete(id)
    forgetCampaign(id,raw)
    return true
  } catch {
    return false
  }
}
