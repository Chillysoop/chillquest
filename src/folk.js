import { lookOf } from './appearance.js'
import { baseBody } from './avatar-body.js'
import { avatarHead } from './avatar-head.js'

// One costume per person, including when they leave the original scene.
// Calling, coat, trim, fur, hair dye, cut, trinket, trade, build.
const V='vanguard', A='arcanist', F='ranger', W='reaver', H='human'
export const people={
  Sela:[A,8,2,3,4,4,1,'pack',1], Torr:[V,2,1,4,4,2,2,'smith',2],
  Nell:[H,6,2,2,5,3,1,'lamp',1], Ada:[H,7,0,2,5,1,1,'flag',0],
  Tess:[F,2,2,1,2,3,1,'bread',1], Bram:[V,3,1,3,4,4,2,'smith',2],
  Rue:[A,8,5,5,10,0,5,'herb',0], Mira:[W,7,2,6,7,3,5,'mail',0],
  Pip:[F,5,2,2,2,2,0,'mail',3], Fen:[W,2,0,5,7,1,0,'ribbon',3],
  Orsa:[V,2,1,3,9,5,2,'lamp',1], Holt:[W,6,1,7,5,2,1,'pack',2],
  Pella:[F,8,3,5,0,3,1,'herb',0], Varr:[W,0,1,8,5,2,2,'smith',2],
  Vela:[A,7,2,6,6,6,4,'star',0], Jori:[A,6,3,3,1,0,2,'pack',1],
  Lyra:[W,9,6,7,6,3,1,'herb',0], Senn:[V,7,6,5,7,5,3,'smith',2],
  Runa:[F,3,1,3,9,5,2,'smith',0], Edda:[A,9,2,5,6,1,5,'star',1],
  Ivo:[A,6,3,1,4,2,0,'scarf',3], Tovin:[V,6,3,1,4,0,1,'bread',2],
  Orin:[F,3,2,2,4,0,2,'lamp',0], Nella:[V,5,1,5,0,3,1,'bread',1],
  Ren:[W,5,0,3,4,5,0,'herb',2], Asha:[A,2,1,3,2,2,2,'smith',0],
  Kit:[V,7,1,1,1,1,0,'scarf',3], Corin:[W,7,3,6,5,2,3,'lamp',2],
  Elske:[F,6,6,5,7,1,2,'star',0], Sia:[W,8,2,7,8,2,0,'scarf',1],
  Tavi:[A,8,6,7,8,6,5,'star',1], Sen:[F,7,5,3,4,3,5,'mail',0],
  Fenn:[A,5,3,6,4,0,4,'lamp',1], Bess:[V,8,1,2,2,5,2,'smith',0],
  Orris:[W,0,2,5,7,4,5,'star',2], Lark:[F,6,2,7,8,1,0,'scarf',3],
  Kes:[F,7,1,6,7,2,1,'flag',0], Palla:[V,3,5,1,5,5,1,'pack',2],
  Tern:[A,7,3,5,0,0,0,'scarf',0], Jun:[A,6,2,7,8,1,2,'smith',1],
  Rill:[F,5,5,1,10,1,0,'herb',1], Alba:[W,7,6,5,6,3,5,'star',1],
  Nim:[V,9,2,4,4,4,4,'star',2], Elm:[V,5,2,1,2,2,0,'scarf',3],
  Tor:[V,8,2,1,4,0,5,'scarf',0], Iri:[A,7,2,6,7,0,0,'scarf',3], Lio:[F,7,1,1,4,2,1,'mail',0],
  Talla:[W,6,5,8,8,3,1,'pack',0], Bren:[V,9,2,3,4,5,0,'pack',2],
  Oona:[A,8,2,5,7,1,5,'pack',0], Yara:[F,3,0,1,2,3,2,'pack',1],
  Pell:[A,7,5,4,5,0,4,'pack',1], Dara:[V,6,2,1,9,3,1,'pack',0],
  Albin:[W,3,1,6,7,2,3,'pack',2], Nia:[F,2,1,5,0,1,1,'pack',0],
  Pike:[F,7,3,5,4,4,1,'mail',0], Nori:[V,3,2,3,4,1,1,'bread',1],
  Della:[A,5,3,5,5,2,2,'smith',2], Brass:[W,7,2,2,8,2,1,'lamp',0],
  Olet:[F,1,3,3,3,3,4,'star',1], Flick:[A,1,2,5,5,2,0,'lamp',2],
  Venn:[W,5,3,1,8,2,0,'bread',2], Mallow:[F,3,6,7,7,4,0,'scarf',1],
  Kesh:[V,9,2,7,3,1,1,'smith',2], Rook:[A,4,3,1,4,5,3,'lamp',0],
  Isla:[A,3,6,4,9,1,2,'star',1], Moss:[W,6,3,5,7,5,1,'scarf',0],
  Una:[F,6,1,1,8,4,2,'mail',0], Griff:[V,2,3,4,10,2,5,'smith',2],
  Petra:[A,7,2,6,3,0,4,'lamp',1], Sola:[W,8,6,2,8,2,0,'scarf',1],
  Dune:[V,5,6,7,1,3,0,'pack',1], Briar:[F,3,0,2,5,5,1,'flag',0],
  porter:[V,3,2,1,4,1,1,'pack',2], courier:[F,7,1,1,2,0,0,'mail',0],
  guard:[W,7,6,7,8,2,3,'watch',1], scout:[F,6,2,3,4,3,3,'watch',0],
  sentry:[A,8,6,5,5,2,4,'watch',0], ferryman:[W,6,5,10,7,4,0,'lamp',1],
}
const dark=0x3c2132, brass=0xf7b741, sun=0xffebb2
export function citizen(name){
  const [animal,cloth,accent,skin,hairColor,hair,accessory,trade,build]=people[name]||people.courier
  const kind=animal===H?F:animal
  const style={head:[2,0,1,3][build],body:[3,1,0,2][build],legs:build,markings:build===2?3:1,
    cloth,accent,skin,hairColor,hair,accessory,eyes:[4,2,0,5][build]}
  const look=lookOf({archetype:kind,appearance:{identity:0,looks:{[kind]:style}}})
  return {...look,human:animal===H,trade,build,scale:[.86,.84,.91,.68][build]}
}
function sisters(b,eyes,l){
  const c=0xc4764a,shadow=0x8c402d,hair=0x241b2e
  b.loft(c,[[1.14,.08,.12],[1.29,.29,.32],[1.52,.409,.382],[1.83,.425,.37],[2,.32,.29],[2.1,.06,.1]])
  b.oval(0,1.75,-.16,.976,1.02,.82,hair)
  for(const s of [-1,1]){
    b.oval(s*.4,1.51,-.01,.16,.23,.16,c)
    b.oval(s*.43,1.37,.04,.083,.135,.085,brass)
    eyes.oval(s*.16,1.64,.355,.155,.132,.048,0xffebc1)
    eyes.oval(s*.16,1.645,.377,.098,.125,.044,dark)
    eyes.oval(s*.15-.016,1.674,.399,.035,.035,.015,0xffffff)
    b.flow(hair,[[s*.054,1.75,.39,.009],[s*.18,1.78,.362,.031],[s*.283,1.74,.297,.001]])
    b.oval(s*.239,1.53,.301,.144,.068,.023,0xc05d41,s*.5)
    for(let i=0;i<4;i++){
      const x=s*(.37+i*.038),z=.19-i*.137
      b.flow(i%2?0x412737:hair,[[0,2.07,z,.145],[x,1.91,z,.15],[x*1.15,1.53,z-.21,.11],[x*.85,1.1,z-.29,.03]])
    }
  }
  b.oval(0,1.554,.386,.12,.15,.117,0xdb8958)
  b.flow(shadow,[[-.116,1.432,.349,.006],[.01,1.397,.362,.017],[.13,1.45,.343,.003]])
  b.flow(l.accent,[[-.46,1.78,.06,.056],[0,2.116,.14,.067],[.46,1.8,.05,.055]])
  if(l.trade==='flag')b.oval(-.4,2,-.35,.57,.53,.56,hair)
  else for(let j=0;j<5;j++)b.oval(.39+.052*Math.sin(j*3),1.22-.124*j,.27,.21,.22,.18,j===4?brass:hair)
}
export function citizenHead(b,l,lids){
  if(l.human)sisters(b,lids,l)
  else avatarHead(b,l,null,lids)
  if(l.trade==='ribbon')for(const s of [-1,1])b.oval(-.32+s*.116,1.94,.32,.28,.17,.13,0xff3931,0,0,s*.29)
  if(l.trade==='bread'){
    b.oval(0,2.033,-.03,.99,.246,.82,0xe4be89)
    for(let j=-1;j<=1;j++)b.oval(j*.247,2.16-j*j*.055,-.02,.54,.397,.83,sun)
  }
}
export function workClothes(b,where,s,l){
  baseBody(b,where,s,l)
  if(where==='arm' && s===-1){
    if(l.trade==='smith'){
      b.oval(0,-.44,.22,.09,1.01,.09,0x753833)
      b(-.03,.04,.22,.31,.28,.59,0x3e3b53)
      b(-.03,.04,.22,.34,.3,.16,brass)
      b(-.03,.04,.525,.315,.303,.059,0xc2c9da)
    }else if(l.trade==='lamp'){
      b.flow(brass,[[0,-.59,.32,.022],[0,-.358,.24,.023],[0,-.59,.136,.022]])
      for(const d of [-1,1])b.oval(0,-.726+d*.16,.23,.296,.099,.29,brass)
      b(0,-.72,.23,.225,.29,.22,0xffe874)
      b.oval(0,-.72,.33,.128,.219,.05,0xfffee8)
    }else if(l.trade==='watch'||l.trade==='flag'){
      b.oval(0,-.14,.26,.072,1.97,.072,0x704530)
      b.oval(0,.84,.26,.136,.19,.136,brass)
      b(-.196,.6,.26,.38,.33,.06,l.accent)
    }
  }
  if(where!=='torso')return
  const apron=['bread','smith','herb'].includes(l.trade)
  if(apron){
    b(0,.81,.233,.5,.68,.105,l.trade==='bread'?sun:0x6c3729)
    b(0,.692,.309,.379,.237,.04,0xb5693c)
    for(const s of [-1,1]) b(.171*s,.795,.339,.056,.051,.02,brass)
    if(l.trade==='herb')for(let i=-2;i<=2;i++)
      b.oval(.067*i,.91-Math.abs(i)*.03,.31,.098,.295,.083,i%2?0x5cbd86:0xbacc52,0,0,-i*.42)
  }
  if(l.trade==='pack'){
    b(0,.85,-.418,.827,.826,.52,0x703935)
    b.oval(0,1.275,-.43,.92,.251,.332,l.accent)
    for(const s of [-1,1])b(s*.21,.88,-.44,.087,.99,.56,0xcd8046)
  }
  if(l.trade==='mail'||l.trade==='pack'){
    b.flow(0x7b4225,[[-.316,1.172,.124,.064],[0,.93,.26,.067],[.371,.64,.14,.067]])
    b(.328,.64,.173,.454,.376,.299,0x9a4c29)
    b(.328,.66,.335,.407,.246,.034,sun)
    for(const s of [-1,1])b(.328+s*.096,.718,.36,.24,.022,.013,0xc18a59,0,0,s*.51)
    b.oval(.328,.664,.373,.092,.096,.028,0xc23730)
  }
  // The two halves of a ferry token joined on a brass hinge.
  if(l.human) return
  b.oval(0,1.02,.321,.194,.194,.073,brass)
  b.oval(0,1.02,.355,.129,.129,.041,0x206967)
  b(0,1.02,.377,.021,.134,.018,sun)
}

