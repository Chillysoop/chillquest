// Same public project, now with a dedicated write-only route.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const base=path.resolve('../chillquest-ipad')
const mf=path.join(base,'.openai/hosting.json'),manifest=JSON.parse(fs.readFileSync(mf))
assert.equal(manifest.project_id,'appgprj_6b247e7c23088191a1a251a6a8a7faf5')
assert(!manifest.d1||manifest.d1==='DB')
const dist=path.join(base,'dist')
if(manifest.static){
 assert.equal(manifest.static.directory,'dist')
 assert(!fs.existsSync(path.join(dist,'client')))
 const assets=fs.readdirSync(dist)
 assert(assets.every(f=>fs.existsSync('site-dist/'+f)))
 fs.mkdirSync(path.join(dist,'client'))
 for(const name of assets)fs.renameSync(path.join(dist,name),path.join(dist,'client',name))
 delete manifest.static
}
manifest.d1='DB'
fs.writeFileSync(mf,JSON.stringify(manifest,null,2)+'\n')
for(const dir of ['dist/server','dist/.openai/drizzle','drizzle'])fs.mkdirSync(path.join(base,dir),{recursive:true})
const migration='drizzle/0000_playtest.sql'
if(fs.existsSync(path.join(base,migration)))assert(fs.readFileSync('feedback82.sql').equals(fs.readFileSync(path.join(base,migration))))
else fs.copyFileSync('feedback82.sql',path.join(base,migration))
fs.copyFileSync(mf,path.join(dist,'.openai/hosting.json'))
fs.copyFileSync(path.join(base,migration),path.join(dist,'.openai',migration))
fs.copyFileSync('feedback-worker.mjs',path.join(dist,'server/index.js'))
fs.cpSync('site-dist',path.join(dist,'client'),{recursive:true})
for(const f of fs.readdirSync('site-dist',{recursive:true})){
 if(fs.statSync('site-dist/'+f).isFile())assert(fs.readFileSync('site-dist/'+f).equals(fs.readFileSync(path.join(dist,'client',f))),f)
}
console.log('Verified site identity, public assets, game HTML and migration')
