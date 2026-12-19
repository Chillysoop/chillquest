// The v3 slot is the atomic commit point. Inactive maps and chest pages
// are immutable snapshots. Never publish a reference before its database
// transaction completes. Until then the local checkpoint contains the data.
import {encodeSlot,decodeSlot,packText} from './slot-codec.js'
const tag='cq-pages1'
const cache=new Map(), prepared=new Map()
const memory=new WeakMap()
let database
function db(){
  if(!database)database=new Promise(resolve=>{
    const req=indexedDB.open('chillquest.local',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('pages')
    req.onerror=req.onblocked=()=>resolve(null)
    req.onsuccess=()=>{
      const d=req.result
      d.onversionchange=()=>{d.close();database=null}
      resolve(d)
    }
  })
  return database
}
function manifest(raw){
  if(!raw?.startsWith('{"format":"cq-pages1"'))return null
  try{return JSON.parse(raw)}catch{return null}
}
function refs(raw){
  return (manifest(raw)?.pages||[]).flatMap(p=>p.ref?[p.ref]:[])
}
export function hydrate(keys){
  try{
    const ids=keys.flatMap(key=>refs(localStorage.getItem(key))).filter(id=>!cache.has(id))
    if(!ids.length)return
    return Promise.race([readPages(ids),new Promise(resolve=>setTimeout(resolve,4500))]).catch(()=>{})
  }catch{}
}
async function readPages(ids){
  const d=await db()
  if(!d)return
  const tx=d.transaction('pages')
  await Promise.all(ids.map(id=>new Promise(resolve=>{
    const r=tx.objectStore('pages').get(id)
    r.onsuccess=()=>{if(typeof r.result==='string')cache.set(id,r.result);resolve()}
    r.onerror=()=>resolve()
  })))
}
export function missingPages(raw){
  return refs(raw).some(id=>!cache.has(id))
}
export function readCampaign(raw){
  const m=manifest(raw)
  if(!m)return decodeSlot(raw)
  const g=decodeSlot(m.active)
  for(const p of m.pages){
    const bytes=p.ref?cache.get(p.ref):p.inline
    if(typeof bytes!=='string')throw Error('Missing campaign page')
    const value=decodeSlot(bytes)
    if(p.name==='chest')g.storage.push(...value)
    else{
      if(!/^[a-z][a-z0-9-]*$/.test(p.name)||Object.hasOwn(Object.prototype,p.name))throw Error('Unknown chapter')
      g.journey.worlds[p.name]=value
      memory.set(value,bytes)
    }
  }
  return g
}
function chunk(key,items){
  // Check the full contents. A lock or enchant can change without a new item ID.
  const json=JSON.stringify(items), last=prepared.get(key)
  if(last?.json===json)return last.bytes
  const bytes=packText(json,undefined,0)
  prepared.set(key,{json,bytes})
  return bytes
}
export function prepareCampaign(slot,state,prior){
  if(!state.journey && (state.storage?.length||0)<160)return encodeSlot(state)
  const pages=[], previous=manifest(prior)?.pages||[]
  const add=(name,data)=>{
    const ref=previous.find(p=>p.ref && p.name===name && cache.get(p.ref)===data)?.ref
    pages.push(ref?{name,ref}:{name,inline:data})
  }
  for(const [name,w] of Object.entries(state.journey?.worlds||{})){
    if(!memory.has(w))memory.set(w,packText(JSON.stringify(w),undefined,0))
    add(name,memory.get(w))
  }
  // Deposit at the front. Chunk from the oldest end so the other pages
  // are still identical when another item is found.
  const chest=state.storage
  const count=Math.floor(chest.length/96)
  for(let i=count;i>0;i--){
    const first=chest.length-i*96
    add('chest',chunk(slot+'.'+i,chest.slice(first,first+96)))
  }
  for(const k of prepared.keys())if(k.startsWith(slot+'.')&&+k.split('.')[1]>count)prepared.delete(k)
  if(!pages.length)return encodeSlot(state)
  const active=encodeSlot({...state,storage:chest.slice(0,chest.length%96),
    journey:state.journey&&{...state.journey,worlds:{}}})
  return JSON.stringify({format:tag,version:3,savedAt:state.savedAt,active,pages})
}
function discard(ids){
  if(!ids.length)return
  for(const id of ids)cache.delete(id)
  db().then(d=>{
    if(!d)return
    const store=d.transaction('pages','readwrite').objectStore('pages')
    for(const id of ids)store.delete(id)
  }).catch(()=>{})
}
export function forgetCampaign(slot,raw){
  discard(refs(raw))
  for(const k of prepared.keys())if(k.startsWith(slot+'.'))prepared.delete(k)
}
// New writes get new keys. A delayed commit cannot overwrite a newer save,
// repopulate a deleted slot or delete pages belonging to a copied campaign.
export async function archivePages(slot,key,old,checkpoint,onCommit){
  try{
    const m=manifest(checkpoint)
    const keep=new Set(refs(checkpoint))
    discard(refs(old).filter(id=>!keep.has(id)))
    if(!m || (!keep.size && checkpoint.length*2<135000) || !m.pages.some(p=>p.inline))return
    const d=await db()
    if(!d || localStorage.getItem(key)!==checkpoint)return
    const pending=[]
    const tx=d.transaction('pages','readwrite')
    const batch=crypto.randomUUID?.()||Date.now()+'-'+Math.random()
    for(const p of m.pages)if(p.inline){
      const ref=slot+'/'+batch+'/'+pending.length
      pending.push([ref,p.inline])
      tx.objectStore('pages').put(p.inline,ref)
      delete p.inline
      p.ref=ref
    }
    await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=reject})
    const raw=JSON.stringify(m)
    try{
      if(localStorage.getItem(key)!==checkpoint){discard(pending.map(row=>row[0]));return}
      localStorage.setItem(key,raw)
    }catch{discard(pending.map(row=>row[0]));return}
    for(const [id,data] of pending)cache.set(id,data)
    onCommit(raw)
  }catch{
    // Quota or private browsing restrictions leave a complete inline save.
  }
}
