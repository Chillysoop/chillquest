// Render the offline companion from the plain-text roadmap and game assets.
// Run after build.cjs. No network connection or additional dependencies.
const fs = require('node:fs')
const out = process.argv[2] || 'dist'
const game = fs.readFileSync(out + '/Chillquest.html', 'utf8')
const assets = JSON.parse(game.split('const art=')[1].split(';</script>')[0])
const notices = game.slice(game.indexOf('<!-- Third-party notices'))
const md = fs
  .readFileSync('ROADMAP.md', 'utf8')
  .replace(/^\uFEFF/, '')
  .replaceAll('\r', '')
  .trim()
const guide=process.argv.includes('--guide')
const [lead, ...topics] = (guide?fs.readFileSync('FIELD-GUIDE.md','utf8'):md).split(/^## /m)
const [_, intro, ...notes] = lead.split(/\n\n+/)
const future = !guide && topics.at(-1)?.startsWith('Planned development') ? topics.pop() : ''
const scope = notes.join('\n\n')+(future && future.trim().split(/\n\n+/).length>2?'\n\n**Planned development**\n\n'+future.trim().split(/\n\n+/).slice(2).join('\n\n'):'')
const {version, features} = require('./src/read-roadmap.cjs')()
const panels = ['plan', 'hunt', 'review', 'live', 'items', 'testing']
const icons = [
  [
    'defend',
    'fire',
    'bolt',
    'map',
    'pendant',
    'gem',
    'forge',
    'shield',
    'armor',
    'face',
    'pendant',
    'bolt',
    'forge',
    'fire',
    'map',
    'leaf',
    'gem',
    'armor',
    'defend',
    'face',
    'pendant',
    'forge',
    'map',
    'defend',
    'attack',
    'bolt',
    'attack',
    'map',
    'defend',
    'shop',
    'map',
    'attack',
    'leaf',
    'defend',
    'map',
    'gem',
    'map',
    'defend',
    'pendant', 'bolt', 'bag', 'leaf', 'shop', 'coin', 'helm', 'attack', 'forge', 'run', 'gem', 'map', 'map', 'bolt', 'fire', 'leaf', 'coin', 'map', 'attack', 'leaf', 'map', 'leaf',
    'gem',
    'shop','map','gem','leaf','defend',
  ],
  ['map', 'pendant', 'blade', 'blade', 'wand', 'wand', 'armor', 'shield'],
  ['fire', 'bolt', 'forge', 'leaf', 'map'],
  ['attack', 'defend', 'bag', 'bolt', 'map', 'forge', 'fire', 'gem', 'face', 'map', 'shield', 'potion'],
  [
    'run',
    'blade',
    'ring',
    'armor',
    'blade',
    'ring',
    'fire',
    'gem',
    'armor',
    'run',
    'bolt',
    'foil',
    'run',
    'idol',
    'ring',
    'pendant',
    'glove',
    'run',
    'armor',
    'idol',
    'helm',
    'shield',
    'belt',
    'ring',
    'shield',
    'pendant',
    'idol',
    'helm',
  ],
  ['map', 'defend', 'potion'],
]
const image = (k) => '<img src="' + assets[k] + '" alt="">'
function inline(t) {
  return t
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>')
}
const para = (t) =>
  t
    .trim()
    .split(/\n\n+/)
    .map((p) => '<p>' + inline(p) + '</p>')
    .join('')
// Each pair shows the same enemies at impact. All prose comes from ROADMAP.md.
function scene(mage, boss, bell) {
  const mid = 194
  const center = mage ? mid : mid + 22
  const foe = (x, y, heavy = false) => `<g transform="translate(${x} ${y}) scale(${heavy ? 1.35 : 1})">
    <path fill="#0f101d" d="M-14 9h28v6h-28Z"/>
    <path stroke="#180e20" stroke-width="2" fill="${heavy ? '#df7655' : '#b55570'}" d="M-12 -13l6 5h12l6-5v17h-4v6H-8V4h-4Z"/>
    <path fill="#ffdfab" d="M-8 -3l6 2v3h-6Zm16 0l-6 2v3h6Z"/>
    ${heavy ? '<path d="M-10 -17l5 2 5-6 5 6 5-2-2 7H-8Z" fill="#ffcb69"/>' : ''}</g>`
  const heroX = mage ? 34 : mid - 26
  const pull = (x, dx) =>
    `<path d="M${x} 74h${dx}m${-Math.sign(dx) * 8} -6l${Math.sign(dx) * 8} 6 -${8 * Math.sign(dx)} 6" stroke="#93efd8" stroke-width="3" fill="none"/>`
  const caught = boss ? (bell ? 'Escaped' : 'Hit') : bell ? '3 in range' : '1 in range'
  return `<div class="field">
    <svg viewBox="0 0 388 132" aria-hidden="true">
      <ellipse cx="${mid}" cy="75" rx="89" ry="47" fill="#f9753438" stroke="#ffa96c" stroke-width="2"/>
      <ellipse cx="${mid}" cy="75" rx="83" ry="41" fill="none" stroke="#f8c574" stroke-dasharray="7 7" opacity=".55"/>
      ${mage ? '<path d="M55 74L174 74" stroke="#d2bcff" stroke-width="2" stroke-dasharray="3 6"/>' : ''}
      ${bell && !boss ? pull(60, 58) + pull(328, -58) : ''}
      ${boss && bell ? pull(212, 95) : ''}
      <g transform="translate(${heroX} 74)">
        <path d="M0-17L17 0 0 17-17 0Z" fill="${mage ? '#7754cf' : '#1a8186'}" stroke="#b7fff0" stroke-width="2"/>
        <path d="M-4-6L6 0-4 6Z" fill="#fffbea"/>
      </g>
      ${boss ? foe(bell ? 332 : center, 74, true) : foe(center, 74) + foe(bell ? 148 : 75, 53) + foe(bell ? 246 : 316, 95)}
    </svg><span class="count">${caught}</span></div>`
}
function preview(label, meta, lines, j) {
  const mage = j >= 4,
    boss = j % 2 === 1
  const tags = meta.split(' · ')
  const card = (text, bell) => `<div class="cast">
   <div class="castLabel">${image(bell ? 'pendant' : 'fire')}${bell ? 'Undertow Bell' : 'Standard cast'}<span>${bell ? '+0.8 s' : 'Immediate'}</span></div>
   ${scene(mage, boss, bell)}${para(text.replace(/^\*\*.+?\*\* — /, ''))}</div>`
  return `<div class="variant" data-class="${Number(mage)}" data-foe="${Number(boss)}" ${j === 2 ? '' : 'hidden'}>
   <h3>${tags[0]} <span>· ${label}</span></h3>
   <div class="pair">${card(lines[0], false)}${card(lines[1], true)}</div>
   <div class="advice">${image(boss ? 'defend' : mage ? 'bolt' : 'vial')}${para(lines[2])}</div></div>`
}
const options = (label, key, items) =>
  `<div class="options" role="group" aria-label="${label}">${items.map((s, i) => `<button type="button" data-pick="${key}" data-option="${i}" aria-pressed="${i === 0}">${s}</button>`).join('')}</div>`
const switcher = `<div class="example"><div class="pickers">
 ${options('Hero', 'class', ['Vanguard', 'Arcanist'])}
 ${options('Encounter', 'foe', ['Scattered pack', 'Charging boss'])}
 </div><div class="key"><span>◆ Hero</span><span>■ Enemy</span><span>◯ Blast radius</span></div><div aria-live="polite">`
const tabs = topics
  .map((body, i) => '<a href="#' + panels[i] + '">' + body.split('\n')[0] + '</a>')
  .join('')
if(!guide)icons[0].push('skill_vanguard_1','map','defend','gem','armor','pendant','map','leaf','gem','map','shield','map','face','leaf','defend','face','leaf','bolt','face','map','bag','shield','attack','face')
const categories = [
  ['All', Array.from({ length: icons[0].length }, (_, i) => i + 1)],
  ['Builds & combat', [1, 2, 3, 9, 10, 12, 14, 19, 20, 27, 29, 32, 34, 38, 40, 45, 48, 57,...(guide?[]:[71,72,81])]],
  ['Loot & trade', [5, 7, 11, 13, 18, 21, 22, 41, 43, 44, 49, 55,...(guide?[]:[70,75,87])]],
  ['World & quests', [4, 6, 8, 15, 16, 17, 23, 28, 30, 31, 33, 35, 36, 37, 39, 42, 46, 47, 50, 52, 53, 54, 56, 58, 59, 60, 61, 62, 63, 64, 65, ...(guide?[]:[68,73,74,76,77,78,79,80,82,88,89,90])]],
  ['Solo campaigns', [24, 25, 26]],
  ['Menu', [51,66,...(guide?[]:[67,69,83,84,85,86])]],
]
const filters =
  '<div class="filters" role="group" aria-label="Roadmap categories">' +
  categories
    .map(
      ([label, ids], i) =>
        `<button type="button" aria-pressed="${!i}" data-ids="${ids.join(',')}">${label} <span>${ids.length}</span></button>`,
    )
    .join('') +
  '</div>'
const content = topics
  .map((body, i) => {
    const [head, ...parts] = body.split(/^### /m)
    const [title, summary] = head.trim().split(/\n\n+/)
    if (!icons[i] || icons[i].length !== parts.length)
      throw new Error('Check the expected section size for ' + title)
    const cards = parts.map((part, j) => {
      const [name, ...rest] = part.trim().split(/\n\n+/)
      const label = name.replace(/^\d+ · /, '')
      const meta = rest[0].match(/^\*\*([^*]+)\*\*$/)
      if (meta) rest.shift()
      if (panels[i] === 'hunt' && j >= 2 && j <= 5) {
        // Keep the four cases together and place them ahead of the quest details.
        return (
          (j === 2 ? switcher : '') + preview(label, meta[1], rest, j) + (j === 5 ? '</div></div>' : '')
        )
      }
      return (
        '<article><header>' +
        image(icons[i][j]) +
        '<div>' +
        (['plan', 'items', 'live'].includes(panels[i])
          ? '<span class="number">' +
            String(j + 1).padStart(2, '0') +
            ' / ' +
            String(parts.length).padStart(2, '0') +
            '</span>'
          : '') +
        '<h3>' +
        label +
        '</h3></div></header>' +
        (meta
          ? '<ul>' +
            [...(i === 0 ? features[j].changes || [] : []).map(c => c.tag), ...meta[1].split(' · ')]
              .map((s) => '<li>' + s + '</li>')
              .join('') +
            '</ul>'
          : '') +
        para(rest.join('\n\n')) +
        (guide && i === 0 && j === 0
          ? '<a class="jump" href="#hunt">Compare Vanguard and Arcanist <span aria-hidden="true">→</span></a>'
          : '') +
        '</article>'
      )
    })
    if (panels[i] === 'hunt') cards.unshift(...cards.splice(2, 4))
    return (
      '<section id="' +
      panels[i] +
      '"><h2>' +
      title +
      '</h2>' +
      (summary ? '<div class="brief">' + para(summary) + '</div>' : '') +
      (i === 0 ? filters : '') +
      '<div class="cards">' +
      cards.join('') +
      '</div></section>'
    )
  })
  .join('')
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chillquest · Roadmap</title>
<style>
@font-face{font-family:Jersey;src:url(${assets.title})}
@font-face{font-family:Nunito;src:url(${assets.body});font-weight:700}
@font-face{font-family:Nunito;src:url(${assets.ui});font-weight:800}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse 80% 480px at 12% 0,#312646,transparent),#12131e;color:#ede9ee;font:700 16px/1.54 Nunito,system-ui,sans-serif}main{max-width:1140px;padding:0 34px 50px;margin:auto}a{color:#8fe5ea;text-underline-offset:3px}a:hover{color:#ffdc89}h1,h2,h3,p{margin:0}h1,h2,h3{font:400 44px/1 Jersey,system-ui,sans-serif;color:#fff4d9}h1{font-size:clamp(40px,5.5vw,68px);color:#ffcf71;text-shadow:0 4px #663833}h2{margin-top:32px}h3{font-size:31px}p{margin-top:12px;color:#ddd9e5}strong{color:#ffdc8d;font-weight:800}.hero,header,.brand{display:flex;gap:16px;align-items:center}.brand{padding:21px 0 15px;justify-content:space-between;border-bottom:1px solid #625066;color:#b5b3cb;font:800 12px Nunito;letter-spacing:1.4px;text-transform:uppercase}.hero{padding:33px 0 25px;gap:29px}.hero img{width:126px;height:126px;border:3px solid #b18f60;border-radius:9px;padding:3px;box-shadow:0 0 0 4px #101121;background:#191925}.hero p{max-width:835px;color:#f2eafa;font-size:17px}
nav{position:sticky;z-index:1;top:0;display:flex;gap:6px;background:#12131efc;padding:10px 0;border-bottom:2px solid #a17a4a}
nav a{flex:1;font-weight:800;font-size:16px;border:1px solid #635571;border-radius:5px;color:#f6f3ed;padding:9px 10px;text-align:center;text-decoration:none;background:linear-gradient(#373346,#262638)}
nav a[aria-current=page]{background:linear-gradient(#ffe49c,#e9ad4d);border-color:#ffdf8c;color:#291e27}
.brief{max-width:930px}.brief p{color:#b9b6cb;margin-top:10px}.cards{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:24px}article{background:linear-gradient(145deg,#29283b,#1e1f31);padding:23px 25px 25px;border-radius:9px;border:1px solid #4e4c62;border-top:2px solid #997448;box-shadow:0 4px 0 #0b0d16}header img{width:51px;height:51px}header{gap:12px;margin:0 0 14px}ul{display:flex;gap:7px;padding:0;list-style:none;margin:0;flex-wrap:wrap}li,.number{font:800 12px/1.4 Nunito}li{padding:3px 9px;border:1px solid #55536b;border-radius:4px;background:#191926;color:#c6c4db}li:first-child{color:#9de2d4;background:#212f38;border-color:#435964}.number{color:#dfbb81;letter-spacing:1.5px}
#review .cards,#testing .cards{grid-template-columns:1fr}
#review article,#testing article{display:grid;grid-template-columns:minmax(220px,28%) 1fr;align-items:start;column-gap:25px}#review header,#testing header{grid-row:1/5;align-items:start}#review article p,#testing article p{grid-column:2}article p:nth-child(2){margin-top:0}footer{font-size:14px;border-top:1px solid #625066;margin-top:34px;padding-top:6px}footer p{color:#b5b3cb}
@media(max-width:820px){main{padding:0 18px 28px}.cards{grid-template-columns:1fr}#review article,#testing article{display:block}.hero img{width:85px;height:85px}.hero{gap:16px}.hero p{font-size:15px}nav a{font-size:14px;padding:7px 3px}h2{font-size:37px}}
@media(max-width:530px){.hero{display:block;padding:24px 0 18px}.hero img{width:44px;height:44px;float:left;margin:0 12px 8px 0}h1{font-size:35px;line-height:44px}.hero p{clear:both}.brand{font-size:10px}nav{display:grid;grid-template-columns:1fr 1fr;gap:5px}article{padding:19px}header img{width:41px;height:41px}h3{font-size:28px}body{font-size:15px}}
@media print{nav{display:none}body,article{background:white;box-shadow:none}body,li,p,a,span,h1,h2,h3,strong,.hero p,.brief p,footer p{color:#111!important;text-shadow:none!important}li{background:none!important}section[hidden]{display:block!important}.cards,#review article,#testing article{display:block}article{margin:14px 0;break-inside:avoid}section{break-before:page}section:first-of-type{break-before:auto}}
.filters{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 0}.filters button{cursor:pointer;background:#252638;border:1px solid #5e5770;border-radius:6px;color:#e5deec;font:800 14px Nunito;padding:7px 11px}.filters span{margin-left:4px;color:#ffda87}.filters button[aria-pressed=true]{border-color:#79dbc2;color:#b8ffe9;background:#234b4c}.filters button:hover{border-color:#ffe5ad}
@media print{.filters{display:none}#plan article[hidden]{display:block}}
.jump{display:inline-flex;align-items:center;gap:16px;background:linear-gradient(#ffe49c,#e9ad4d);color:#291e27;border-radius:5px;padding:9px 18px;margin-top:16px;text-decoration:none;font-weight:800}
.jump:hover{background:#ffedbc;color:#271929}
#plan article:first-child,.example{grid-column:1/-1;border-color:#9d8057;background:linear-gradient(125deg,#373044,#232137 65%)}
#plan article:first-child header img{width:60px;height:60px}
#plan article:first-child h3{font-size:36px;color:#ffdf9e}
#plan article:first-child ul{margin-left:72px}
#hunt .cards{margin-top:18px}
.example{border-radius:9px;border:1px solid #937957;padding:20px;box-shadow:0 4px 0 #0b0d16}
.pickers,.pair,.castLabel,.options,.advice{display:flex;align-items:center;gap:12px}
.key{display:flex;gap:14px;flex-wrap:wrap;font:800 12px Nunito;color:#ffbc8e;margin-bottom:14px}
.key span:first-child{color:#87e2d6}.key span:nth-child(2){color:#fda4b8}
.pickers{justify-content:space-between;margin-bottom:12px;flex-wrap:wrap}
.options{background:#161524;border-radius:7px;padding:4px;gap:4px}
.options button{font:800 15px Nunito;border:1px solid transparent;cursor:pointer;background:none;color:#d6cde4;border-radius:5px;padding:8px 16px}
.options button[aria-pressed=true]{background:#234b4c;border-color:#6fddbf;color:#b8ffe9}
.options button:hover{border-color:#efd391}
.example h3{margin-bottom:14px}
.example h3 span{color:#bbb5d0;font-size:24px}
.pair{align-items:stretch;gap:16px}
.cast{flex:1;min-width:0;padding:14px 16px 16px;border:1px solid #51495e;background:#211e32;border-radius:8px}
.cast:last-child{border-color:#927953}
.cast p,.advice p{font-size:15px;line-height:1.5}
.castLabel{font:800 17px Nunito;color:#fff0c8;margin-bottom:8px;gap:9px}
.castLabel span{color:#c6b8d6;margin-left:auto;font-size:13px}
.castLabel img,.advice img{width:30px;height:30px}
.field{background:linear-gradient(#34304a40 1px,transparent 1px),linear-gradient(90deg,#34304a40 1px,transparent 1px),#111120;background-size:22px 22px;border:1px solid #46425b;border-radius:6px;position:relative;overflow:hidden}
.field svg{width:100%;display:block}
.count{font:800 12px Nunito;position:absolute;right:9px;top:6px;color:#ffce82}
.advice{margin-top:14px;background:#1d2836;border-left:3px solid #7cdecb;padding:12px 16px;border-radius:4px}
.advice strong{color:#89e4d5}.advice p{margin:0}
a:focus-visible,button:focus-visible{outline:2px solid #ffe29d;outline-offset:2px}
@media(max-width:900px){nav{display:grid;grid-template-columns:repeat(3,1fr)}.options{flex:1}.options button{flex:1;white-space:nowrap;padding:8px 10px}.cast{padding:12px}.castLabel{font-size:15px}.castLabel span{font-size:12px}}
@media(max-width:730px){.pair{display:grid;grid-template-columns:minmax(0,1fr)}.pickers{gap:6px;display:grid;grid-template-columns:minmax(0,1fr)}.example{padding:12px}.example h3 span{font-size:19px}.options button{font-size:13px;padding:8px 2px}.advice{padding:10px}.advice img{display:none}#plan article:first-child ul{margin-left:0}#plan article:first-child h3{font-size:31px}}
@media(max-width:530px){nav{grid-template-columns:repeat(3,minmax(0,1fr))}nav a{font-size:13px}.example h3{font-size:24px}.key{font-size:11px;gap:10px}.castLabel{font-size:14px;flex-wrap:wrap}.count{font-size:10px}.cast p{font-size:14px}.castLabel img{height:23px;width:23px}}
@media(max-width:380px){nav a{font-size:11px}.hero h1{font-size:29px}.options button{white-space:normal}}
@media print{.example,.variant[hidden]{display:block!important}.variant{break-inside:avoid;margin-top:24px}.jump,.pickers{display:none}.field{print-color-adjust:exact}.example h3 span,.castLabel{color:#111}.example,.cast,.advice{background:#fff;box-shadow:none}}
.brief p>strong:first-child{display:block;margin-bottom:3px;line-height:1.3}.brief p+p{margin-top:18px}
</style></head><body>
<main><div class="brand"><span>Chillquest &nbsp; / &nbsp; ${guide?"Player guide":"Release notes"}</span><span>Prototype v${version}</span></div>
<div class="hero">${image('face')}<div><h1>${guide?'Chillquest player guide':'Chillquest roadmap'}</h1>${para(intro)}</div></div>
<div class="brief">${para(scope)}</div><nav aria-label="${guide?"Guide":"Roadmap"} sections">${tabs}</nav>${content}</main>
<script>
const filters = document.querySelectorAll('.filters button')
for(const filter of filters)filter.addEventListener('click',()=>{
 const ids=filter.dataset.ids.split(',').map(Number)
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b===filter)))
 document.querySelectorAll('#plan article').forEach((card,i)=>card.hidden=!ids.includes(i+1))
})
const choice = {class:'0',foe:'0'}
for(const btn of document.querySelectorAll('[data-pick]')) btn.addEventListener('click',()=>{
  choice[btn.dataset.pick]=btn.dataset.option
  document.querySelectorAll('[data-pick]').forEach(el=>el.setAttribute('aria-pressed',String(choice[el.dataset.pick]===el.dataset.option)))
  document.querySelectorAll('.variant').forEach(el=>el.hidden=el.dataset.class!==choice.class || el.dataset.foe!==choice.foe)
})
function show(){
 const panels=[...document.querySelectorAll('section')]
 const visible=panels.find(p=>p.id===location.hash.slice(1))||panels[0]
 panels.forEach(p=>p.hidden=p!==visible)
 document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+visible.id?'page':'false'))
 window.scrollTo(0,0)
}
for(const link of document.querySelectorAll('nav a, .jump')) link.addEventListener('click',event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey) return
 event.preventDefault()
 if(link.hash!==location.hash) history.pushState(null,'',link.hash)
 show()
})
addEventListener('popstate',show)
addEventListener('hashchange',show)
addEventListener('load',show)
show()
</script></body></html>`
fs.writeFileSync(out + (guide ? '/Chillquest-field-guide.html' : '/Chillquest-roadmap.html'), html + '\n' + notices)
if(!guide)fs.copyFileSync('ROADMAP.md', out + '/Chillquest-roadmap.md')
