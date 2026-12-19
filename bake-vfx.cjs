// Bake Sprite Fusion's MIT effects into two RGBA layers. The renderer plays
// the same frames on every machine, including when resuming a fight.
const sharp = require('sharp')
const esbuild = require('esbuild')
const fs = require('fs')
const vm = require('vm')
const size = 96,
  columns = 8
async function bake(kind, count, seconds) {
  const file = 'src/spritefusion/' + kind + '.ts'
  const js = esbuild.transformSync(fs.readFileSync(file, 'utf8'), { loader: 'ts', format: 'cjs' }).code
  const module = { exports: {} }
  vm.runInNewContext(
    js,
    { module },
    { timeout: 1000, contextCodeGeneration: { strings: false, wasm: false } },
  )
  const presets={
    fire:{box:[37,123,118,13],size:.74,wind:.13},
    bubbles:{area:{x:6,y:27,w:180,h:138},vents:[42,103,142],density:1.05,surface:false,tint:false,caustics:true,specks:.32},
    lightning:{kind:'arc',from:[38,114],to:[[147,71],[139,107]],size:.65,duration:2.1,sparks:.3}
  }
  const fx=module.exports.default({x:96,y:96,size:kind==='sparkle'?14:1,seed:82,...presets[kind]})
  for(let i=0;i<(kind==='bubbles'?96:kind==='fire'?50:0);i++)fx.update(1/60)
  const width = columns * size,
    height = size * Math.ceil(count / columns)
  const layers = { color: Buffer.alloc(width * height * 4), light: Buffer.alloc(width * height * 4) }
  for (let i = 0; i < count; i++) {
    const fr = {
      w: size,
      h: size,
      ox: 0,
      oy: 0,
      color: new Uint32Array(size * size),
      light: new Uint32Array(size * size),
    }
    if (i)
      for (let j = 0; j < Math.ceil((seconds * 60) / count); j++)
        fx.update(seconds / count / Math.ceil((seconds * 60) / count))
    fx.draw(fr, 'back')
    fx.draw(fr, 'front')
    for (const [key, dest] of Object.entries(layers)) {
      const src = Buffer.from(fr[key].buffer)
      // The recipe writes additive RGB against black, with full alpha even
      // for unlit pixels. Our effects are on a transparent canvas above the
      // Three.js scene. Preserve premultiplied RGB and derive coverage so the
      // glow fades into the scene instead of painting a black disc over it.
      if (key === 'light') {
        for (let p = 0; p < src.length; p += 4) {
          const peak = Math.max(src[p], src[p + 1], src[p + 2])
          src[p + 3] = Math.round(peak * src[p + 3] / 255)
          if (!peak) continue
          for (let c = p; c < p + 3; ++c) src[c] = Math.round(src[c] * 255 / peak)
        }
      }
      for (let row = 0; row < size; row++)
        src.copy(
          dest,
          4 * ((Math.floor(i / columns) * size + row) * width + (i % columns) * size),
          4 * size * row,
          4 * size * (row + 1),
        )
    }
  }
  await Promise.all(
    Object.entries(layers).map(([key, data]) =>
      sharp(data, { raw: { width, height, channels: 4 } })
        .png({ compressionLevel: 9 })
        .toFile('assets/chill/' + kind + key + '.png'),
    ),
  )
}
Promise.all([bake('impact', 16, 0.32), bake('sparkle', 48, 3.2),bake('fire',32,1.6),bake('bubbles',32,2.4),bake('lightning',24,1.2)]).catch((e) => {
  console.error(e)
  process.exitCode = 1
})
