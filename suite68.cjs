const {spawn}=require('node:child_process'),fs=require('node:fs')
const [mode='rules',n='3',...names]=process.argv.slice(2)
const folder='verify68/'+mode
fs.mkdirSync(folder,{recursive:true})
let tests=mode==='rules'?require('./package.json').scripts.test.split(' && ').map(s=>[s.split(' ')[1],s.slice(5),{}]):[]
const classes=['vanguard','arcanist','ranger','reaver']
if(mode==='browser')tests=names.map(name=>[name,'check.cjs screen68'+name+' '+name+'-browser',{}])
if(mode==='campaign'||mode==='bank')for(const variant of (mode==='bank'?['spares','pairbank']:['normal','freeze','idle','found','second']))for(const seed of [441,71])for(const [i,k]of classes.entries()){
 if((variant==='second'||variant==='pairbank')&&seed===71||variant==='found'&&seed===441)continue
 tests.push([variant+'-'+seed+'-'+k,variant==='idle'?'idle63.mjs '+seed+' '+k:'journey63.mjs '+seed+' '+k+((variant==='second'||variant==='pairbank')?' '+classes[(i+2)%4]:''),{CHILL_BANK:mode==='bank'?'3':'0',CHILL_FREEZE_GEAR:variant==='freeze'?'1':'0',CHILL_FOUND_ONLY:variant==='found'?'1':'0',CHILL_DUPLICATES:variant==='freeze'||variant==='found'?'':'manual'}])
}
let fail=0
if(mode!=='browser'&&names.length)tests=tests.filter(t=>names.some(s=>t[0].includes(s)))
async function task(){while(tests.length){
 const [name,cmd,env]=tests.shift(),dest=folder+'/'+name+'.log',f=fs.openSync(dest,'w')
 const start=Date.now()
 const c=spawn(process.execPath,cmd.split(' '),{env:{...process.env,...env},stdio:['ignore',f,f],windowsHide:true})
 const timer=setTimeout(()=>c.kill(),360000)
 const code=await new Promise(resolve=>c.on('exit',resolve))
 clearTimeout(timer);fs.closeSync(f)
 if(code!==0)fail++
 console.log(code===0?'ok':'FAIL',name,Math.round((Date.now()-start)/1000))
}}
console.log('Starting',tests.length)
Promise.all(Array.from({length:+n},()=>task())).then(()=>{console.log('Failures',fail);if(fail)process.exitCode=1})

