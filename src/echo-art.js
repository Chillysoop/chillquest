// Scavenged bodies. The pale shells have a missing wedge at the brow,
// a red seam and the same split brass token as the beasts in the river book.
const ink=0x20162e, rust=0x963a32, gold=0xe8a13a, bone=0xe9d5ae, white=0xfff4c8, red=0xff493e
const sides=[-1,1]
const {sin,cos,PI}=Math
export const gates=[
  ['root','king','stars'],['jaw','echo','silence']
]
export function badge(b,y,z,r,c){
  b.oval(0,y,z,r*2.5,r*2.5,r*.58,ink)
  for(const d of sides)b.flow(gold,Array.from({length:9},(_,i)=>{
    const a=(i+1)*PI/10
    return [d*sin(a)*r,y+cos(a)*r,z+r*.34,r*.17]
  }),6)
  b.flow(c,[[.24*r,y+r*1.52,z+r*.4,.005],[-r*.22,y,z+r*.45,.38*r],[.21*r,y-r*1.31,z+.4*r,.003]],6)
}
function eye(b,x,y,z,r,c,slope=0){
  b.oval(x,y,z,r*2.65,r*2.21,r*.88,ink,0,0,slope)
  b.oval(x,y,z+.35*r,r*1.65,r*1.63,r*.61,c)
  b.oval(x,y,z+.63*r,r*.54,r*1.18,.038,ink)
  b.oval(x-.27*r,y+.35*r,z+.74*r,.44*r,.44*r,.018,white)
}
function leaf(b,x,y,z,s,c,size=1){
  b.flow(c,[[x,y,z,.025],[x+s*.21*size,y+.22*size,z,.128*size,.046],[x+s*.42*size,y+.32*size,z-.089,.002]],7)
  b.flow(white,[[x,y,z+.04,.005],[x+s*.176*size,y+.184*size,z+.052,.013],[x+s*.35*size,y+.297*size,z,.002]],5)
}
function frog(b,style,bio){
  const skin=[0x4abb66,0xe88741,0x54bdd3][bio],shade=[0x196559,0x973639,0x495198][bio]
  b.loft(skin,[[.016,.41,.36,0,0,shade],[.13,.63,.52,0,0,shade],[.41,.583,.535],[.65,.47,.446],[.82,.22,.25],[.86,.04,.05]],16)
  b.oval(0,.28,.408,.77,.43,.282,0xc6d87b)
  b.flow(ink,[[-.28,.432,.452,.003],[0,.368,.554,.024],[.28,.432,.452,.003]])
  for(const d of sides){
    b.oval(d*.49,.182,.084,.42,.284,.564,shade)
    for(let i=0;i<3;i++)b.oval(d*(.36+.103*i),.099,.38,.103,.089,.21,skin,d*.48)
    b.oval(d*.276,.634,.28,.46,.465,.4,skin)
    eye(b,d*.276,.64,.464,.145,0xffcd41)
    b.oval(d*.409,.48,.411,.108,.054,.036,white)
    leaf(b,0,.795,0,d,d===1?0xcce85a:0x89ba22,d===1?1.06:.79)
    if(style==='brood')for(let j=0;j<3;j++){
      const x=d*(.207+j*.181),y=1.13-.065*j
      b.flow(0x68416b,[[d*.24,.45,-.22,.082],[x,y,-.246,.032]])
      b.oval(x,y,-.246,.25,.28,.25,j===1?0xff86ab:0xecd57a)
      b.oval(x-.032,y+.064,-.143,.068,.076,.038,white)
    }
  }
  badge(b,.206,.54,.084,red)
}
function moth(b){
  b.loft(0x573170,[[.18,.038,.03],[.66,.33,.29],[1.16,.445,.366],[1.49,.31,.26],[1.56,.047,.05]],12)
  for(const d of sides){
    b.oval(.181*d,1.236,.234,.507,.577,.309,0xcfadfb)
    eye(b,.183*d,1.21,.377,.133,0x75fcff)
    b.flow(0xd09aff,[[d*.16,1.39,0,.124],[d*.42,1.647,-.104,.084],[d*.49,1.84,-.198,.001]])
    b.flow(gold,[[0,1.09,.34,.113],[0,.93,.428,.036],[0,.88,.387,.002]])
    for(let i=0;i<3;i++)b.oval(d*(.22-.06*i),.816-i*.162,.174,.263,.346,.156,i%2?0x534588:0x9765c4,0,0,-d*.49)
  }
  badge(b,.712,.31,.119,red)
}
function wing(b,d,quill){
  for(let j=0;j<4;j++){
    const a=1.03-.433*j,x=d*(.83-j*.076),y=.81-j*.407
    b.flow(j%2?0xb37beb:0x7153bc,[[0,0,0,.088],[x*.54,y*.4,0,.178,.086],[x,y,-.12,.015]])
    b.flow(j%2?gold:0x89edf6,[[0,0,.08,.029],[x*.47,.375*y,.086,.029],[x,y,-.1,.003]],6)
    if(quill)b.flow(0x83ffff,[[x*.68,y*.61,-.06,.072],[x*1.23,y*1.23,-.145,.001]],6)
  }
  b.oval(.441*d,.277,.096,.221,.307,.043,ink,0,0,-d*.51)
  b.oval(.441*d,.277,.119,.102,.169,.033,0xffbf5f,0,0,-d*.51)
}
function mask(b,shape,plate,gem,style){
  const jack=shape==='imp',skull=shape==='bone',ram=shape==='stone'
  const face=jack?0xf4be67:skull?bone:ram?0xb6bcca:0xffcb58
  const edge=jack?0x803844:skull?0x674866:ram?0x494257:0x90392e
  const fur=jack?0x437446:skull?0x604066:plate
  b.oval(0,-.01,-.104,1.031,.911,.874,fur)
  b.loft(face,[[-.415,.168,.206,0,.133,edge],[-.268,.344,.31,0,.117],[-.055,.479,.38,0,.08],[.228,.465,.339,0,.047],[.356,.293,.226],[.403,.016,.03]],14)
  for(const d of sides){
    for(let j=0;j<(shape==='warden'?7:3);j++){
      const a=.154+j*(shape==='warden'?.456:.75),x=sin(a)*d,y=cos(a)
      b.flow(j%2?fur:edge,[[.3*x,.33*y,0,.166],[.497*x,.444*y,-.015,.161],[.714*x,.606*y-.156,-.21,.001]],7)
    }
    if(ram){
      const arc=Array.from({length:14},(_,i)=>{
        const a=i*.337
        return [d*(.484+.285*sin(a)),.094+.303*cos(a),.033+i*.024,.16-.011*i]
      })
      b.flow(plate,arc,10)
      for(let i=2;i<9;i+=3)b.oval(...arc[i].slice(0,3),.37-i*.021,.35-i*.021,.36-i*.021,gold)
    }else if(!jack || style!=='skitter'){
      const x=jack?.61:.479,y=jack?.73:.55
      b.flow(fur,[[.232*d,.193,-.039,.178],[.395*d,.408,-.09,.139],[x*d,y,-.18,.003]])
      b.flow(jack?0xe66635:face,[[.278*d,.254,.092,.069],[.399*d,.384,.034,.093],[x*d,y,-.18,.003]],6)
    }
    eye(b,d*.206,.004,.426,.119,skull?0xff6b37:gem,d*.328)
    b.flow(edge,[[.032*d,.056,.494,.017],[d*.228,.155,.445,.069],[.509*d,.226,.201,.002]])
    b.flow(face,[[d*.062,.171,.47,.028],[d*.242,.232,.408,.055],[.483*d,.293,.18,.004]])
    if(skull||style==='hunt')for(let j=0;j<2;j++)
      b.flow(white,[[d*(.118+.122*j),-.223,.536-.06*j,.055],[d*(.117+.113*j),-.375-.105*j,.539-.06*j,.002]])
  }
  b.oval(0,-.197,.415,.384,.271,skull?.49:.321,skull?bone:face)
  b.oval(0,-.138,skull?.627:.56,.195,.137,.118,ink)
  b.flow(red,[[.129,.379,.168,.013],[.016,.236,.403,.032],[.057,.193,.456,.021],[-.006,.029,.481,.005]],6)
}
function equipment(b,d,heavy,plate,gem,magic,jack){
  b.oval(0,-.24,0,heavy?.44:.246,.642,heavy?.54:.274,ink)
  b(0,-.39,0,heavy?.53:.27,.422,heavy?.497:.295,plate)
  b.oval(0,-.19,0,heavy?.55:.332,.115,heavy?.533:.33,gold)
  b.oval(0,-.562,.057,heavy?.412:.233,.285,heavy?.402:.238,ink)
  for(let i=0;i<3;i++)b.oval((i-1)*.088,-.604,.173,.095,.184,.121,heavy?0xc1bfd2:bone)
  b.oval(0,0,0,heavy?.751:.461,heavy?.634:.392,heavy?.804:.483,plate)
  b.oval(0,.103,0,heavy?.714:.431,heavy?.407:.24,heavy?.773:.458,0x57425b)
  b.oval(0,.059,heavy?.372:.22,.148,.186,.08,gem)
  if(d>0||heavy)return
  if(magic){
    b.oval(0,-.56,.19,.081,.09,1.569,0x6c3850)
    b.oval(0,-.56,.96,.264,.282,.361,gem)
    for(const s of sides)b.flow(gold,[[0,-.56,.735,.046],[s*.188,-.56,.925,.072],[s*.101,-.56,1.21,.004]])
  }else{
    b(0,-.56,.212,.092,.107,.667,0x82432e)
    b(0,-.56,.417,.41,.079,.093,gold)
    for(const s of sides)b.flow(s<0?bone:0xb0bfd6,[[s*.054,-.564,.432,.079,.038],[s*.082,-.562,.746,.094,.039],[jack?-.24:0,-.562,jack?1.014:1.321,.003]],6)
  }
}
export function echoRig(body,part,legs,arms,kind,bio,plate,gem,u){
  const wings=[]
  if(kind==='slime')part(body,0,0,0,b=>frog(b,u.styleAI,bio))
  else if(kind==='wisp'){
    part(body,0,0,0,moth)
    for(const d of sides)wings.push(part(body,.27*d,1.12,-.102,b=>wing(b,d,u.styleAI==='quill')))
  }else{
    const heavy=kind==='stone'||kind==='warden',jack=kind==='imp'
    if(!heavy&&!u.bossKey){
      plate=jack?[0x467936,0xb34a29,0x397a87][bio]:[0x51436d,0x75314c,0x455492][bio]
      gem=jack?0xff8231:0x96ebfa
    }
    for(const d of sides){
      legs.push(part(body,d*(heavy?.307:.196),.58,0,b=>{
        b.oval(0,-.185,0,heavy?.42:.244,.569,heavy?.451:.28,ink)
        b(0,-.328,0,heavy?.466:.263,.343,heavy?.473:.302,plate)
        b.oval(0,-.204,.027,heavy?.47:.279,.099,heavy?.524:.318,gold)
        b(0,-.49,.068,heavy?.478:.292,.228,heavy?.674:.438,0x382333)
        for(let i=-1;i<2;i++)b.oval(i*.098,-.51,heavy?.334:.244,.11,.124,.178,bone)
      }))
      arms.push(part(body,d*(heavy?.69:.459),heavy?1.18:1.012,0,b=>equipment(b,d,heavy,plate,gem,u.mage,jack)))
    }
    const w=heavy?.613:.363
    part(body,0,0,0,b=>{
      b.loft(ink,[[.316,w*1.09,.292],[.422,w*1.08,.307,0,0,plate],[.69,w*.85,.275],[1.1,w*1.16,heavy?.441:.307,0,0,plate],[1.33,w*.96,.31],[1.418,.238,.195]])
      b.oval(0,.689,0,w*2.09,.143,.673,0x713837)
      b(0,.686,.315,.19,.153,.071,gold)
      for(const d of sides){
        b.flow(gold,[[d*w,1.213,.023,.061],[d*w*.65,1.105,.306,.041],[0,.884,heavy?.423:.327,.024]])
        if(jack)for(let j=0;j<3;j++)leaf(b,d*.28,1.26,-.3,d,[0x399260,0xadce34,0xf07335][j],1.23-j*.26)
        else if(!heavy)for(let j=0;j<3;j++)b.flow(bone,[[d*.319,1.07-j*.079,.112,.042],[d*.221,.983-j*.078,.264,.043],[d*.084,.968-j*.081,.324,.005]])
      }
      badge(b,1.042,heavy?.441:.346,heavy?.185:.139,red)
    })
    const head=part(body,0,heavy?1.809:1.637,.05,b=>mask(b,kind,plate,gem,u.styleAI))
    if(heavy)head.scale.setScalar(1.155)
    const ears=jack && u.styleAI==='skitter' ? part(head,0,.193,-.039,b=>{
      for(const d of sides){
        b.flow(0x437446,[[d*.232,0,0,.178],[d*.395,.215,-.051,.139],[d*.61,.734,-.141,.003]])
        b.flow(0xe66635,[[d*.278,.061,.131,.069],[d*.399,.191,.073,.093],[d*.61,.734,-.141,.003]],6)
      }
    }) : null
    return {head,wings,ears}
  }
  return {wings}
}


// Each vault keeps its own headpiece. Swept surfaces stay legible in profile.
export function finery(b,style,plate,gem,key){
  const bloom=style==='cap', wheel=style==='star'||style==='halo'
  for(const d of sides){
    b.flow(plate,[[d*.27,-.99,-.29,.21],[d*.63,-.835,-.279,.34],[d*1.097,-.676,-.2,.019]])
    b.oval(d*.697,-.81,.041,.206,.27,.079,gem)
    if(style==='antler'||style==='ear'){
      b.flow(plate,[[.372*d,-.257,-.14,.261],[d*.742,.215,-.162,.148],[d*1.048,.865,-.247,.007]])
      b.flow(gem,[[.47*d,-.107,.051,.039],[d*.736,.281,-.031,.052],[d*.989,.768,-.183,.001]])
      if(style==='antler')for(let j=0;j<2;j++)
        b.flow(gem,[[d*(.68+.16*j),.149+.303*j,-.152,.086],[d*(.96-.38*j),.42+.174*j,-.131,.069],[d*(1.16-.57*j),.54+.362*j,-.132,.004]])
    }
    if(style==='quill')for(let j=0;j<4;j++){
      const x=.64+j*.16,y=.81-j*.239
      b.flow(j%2?gem:plate,[[.352*d,-.468,-.31,.103],[.822*x*d,.45*y-.176,-.284,.123,.044],[x*d,y,-.289,.004]])
      b.flow(white,[[d*.41,-.326,-.196,.028],[d*x,y,-.274,.003]])
    }
    if(style==='fang')b.flow(white,[[.27*d,-.588,.437,.117],[d*.331,-.86,.527,.071],[d*.238,-1.102,.637,.004]])
    if(style==='chimney'){
      b.loft(plate,[[-1.07,.216,.238,.84*d,-.35],[.32,.164,.199,.87*d,-.37],[.65,.228,.231,.89*d,-.408,ink],[.79,.25,.255,.89*d,-.41,gold]])
      for(let j=0;j<3;j++)b.oval((.76+j*.117)*d,.781,-.425,.112,.443+j%2*.167,.113,gem)
    }
  }
  if(wheel){
    const orbit=(r,t,c)=>b.flow(c,Array.from({length:33},(_,i)=>{
      const a=i*PI/16
      return [r*sin(a),r*cos(a)-.24,-.586,t]
    }),7)
    orbit(1.172,.067,gold)
    orbit(1.074,.029,gem)
    for(let j=0;j<16;j++){
      const a=j*PI/8,x=sin(a),y=cos(a)
      b.flow(j%2?gold:gem,[[x*.975,y*.975-.24,-.534,.003],[x*1.167,y*1.167-.24,-.515,.107,.087],
        [x*(style==='star'&&!(j%2)?1.599:1.321),y*(style==='star'&&!(j%2)?1.599:1.321)-.24,-.554,.003]])
    }
  }
  if(bloom){
    const bell=key==='bell'||key==='chime'
    b.loft(plate,[[.055,.968,.672,0,0,gold],[.153,.971,.693],[.31,bell?.61:.866,.59],[.66,bell?.495:.43,.409],[.763,.114,.151,0,0,gem]])
    for(let i=-2;i<3;i++)b.oval(.304*i,.295,.612-.051*i*i,.158,.142,.107,gem)
    b.oval(0,.754,0,.197,.246,.181,gold)
  }else{
    b.loft(gold,[[-.155,.516,.447,0,0,rust],[-.097,.563,.504],[.019,.523,.492,0,0,0xffd364]])
    for(let j=0;j<9;j++){
      const a=j*PI*2/9,x=sin(a),z=cos(a)
      b.flow(gold,[[.445*x,-.053,.448*z,.112],[.547*x,.103,.521*z,.096],[.672*x,j===0||style==='crown'?.539:.296,.619*z,.005]],7)
    }
    b.oval(0,.051,.557,.18,.243,.081,gem)
  }
}
