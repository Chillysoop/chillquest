const fs=require('node:fs'),{spawnSync}=require('node:child_process')
const seeds={vanguard:71,ranger:87,arcanist:119,reaver:441}
fs.mkdirSync('../tmp',{recursive:true})
for(const kind of process.argv.length>2?process.argv.slice(2):Object.keys(seeds)){
 if(!Object.hasOwn(seeds,kind))throw Error('Unknown hero')
 const input=fs.readFileSync('sample92.mjs','utf8').replace('beginAtHearthmere(g);','beginAtHearthmere(g,true);').replaceAll('sample92-','sample94'+kind+'-').replace('320000','480000')
 const {status}=spawnSync(process.execPath,['--input-type=module','-',String(seeds[kind]),kind],{input,stdio:['pipe','inherit','inherit']})
 if(status!==0)process.exit(1)
}
