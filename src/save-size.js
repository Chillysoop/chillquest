// The same trail point used to be copied into each neighbour's exit list.
// Store edges by row number. Keep a full edge for unexplored neighbours or
// changed geography. This requires neither regenerating terrain nor rolling RNG.
const pointKey=(x,z)=>Math.round(x*100)+','+Math.round(z*100)
function packRoads(nav){
  const roam=nav?.roam
  if(!roam?.nodes)return nav
  const nodes=Object.values(roam.nodes)
  if(nodes.length<12)return nav
  const index=new Map(nodes.map((p,i)=>[p.key,i]))
  const routes=nodes.map(({key,x,z,exits,walkedOut,...rest})=>{
    const links=exits.map(e=>{
      const id=index.get(e.key), other=nodes[id]
      return other && other.x===e.x && other.z===e.z && Object.keys(e).length===5
        ? [id,e.mark,+e.onward] : e
    })
    const row=[key===pointKey(x,z)?null:key,x,z,links]
    if(walkedOut!=null||Object.keys(rest).length)row.push(walkedOut)
    if(Object.keys(rest).length)row.push(rest)
    return row
  })
  return {...nav,roam:{...roam,nodes:undefined,routes}}
}
function unpackRoads(nav){
  const roam=nav?.roam,rows=roam?.routes
  if(!rows)return
  roam.nodes=Object.fromEntries(rows.map(([key,x,z,links,walkedOut,rest])=>{
    const exits=links.map(e=>{
      if(!Array.isArray(e))return e
      const [key,x,z]=rows[e[0]]
      return {key:key??pointKey(x,z),mark:e[1],onward:!!e[2],x,z}
    })
    key??=pointKey(x,z)
    return [key,{key,x,z,exits,...(walkedOut==null?{}:{walkedOut}),...rest}]
  }))
  delete roam.routes
}
// Border previews are randomly rolled. Preserve their IDs and every property,
// including rare modifiers, while writing shared fields only once per group.
function packBorder(d){
  if(!d.wild?.length)return d
  const base=d.wild[0]
  const rows=d.wild.map(e=>{
    const delta={}
    for(const k in e)if(e[k]!==base[k])delta[k]=e[k]
    const absent=Object.keys(base).filter(k=>e[k]===undefined)
    return absent.length?[delta,absent]:delta
  })
  return {...d,wild:undefined,patrol:[base,rows]}
}
const mapValues=(o,fn)=>o&&Object.fromEntries(Object.entries(o).map(([k,v])=>[k,fn(v)]))
// Contracts and outings suspend the road while another map is active.
function suspended(v){
  return v?.saved?.explore ? {...v,saved:{...v.saved,explore:packRoads(v.saved.explore),deep:packRoads(v.saved.deep)}} : v
}
export function snapshot(g,savedAt){
  return {...packWorld(g),savedAt,fx:[],contract:suspended(g.contract),outing:suspended(g.outing)}
}
export function packWorld(g){
  return {...g,explore:packRoads(g.explore),deep:packRoads(g.deep),
    approaching:mapValues(g.approaching,packBorder),
    atlas:mapValues(g.atlas,a=>{
      if(!a.fog?.length)return a
      if(!a.fog.every(p=>Number.isSafeInteger(p.x)&&Number.isSafeInteger(p.z)))return a
      return {...a,fog:undefined,sightSteps:a.fog.flatMap((p,i)=>[p.x-(a.fog[i-1]?.x||0),p.z-(a.fog[i-1]?.z||0)])}
    })}
}
export function unpack(g){
  for(const v of [g.contract,g.outing]){unpackRoads(v?.saved?.explore);unpackRoads(v?.saved?.deep)}
  return unpackWorld(g)
}
export function unpackWorld(g){
  unpackRoads(g.explore)
  unpackRoads(g.deep)
  for(const d of Object.values(g.approaching||{})){
    if(!d.patrol)continue
    const [base,rows]=d.patrol
    d.wild=rows.map(row=>{
      const [delta,absent]=Array.isArray(row)?row:[row,[]]
      const e={...base,...delta}
      for(const k of absent)delete e[k]
      return e
    })
    delete d.patrol
  }
  for(const a of Object.values(g.atlas)){
    if(a.sightSteps){
      let x=0,z=0
      a.fog=[]
      for(let i=0;i<a.sightSteps.length;i+=2){
        x+=a.sightSteps[i];z+=a.sightSteps[i+1]
        a.fog.push({x,z})
      }
      delete a.sightSteps
    }
    if(!a.sight)continue
    a.fog=[]
    for(let i=0;i<a.sight.length;i+=2)a.fog.push({x:a.sight[i],z:a.sight[i+1]})
    delete a.sight
  }
  return g
}
