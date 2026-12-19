// Bake one seamless sheet of warm, unevenly sized parchment at build time.
// Use wrapped value grids so a long entry can tile without a visible join.
module.exports=async sharp=>{
  const width=512,height=384,pixels=Buffer.alloc(width*height*3)
  let seed=4049
  const rand=()=> (seed=Math.imul(seed,16807)>>>0)/4294967296-.5
  const layers=[3,6,12,24,48,96,192].map((ny,i)=>{
    const nx=ny*4/3, grid=Array.from({length:nx*ny},rand)
    const at=(x,y)=>grid[x%nx+(y%ny)*nx],ease=t=>t*t*(3-2*t)
    const weight=[15,14,11,7,6,4,3][i]
    return (x,y)=>{
      const u=x*nx/width,v=y*ny/height,a=Math.floor(u),b=Math.floor(v),f=ease(u-a),g=ease(v-b)
      return weight*((1-g)*(at(a,b)*(1-f)+at(a+1,b)*f)+g*(at(a,b+1)*(1-f)+at(a+1,b+1)*f))
    }
  })
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const n=layers.reduce((m,l)=>m+l(x,y),0)+rand()*4
    const k=(x+y*width)*3
    pixels[k]=Math.min(255,239+n*.62)
    pixels[k+1]=Math.min(255,214+n)
    pixels[k+2]=Math.min(255,164+n*1.36)
  }
  return sharp(pixels,{raw:{width,height,channels:3}}).webp({quality:91}).toBuffer()
}
