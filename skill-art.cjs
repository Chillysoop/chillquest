// Original 64-unit glyphs. Broad contours survive the 28px tactics row.
const out = module.exports = {}
const star=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r/10})" fill="#fff9d8" d="M0-11 3-3 10 0 3 3 0 11-3 3-10 0-3-3Z"/>`
function seal(key,base,light,body,shine,cut='',glints=''){
  out[key]=`<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112" viewBox="0 0 64 64">
  <defs><radialGradient id="sky"><stop stop-color="#${base}"/><stop offset="1" stop-color="#11101e"/></radialGradient>
  <linearGradient id="edge" x2=".25" y2="1"><stop stop-color="#fffae6"/><stop offset=".58" stop-color="#${light}"/><stop offset="1" stop-color="#${base}"/></linearGradient></defs>
  <rect x="1" y="1" rx="10" width="62" height="62" fill="url(#sky)" stroke="#${base}" stroke-width="2"/>
  <path fill="#${light}" opacity=".15" d="M3 48 21 5 21 27 54 4 41 29 61 18 42 52 38 39 15 60 20 41Z"/>
  <path d="M4 18V10L10 4H19M45 60H54L60 54V46" fill="none" stroke="#${light}" opacity=".65" stroke-width="1.6"/>
  <path fill="url(#edge)" fill-rule="evenodd" stroke="#140f21" stroke-linejoin="round" stroke-width="2.3" d="${body}"/>
  <path fill="#fffbe2" d="${shine}"/><path fill="#1c152b" d="${cut}"/>${glints}</svg>`
}
const book=kind=>(i,...args)=>seal('skill_'+kind+'_'+i,...args)
const v=book('vanguard'),a=book('arcanist'),r=book('ranger'),b=book('reaver')
v(0,'a56632','ffce70','M7 51 20 38 12 28 22 31 43 10 57 6 53 21 32 42 36 53 25 44 13 57Z','M24 33 44 12 55 8 28 37Z M13 30 30 40 35 50Z','M13 53 22 41 24 44Z',star(45,37,5))
v(1,'cf3823','ff993e','M26 56 9 52 15 48 4 36 16 39Q11 28 20 18L23 28Q33 21 30 5 46 15 43 29L51 21 49 38 60 32 51 48 56 49 39 57Z','M26 53Q16 41 29 31L29 39 37 23Q50 49 33 54L35 43Z','',star(14,14,4)+star(53,11,3))
v(2,'5349bf','c3aaff','M9 12 26 6 23 18 41 16 33 32 53 25 52 17 62 29 54 42 51 34 21 45 28 29 10 34 15 20Z M24 44 41 41 29 59 15 55Z','M12 30 31 21 26 29 37 20 19 24Z M25 42 49 31 34 35Z','',star(15,17,8)+star(51,31,7)+star(28,50,6))
v(3,'15735e','71fccc','M5 53 22 33Q25 5 55 7L50 23 37 28 49 28 41 40 27 41 36 46 17 46 9 57Z','M10 51 47 15 27 40Z M5 30Q12 18 23 19L18 25Z M26 54Q49 52 57 38 52 56 26 54Z','',star(17,11,4))
v(4,'175ea5','62d9ff','M32 5 55 15 51 38 43 50 32 59 19 49 11 36 8 15Z','M30 13H34V24L44 18 47 23 37 29 47 35 44 39 34 34V48H30V34L20 40 17 35 27 29 17 23 20 18 30 24Z','M13 18 18 36 26 48 15 38Z M51 18 47 37 39 48 49 38Z')
a(0,'3a52bb','67eaff','M4 45 19 31 8 31 32 21 22 17 58 8 48 41 42 35 17 55 24 40Z','M23 34 54 12 41 30 35 29 14 47Z','M41 21 48 19 47 25 41 28Z',star(46,21,7)+star(11,50,4))
a(1,'9f3762','ffba61','M13 9 30 26 36 11 41 30 57 33 43 41 45 58 30 49 14 56 19 40 5 31 21 29Z','M32 24 36 35 46 36 36 41 40 50 30 44 21 48 25 39 15 34 27 34Z','',star(48,13,7)+star(10,20,4))
a(2,'4231a3','bc91ff','M6 46 14 28 24 34 44 8 42 24 60 15 34 42 41 47 15 55Z','M10 44 20 36 25 44 16 50Z M23 37 42 16 37 29 54 21 29 41Z','M28 46 34 45 27 50Z',star(48,24,6))
a(3,'a03287','ff95e8','M32 5Q42 16 41 25L55 14 51 33 61 30Q57 54 32 55 7 55 3 30L14 33 9 14 23 25Q22 16 32 5Z','M32 13Q43 28 32 41 21 28 32 13Z M10 37Q25 37 29 50Z M54 37Q39 37 35 50Z','M16 24 21 36 29 42Z M48 24 43 36 35 42Z',star(32,48,5))
a(4,'35409c','a3eaff','M32 4 50 27 32 60 14 27Z M32 16 40 28 32 45 24 28Z','M14 12Q-5 46 27 56 7 39 14 12Z M50 12Q69 46 37 56 57 39 50 12Z','',star(32,29,7))
r(0,'417629','c4f46b','M6 57 9 41 20 37 16 28 27 32 36 23 24 20 57 7 46 40 42 29 33 38 36 48 26 44 22 55Z','M10 53 51 13 40 30Z M30 20 54 10 38 20Z','M17 51 27 41 21 51Z',star(15,16,5))
r(1,'af361c','ff9844','M6 20 22 31 17 35 29 39 26 45 38 45 35 39 47 35 42 31 58 20 54 44 43 54 21 54 10 44Z M22 28 31 5 34 19 40 13 43 27 32 38Z','M12 32 21 46 15 44Z M52 32 43 46 49 44Z M31 32 29 25 36 21Z','M29 49H35V53H29Z')
r(2,'137793','6efbfc','M6 13Q30 6 44 19 57 33 51 58L40 39 42 27 26 22Z M13 36 30 21 28 32 58 6 39 37 43 35 8 58 25 35Z','M10 14Q42 9 50 42L36 23Z M15 52 48 18 29 40Z','',star(36,27,6))
r(3,'167058','69f4a0','M20 7H42V14H38V23Q60 36 46 53L36 57H22Q3 42 24 23V14H20Z','M28 30H34V37H41V43H34V50H28V43H21V37H28Z M38 26Q42 10 56 13 54 25 38 26Z','M24 14H38V19H24Z M19 30Q11 41 21 50L17 39Z')
r(4,'356439','acf588','M32 5Q52 9 51 31L59 49 46 46 42 57 32 49 21 57 18 46 5 49 13 29Q15 10 32 5Z','M13 45 24 34 17 33 28 31 32 41 36 31 47 33 40 36 52 46 37 41 32 47 27 41Z','M32 14Q21 22 21 31L32 37 43 31Q43 22 32 14Z',star(32,26,5))
b(0,'932845','ff8a9a','M6 50Q7 6 43 11L50 5 57 10 52 16 58 28 46 24 21 58 14 54 39 21Q21 18 6 50Z','M9 39Q18 8 44 14 22 17 9 39Z M20 53 46 20 35 37Z','',star(44,18,5))
b(1,'8a2748','ff704d','M17 46Q1 35 17 15L19 26 34 4 37 23 48 13Q62 35 47 46L42 47 40 56H24L22 47Z','M22 44Q12 27 32 24 52 27 42 44L37 45V51H27V45Z','M22 33 30 36 27 41 22 39Z M42 33 34 36 37 41 42 39Z M29 46 32 41 35 46Z')
b(2,'a51631','ff5d77','M36 9Q49 0 57 13L56 23 45 34Q30 39 29 23Z M40 15 35 24 41 28 51 20 49 13Z M7 39 21 28 31 32 35 42 20 57 10 54Z M13 43 17 50 28 40 23 35Z M48 34Q65 55 48 58 32 55 48 34Z','M17 42 38 20 43 24 22 46Z M47 44Q41 53 50 55Z')
b(3,'832147','ffa483','M5 16 24 10 32 16 40 10 59 16 51 40 41 50 42 27 32 36 22 27 23 50 12 40Z M32 38Q46 55 32 59 18 55 32 38Z','M11 21 20 25 20 43Z M53 21 44 25 44 43Z M30 45 29 53 34 55Z','M11 16 26 15 32 21 40 15 54 16 32 26Z')
b(4,'784362','e7ce9e','M28 6H36L38 13Q58 14 56 31L39 22V28Q55 30 52 45L38 36V43L45 50 32 59 19 50 26 43V36L12 45Q9 30 25 28V22L8 31Q6 14 26 13Z','M29 13H35V47L32 54 29 47Z M12 24Q14 16 27 17Z M52 24Q50 16 37 17Z','M27 24H37V28H27Z M27 37H37V41H27Z')
seal('dash','176ca2','70e8ff','M4 38 28 26 19 12 60 30 19 55 28 39Z','M9 37 51 30 29 42 34 35Z M6 22H20L23 27Z M5 49 22 42 19 47Z')
seal('blink','63329c','e0a0ff','M24 5Q-7 32 24 59 10 31 24 5Z M40 5Q71 32 40 59 54 31 40 5Z','M32 10 37 27 48 32 37 37 32 54 27 37 16 32 27 27Z','',star(49,12,5))
seal('push','aa5427','ffca74','M5 32 22 13 22 25 29 25 29 39 22 39 22 51Z M59 32 42 13 42 25 35 25 35 39 42 39 42 51Z','M32 6 36 24 32 35 28 24Z M32 58 28 40 32 29 36 40Z')
seal('pull','127559','8df8d7','M4 25 13 25 13 14 29 32 13 50 13 39 4 39Z M60 25 51 25 51 14 35 32 51 50 51 39 60 39Z','M32 14 38 32 32 50 26 32Z')
if(require.main===module){
 const sharp=require('sharp')
 const names='Basic attack|Ember Nova|Chain Spark|Second Wind|Frost Ward|Arc Dart|Starfall|Storm Ray|Bloom|Mirror Veil|Briar shot|Cinder trap|Thunderbolt|Trail balm|Bramble cloak|Reap|Grave pyre|Blood chain|Feast|Bone cage|Dash|Blink|Push|Pull'.split('|')
 const tiles=Object.values(out).map((svg,i)=>`<g transform="translate(${(i%5)*143+42+(i>=20?72:0)} ${Math.floor(i/5)*135+16})">${svg.replaceAll('sky','sky'+i).replaceAll('edge','edge'+i).replace('112','84').replace('112','84')}<text x="42" y="107" fill="#f6e4c0" text-anchor="middle" font-size="16" font-family="Georgia">${names[i]}</text></g>`)
 sharp(Buffer.from(`<svg width="740" height="685" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#13111d"/>${tiles.join('')}</svg>`)).png().toFile('skill-icons.png')
}
