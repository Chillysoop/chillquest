import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import http from 'node:http'
import {extname,resolve} from 'node:path'
import worker from './feedback-worker.mjs'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('feedback82.sql','utf8'))
const env={DB:{prepare(sql){const query=db.prepare(sql);return {bind(...args){return {run:()=>({meta:query.run(...args)}),first:()=>query.get(...args)}}}}}}
const data={version:'0.82.0',requestId:'a'.repeat(32),mode:'Active',difficulty:'Hard',device:'Tablet',stage:'Middle',speed:'2×',graphics:'Auto',camera:'Steady',pace:'Too fast',challenge:'',motion:'',enjoyment:'Maybe',note:"I'm testing an apostrophe <>"}
const url='http://127.0.0.1:43712'
async function post(obj,expected,origin=url){
  const r=await worker.fetch(new Request(url+'/api/playtest',{method:'POST',body:JSON.stringify(obj),headers:{Origin:origin,'Content-Type':'application/json'}}),env)
  if(r.status!==expected)throw Error('Response '+r.status+' expected '+expected)
}
await post(data,201)
await post(data,200)
await post({...data,note:'changed'},409)
await post({...data,heroName:'private'},400)
await post({...data,challenge:'incorrect'},400)
await post({...data,note:'a'.repeat(481)},400)
await post({...data,note:'a'.repeat(4200)},413)
await post({...data,pace:'',enjoyment:'',note:'   '},400)
await post(data,403,'https://other.invalid')
const saved=db.prepare('select * from playtest_feedback').all()
if(saved.length!==1||saved[0].note!==data.note)throw Error('storage')
console.log('PASS local database, one row, retry safety, field limits, origin, empty response')
if(process.argv.includes('--test'))process.exit(0)
const dir=resolve(process.argv[2]||'site-dist')
const types={'.js':'text/javascript','.html':'text/html','.png':'image/png','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.webp':'image/webp'}
http.createServer(async(req,res)=>{
  const path=new URL(req.url,url).pathname
  if(path==='/api/playtest'){
    const result=await worker.fetch(new Request(url+path,{method:req.method,headers:req.headers,body:req.method==='POST'?req:undefined,duplex:'half'}),env)
    res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text());return
  }
  const file=path==='/'?'index.html':path.slice(1)
  if(!/^(clips\/)?[a-zA-Z0-9.-]+$/.test(file)||!types[extname(file)]||!fs.existsSync(resolve(dir,file)))return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':types[extname(file)]})
  fs.createReadStream(resolve(dir,file)).pipe(res)
}).listen(43712,'127.0.0.1',()=>console.log('Preview',url))
