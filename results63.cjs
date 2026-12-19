const fs=require('fs')
for(const dir of ['campaign','bank']){
 const data={}
 for (const name of fs.readdirSync('verify63/'+dir)){
  const t=name.split('-')[0]
  for(const l of fs.readFileSync('verify63/'+dir+'/'+name,'utf8').split(/\r?\n/)){
   if(!l.startsWith('{"chapter"'))continue
   const r=JSON.parse(l);(data[t+r.chapter]??=[]).push(r)
  }
 }
 for(const [name,a] of Object.entries(data)){
  const d=k=>a.map(r=>k.split('.').reduce((r,i)=>r?.[i],r)).filter(x=>x!=null).sort((a,b)=>a-b)
  const range=k=>{let v=d(k);return v.length?[v[0],v.at(-1)].join('-'):''}
  const sum=k=>d(k).reduce((a,b)=>a+b,0)
  console.log(name,a.length,'wins',a.filter(x=>x.end==='win').length,'deaths',d('downs').filter(x=>x>0).length,sum('downs'),'seconds',range('seconds'),'withdrawals',range('withdrawals'),'escapes',range('escapes'),'reloads',sum('saves'),'peak',range('peak'),'full',d('firstFull').filter(Boolean).length,'held',range('held'),'banked',range('banked'))
  if(name==='normal1'||name==='spares1')console.log('30 min','peak',range('early.peak'),'pauses',d('early.pauses'),'offers',range('early.stops.offer'),'swaps',range('early.swaps'),'firstFull',range('firstFull'),'swaps',range('swaps'))
  for (const r of a)if(!['win','dead'].includes(r.end))console.log('REVIEW',r.kind,r.seed,r.end)
 }
}
