// Same-origin write-only collection. Nothing here depends on a hero or account.
const choices={
  mode:['Unsure','Idle','Chill','Active'],
  difficulty:['Unsure','Easy','Medium','Hard','Hardcore','Eclipse'],
  device:['Skip','Computer','Tablet','Phone','Other'],
  stage:['Skip','Beginning','Middle','Final stretch','After the ending'],
  speed:['Unsure','0.5×','1×','2×','3×'],
  graphics:['Unsure','Auto','Low','High'],
  camera:['Unsure','Dynamic','Steady'],
  pace:['','Too slow','About right','Too fast'],
  challenge:['','Too easy','About right','Too hard'],
  motion:['','Smooth','Uneven','Uncomfortable'],
  enjoyment:['','Yes','Maybe','No']
}
const columns=['version',...Object.keys(choices),'note']
const sql='INSERT INTO playtest_feedback (request_id,'+columns.join(',')+') SELECT '+['request_id',...columns].map(()=>'?').join(',')+
  " WHERE (SELECT count(*) FROM playtest_feedback WHERE day=date('now'))<1000 ON CONFLICT(request_id) DO NOTHING"
const result=status=>Response.json({received:status===201||status===200},{status,headers:{'Cache-Control':'no-store'}})
function valid(f){
  return f && typeof f==='object' && Object.keys(f).length===columns.length+1 &&
    typeof f.requestId==='string' && /^[a-f0-9]{32}$/.test(f.requestId) &&
    typeof f.version==='string' && /^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(f.version) &&
    typeof f.note==='string' && f.note.length<=480 &&
    Object.entries(choices).every(([k,allowed])=>allowed.includes(f[k])) &&
    !!(f.note.trim()||f.pace||f.challenge||f.motion||f.enjoyment)
}
export default {
  async fetch(req,env){
    const url=new URL(req.url)
    if(url.pathname!=='/api/playtest')return env.ASSETS?env.ASSETS.fetch(req):new Response('Not found',{status:404})
    if(req.method!=='POST')return result(405)
    if(req.headers.get('Origin')!==url.origin)return result(403)
    if(req.headers.get('Content-Type')?.split(';')[0]!=='application/json')return result(415)
    if(!req.body||Number(req.headers.get('Content-Length'))>4096)return result(413)
    let f
    try{
      const reader=req.body.getReader(),decoder=new TextDecoder('utf8',{fatal:true})
      let text='',size=0
      while(true){
        const {done,value}=await reader.read()
        if(done)break
        if((size+=value.length)>4096){reader.cancel();return result(413)}
        text+=decoder.decode(value,{stream:true})
      }
      f=JSON.parse(text+decoder.decode())
      if(!valid(f))return result(400)
    }catch{return result(400)}
    try{
      const saved=await env.DB.prepare(sql).bind(f.requestId,...columns.map(k=>f[k])).run()
      if(saved.meta.changes===1)return result(201)
      const prior=await env.DB.prepare('SELECT '+columns.join(',')+' FROM playtest_feedback WHERE request_id=?').bind(f.requestId).first()
      if(!prior)return result(429)
      return result(columns.every(k=>prior[k]===f[k])?200:409)
    }catch{return result(503)}
  }
}
