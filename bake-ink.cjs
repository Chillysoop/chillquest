const sharp=require('sharp'),fs=require('fs')
async function bake(){
 const parts=[], side=336
 for(let id=0;id<34;id++){
  const alt=id>=25,hi=alt||id<9, n=hi?3:4, j=alt?id-25:hi?id:id-9
  const x=alt?(j<3?[0,420,825,1254]:[0,402,784,1254]):hi?[0,420,830,1254]:[0,314,628,939,1254],y=alt?[0,457,787,1254]:hi?[0,410,824,1254]:[0,314,615,942,1254]
  const i=j%n,r=Math.floor(j/n)
  const pic=await sharp(alt?'assets/crypt.png':hi?'assets/folio.png':'assets/low.png').extract({left:x[i],top:y[r],width:x[i+1]-x[i],height:y[r+1]-y[r]}).resize(316,316,{fit:'contain',background:'#00000000'}).png().toBuffer()
  if(id<21||alt)parts.push({input:pic,left:(id%6)*side+10,top:Math.floor(id/6)*side+10})
  if(id>=21&&!alt)await sharp(pic).resize(160).webp({quality:92}).toFile('assets/ink'+id+'.webp')
 }
 await sharp({create:{width:side*6,height:side*6,channels:4,background:'#00000000'}}).composite(parts).webp({quality:89}).toFile('assets/printed.webp')
}
bake().catch(e=>{console.error(e);process.exitCode=1})

