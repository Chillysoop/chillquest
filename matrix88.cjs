const {spawn}=require('node:child_process')
const list=[]
const long=process.argv.includes('--long')
for(const [seed,mode,tier] of long ? [[441,'idle',1],[71,'idle',0]] : [[441,'idle',0],[441,'chill',0],[71,'idle',0],[71,'chill',0],[441,'idle',1],[441,'idle',3]]) for(const kind of ['vanguard','arcanist','ranger','reaver'])list.push([seed,kind,mode,tier,long?120:30])
async function work(){
 while(list.length){
 const args=list.shift(), p=spawn(process.execPath,['pace88.mjs',...args],{windowsHide:true,stdio:['ignore','inherit','inherit']})
 if(await new Promise(r=>p.on('exit',r))) {console.log('FAIL',...args);process.exitCode=1}
 }
}
Promise.all(Array.from({length:5},work))
