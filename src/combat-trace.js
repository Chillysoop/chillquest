// Console only. No telemetry, RNG, save fields, or persistent references to heroes.
export const debugging = new URLSearchParams(globalThis.location?.search || '').get('debug') === '1'
export function trace(g,event,source,value,unit,extra) {
  if(!debugging)return
  console.log('[Chillquest]',{time:+g.seconds.toFixed(3),actor:g.root?'ally':'hero',
    event,source,value:+value.toFixed(4),unit,...extra})
}
export function proc(g,source,value=1,unit='trigger',extra){
  if(debugging)trace(g,'gear proc',source,value,unit,extra)
}
export function barrier(g,source,value,gear=false){
  g.ward=value
  if(debugging){
    trace(g,'shield',source,value,'shield')
    if(gear)proc(g,source,value,'shield')
  }
}
// Only the latest interval per skill is needed. A second cast starts a new
// interval, retaining a previous refund for the player to inspect.
const timers=new WeakMap()
const names=new WeakMap()
export function beginTimer(g,id,name,seconds){
  g.cds[id]=seconds
  if(debugging){if(!names.has(g.hero))names.set(g.hero,[]);names.get(g.hero)[id]=name}
  if(debugging)trace(g,'cast',name,seconds,'s')
  if(!id)return
  let rows=timers.get(g.hero)
  if(!rows)timers.set(g.hero,rows=[])
  const prior=rows[id]
  rows[id]={base:seconds,previous:prior?.cuts?prior:null}
  if(prior)delete prior.previous
}
export function shorten(g,id,amount,source,gear=false){
  const before=g.cds[id]
  const saved=Math.min(before,amount)
  if(!(saved>0))return
  g.cds[id]=before-saved
  const row=timers.get(g.hero)?.[id]
  if(row){
    const cuts=row.cuts??=new Map()
    cuts.set(source,(cuts.get(source)||0)+saved)
  }
  if(debugging){
    const detail={skill:names.get(g.hero)?.[id]??id,remaining:g.cds[id]}
    trace(g,'cooldown',source,-saved,'s',detail)
    if(gear)proc(g,source,-saved,'s',detail)
  }
}
export const secs=n=>Number(n.toFixed(2))+'s'
export function reduction(g,id){
  const row=timers.get(g.hero)?.[id]
  const t=row?.cuts?row:row?.previous
  if(!t)return ''
  const cuts=[...t.cuts]
  const effective=Math.max(0,t.base-cuts.reduce((sum,[,v])=>sum+v,0))
  return (row===t?'Latest cast':'Previous cast')+' · '+secs(t.base)+' '+cuts.map(([name,v])=>'− '+secs(v)+' '+name).join(' ')+' = '+secs(effective)
}
