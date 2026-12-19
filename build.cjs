const fs = require('fs'),
  esbuild = require('esbuild'),
  sharp = require('sharp')
async function build() {
  const roadmap = require('./src/read-roadmap.cjs')()
  const assets = { ...require('./equipment-art.cjs') }
  const uri = (t, b) => 'data:' + t + ';base64,' + b.toString('base64')
  for (let [name, weight, key] of [
    ['jersey-10', 400, 'title'],
    ['nunito-sans', 800, 'ui'],
    ['nunito-sans', 700, 'body'],
  ]) {
    assets[key] = uri(
      'font/woff2',
      fs.readFileSync(
        'node_modules/@fontsource/' + name + '/files/' + name + '-latin-' + weight + '-normal.woff2',
      ),
    )
  }
  // The painted atlases are shared across all portrait sizes in the HUD and menus.
  const sheet = async who => {
    const cells = await Promise.all([0,1,2,3].map(async i=>({
      input:await sharp('assets/crew.png').extract({left:i*362+2,top:who*362+2,width:358,height:358}).resize(320).png().toBuffer(),
      left:(i%2)*320,top:Math.floor(i/2)*320
    })))
    return sharp({create:{width:640,height:640,channels:3,background:'#172333'}}).composite(cells).webp({quality:93}).toBuffer()
  }
  const titles = {}
  await Promise.all(['ranger','arcanist','vanguard','reaver'].map(async kind => {
    const art = sharp('assets/title/' + kind + '.png')
    const {width, height} = await art.metadata()
    if (width !== 1672 || height !== 941) throw Error('Title painting does not match animation frame: ' + kind)
    titles[kind] = uri('image/webp', await art.webp({ quality: 90 }).toBuffer())
  }))
  const [rowan, ash, third, lineup, sunset, endings] = await Promise.all([
    sheet(0),
    sheet(1),
    sheet(2),
    sharp('assets/court.png').webp({ quality: 89 }).toBuffer(),
    sharp('assets/sunset.png').webp({ quality: 89 }).toBuffer(),
    sharp('assets/endings.png').resize(1280).webp({ quality: 87 }).toBuffer(),
  ])
  assets.face = uri(
    'image/webp',
    await sharp(rowan).extract({ left: 0, top: 0, width: 320, height: 320 }).webp({ quality: 90 }).toBuffer(),
  )
  const ferry = uri('image/webp',await sharp('assets/ferry.png').webp({quality:91}).toBuffer())
  const keys = 'map bag forge shop attack defend run potion coin gem armor ring blade fire leaf bolt'.split(
    ' ',
  )
  await Promise.all(
    keys.map(async (k, i) => {
      assets[k] = uri(
        'image/png',
        await sharp('assets/icons.png')
          .extract({
            left: Math.round((i % 4) * 313.5),
            top: Math.round(Math.floor(i / 4) * 313.5),
            width: 313,
            height: 313,
          })
          .resize(112)
          .png()
          .toBuffer(),
      )
    }),
  )
  await Promise.all(Object.entries({...require('./skill-art.cjs'),...require('./river-icons.cjs')}).map(async ([key,svg])=>{
    assets[key]=uri('image/png',await sharp(Buffer.from(svg)).png().toBuffer())
  }))
  const sounds = fs.readdirSync('assets/combat').filter(f=>f.endsWith('.mp3')).sort()
  for(const file of sounds) {
    const key = file.slice(0,-4)
    assets['audio_action_'+key]=uri('audio/mpeg',fs.readFileSync('assets/combat/'+file))
  }
  const voiceIndex=Object.create(null)
  const cast=JSON.parse(require('node:child_process').execFileSync(process.execPath,['voice-cast.mjs'],{encoding:'utf8'}))
  for (const {id,text} of cast) {
    voiceIndex[text]=id
    assets['audio_voice_'+id]=uri('audio/mpeg',fs.readFileSync('assets/voice/'+id+'.mp3'))
  }
  assets.voiceIndex=JSON.stringify(voiceIndex)
  for (const layer of ['road','brook','dusk','inn','vault','battle','guardian','harbor','remains','summit','tide','pursuit'])
    assets['audio_'+layer] = uri('audio/mpeg',fs.readFileSync('assets/folia/'+layer+'.mp3'))
  for (const file of fs.readdirSync('assets/chill').sort()) {
    if (file === 'travel.mp3' || file === 'danger.mp3') continue
    const [id, ext] = file.split('.')
    if (ext === 'mp3') assets['audio_' + id] = uri('audio/mpeg', fs.readFileSync('assets/chill/' + file))
    else if (ext === 'png' && id !== 'animate')
      assets['sprite_' + id] = uri('image/png', fs.readFileSync('assets/chill/' + file))
  }
  for(const key of ['printed','ink21','ink22','ink23','ink24'])
    assets[key]=uri('image/webp',fs.readFileSync('assets/'+key+'.webp'))
  for(const key of ['level-up','collect-burst']){
    assets[key]=uri('image/png',fs.readFileSync('assets/'+key+'.png'))
    assets[key+'Data']=JSON.stringify(require('./assets/'+key+'.json').meta.pixelfx)
  }
  const js = await esbuild.build({
    entryPoints: ['src/main.js'],
    write: false,
    bundle: true,
    define: { __ROADMAP__: JSON.stringify(roadmap) },
    minify: true,
    format: 'iife',
    target: 'es2020',
    legalComments: 'inline',
  })
  const bankSheet=uri('image/webp',await sharp('assets/marches.png').webp({quality:92}).toBuffer())
  const parchment=uri('image/webp',await require('./quest-paper.cjs')(sharp))
  const seal=uri('image/svg+xml',fs.readFileSync('assets/quest-seal.svg'))
  let html = fs
    .readFileSync('src/index.html', 'utf-8')
    .replace(
      '/*css*/',
      () => fs.readFileSync('src/style.css', 'utf-8') + '\n' + fs.readFileSync('src/creator.css', 'utf8') + '\n' + ['field','journey36','welcome36','glossary','weight','physics','roadmap','tales','voyage','item-values','voices','river','finale','quest-paper','clarity','playtest'].map(name => fs.readFileSync('src/'+name+'.css', 'utf8')).join('\n'),
    )
    .replace('@release', roadmap.version)
    .replace('@questPaper',()=>parchment)
    .replace('@questSeal',()=>seal)
    .replaceAll('@bankSheet',()=>bankSheet)
    .replaceAll('@classSheet', () => uri('image/webp', rowan))
    .replaceAll('@neutralSheet', () => uri('image/webp', third))
    .replaceAll('@lineupScene', () => uri('image/webp', lineup))
    .replace('@riverScene', () => ferry)
    .replaceAll(/@leadScene-(\w+)/g, (_, kind) => titles[kind])
    .replaceAll('@sunsetScene', () => uri('image/webp', sunset))
    .replaceAll('@chapterEndings', () => uri('image/webp', endings))
    .replaceAll('@ashSheet', () => uri('image/webp', ash))
    .replaceAll('@dawn', () => uri('image/webp',fs.readFileSync('assets/dawn.webp')))
    .replaceAll('@castSheet', () => uri('image/webp',fs.readFileSync('assets/cast.webp')))
    .replaceAll('@chestSheet', () => uri('image/png', fs.readFileSync('assets/chill/animate.png')))
    .replace('/*js*/', () => js.outputFiles[0].text.replaceAll('</script', '<\\/script'))
  html = html
    .replaceAll(/@(title|ui|body)Font/g, (_, k) => assets[k])
    .replace('/*assets*/', () => JSON.stringify(assets, Object.keys(assets).sort()))
  const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
    ([, code]) =>
      "'sha256-" +
      require('node:crypto').createHash('sha256').update(code.replaceAll('\r\n', '\n')).digest('base64') +
      "'",
  )
  html = html.replace('@scriptPolicy', hashes.join(' '))
  const notices =
    "fflate 0.8.2\nMIT License\n\nCopyright (c) 2023 Arjun Barrett\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.\n" +
    ['three', '@fontsource/nunito-sans', '@fontsource/jersey-10']
      .map((dep) => dep + '\n' + fs.readFileSync('node_modules/' + dep + '/LICENSE', 'utf8'))
      .join('\n\n') +
    '\n\n' +
    fs.readFileSync('src/spritefusion/LICENSE', 'utf8') + '\n'+fs.readFileSync('assets/pixelfx-LICENSE','utf8')
  const out = process.argv[2] || 'dist'
  fs.mkdirSync(out, { recursive: true })
  fs.writeFileSync(out + '/Chillquest.html', html + '\n<!-- Third-party notices\n' + notices + '\n-->\n')
  console.log('Built ' + out + '/Chillquest.html')
}
build().catch((e) => {
  console.error(e)
  process.exit(1)
})
