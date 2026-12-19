// Run from work/. Keep the desktop release and hosting build independent.
const fs=require('fs'), path=require('path'), assert=require('node:assert/strict'), crypto=require('crypto')
const sharp=require('sharp')
const dir=path.resolve(process.argv[2]||'site-dist')+path.sep
const music=true
async function build(){
const standalone=fs.readFileSync('dist/Chillquest.html','utf8')
let html=standalone.replace('viewport-fit=cover','viewport-fit=auto')
  .replace('img-src data:;', "manifest-src 'self'; img-src 'self' data:;")
  .replace('<title>Chillquest</title>',[
    '<title>Chillquest</title>',
    '<meta name="description" content="Build your hero, choose how to fight and explore the wilds of Briarwood.">',
    '<meta name="theme-color" content="#181925">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-title" content="Chillquest">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black">',
    '<meta name="robots" content="noindex,nofollow">',
    '<link rel="manifest" href="/manifest.webmanifest" crossorigin="use-credentials">',
    '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
    '<link rel="icon" href="/campfire-192.png" type="image/png">',
  ].join('\n')).replace('</style>', 'html,body{overscroll-behavior:none}button{touch-action:manipulation}</style>')
// Only download the painting used by this browser's Continue slot.
for (const kind of ['ranger','arcanist','vanguard','reaver']) {
  const marker = "[data-lead="+kind+"] { --painting: url('"
  const payload = html.split(marker)[1]?.split("'")[0]
  assert(payload?.startsWith('data:image/webp;base64,'), 'Missing title painting for '+kind)
  const raw = Buffer.from(payload.split(',')[1], 'base64')
  const name = 'title-' + kind + '-' + crypto.createHash('sha256').update(raw).digest('hex').slice(0,12) + '.webp'
  fs.writeFileSync(dir + name, raw)
  html = html.replace(payload, '/' + name)
}
const manifest={
 id:'/',name:'Chillquest',short_name:'Chillquest',start_url:'/',scope:'/',display:'standalone',
 background_color:'#181925',theme_color:'#181925',lang:'en',categories:['games'],
 icons:[192,512].map(px=>({src:'/campfire-'+px+'.png',sizes:px+'x'+px,type:'image/png',purpose:'any'}))
}
assert(!html.includes('audio_travel')&&!html.includes('audio_danger'))
for(const key of ['road','battle','guardian','vault']) assert(html.includes('audio_'+key))
const files=fs.readdirSync('assets/folia').filter(f=>f.endsWith('.mp3')).map(k=>'audio_'+k.slice(0,-4))
const dirAudio=dir+'clips/'
fs.mkdirSync(dirAudio,{recursive:true})
let extracted=0
const data=html.split('const art=')[1].split(';</script>')[0]
const assets=JSON.parse(data)
for(const [id,v] of Object.entries(assets)){
 if(!id.startsWith('audio_voice_')&&!files.includes(id))continue
 assert(v.startsWith('data:audio/mpeg;base64,'))
 const raw=Buffer.from(v.split(',')[1],'base64')
 const name=crypto.createHash('sha256').update(raw).digest('hex').slice(0,20)+'.mp3'
 fs.writeFileSync(dirAudio+name,raw)
 assets[id]='/clips/'+name
 extracted++
}
assert.equal(extracted,files.length+JSON.parse(require('node:child_process').execFileSync(process.execPath,['voice-cast.mjs'])).length)
html=html.replace(data,()=>JSON.stringify(assets)).replace("default-src 'none';","default-src 'none'; connect-src 'self';")
console.log('On demand clips',extracted,'HTML bytes',Buffer.byteLength(html))
const hashes=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>"'sha256-"+crypto.createHash('sha256').update(m[1].replaceAll('\r\n','\n')).digest('base64')+"'")
assert.equal(hashes.length,2)
html=html.replace(/script-src [^;]+;/,'script-src '+hashes.join(' ')+';')
assert.equal((html.match(/data:audio\/mpeg/g)||[]).length+extracted,files.length+8+fs.readdirSync('assets/combat').filter(f=>f.endsWith('.mp3')).length+JSON.parse(require('node:child_process').execFileSync(process.execPath,['voice-cast.mjs'])).length)
assert(!/(?:sk_|sf_live_)[a-zA-Z0-9]{20,}/.test(html))
assert(html.includes('manifest-src')&&html.includes('viewport-fit=auto')&&html.includes('v'+require('./package.json').version))
const main=fs.readFileSync('src/main.js','utf8')
const logo=main.match(/function fireLogo\(\) \{[\s\S]*?\n\}/)[0]
const svg=Function(logo+'; return fireLogo()')()
const base='<rect width="30" height="30" fill="#181925"/><g transform="translate(5 4.5)">'+svg.slice(svg.indexOf('>')+1,-6)+'</g>'
await Promise.all([180,192,512].map(size=>sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 30 30" shape-rendering="crispEdges">'+base+'</svg>')).png().toFile(dir+(size===180?'apple-touch-icon':'campfire-'+size)+'.png')))
assert(Buffer.byteLength(html)<26214400)
fs.writeFileSync(dir+'index.html',html)
fs.writeFileSync(dir+'manifest.webmanifest',JSON.stringify(manifest,null,2))
console.log('Verified HTML, script policies and manifest. Music included',music)
}
build().catch(e=>{console.error(e.message.slice(0,160));process.exitCode=1})


