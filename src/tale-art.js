import { farArt, farTales } from './far-tales.js'
// Set pieces sit against the walls. Keep the center free for combat and orders.
export function taleArt(d,b,h,person) {
  if(farTales[d.tale])return farArt(d,b,h,person)
  const [,hall,den,passage,boss,vault,guide] = d.rooms
  const chapel = d.tale===1
  const gold=0xdfa64e, wood=0x793e2e, iron=0x404258
  function guideAt(room) {
    const dx = room === vault ? -2.3 : 1.45
    person(room.x+dx,room.z-1.45,chapel?'Edda':'Tovin')
    b(room.x+dx+.55,.66,room.z-1.32,.1,1.37,.1,wood)
    h(room.x+dx+.55,1.46,room.z-1.32,.25,.37,.25,0xffbc4e)
  }
  if (!d.slain) guideAt(guide)
  else guideAt(vault)
  if (chapel) {
    for (const side of [-1,1]) for(let i=-1;i<=1;i++) {
      const x = hall.x+2.7*i, z=hall.z+side*3.55
      b(x,.48,z,.84,.19,2.05,wood)
      b(x-.4,.61,z,.16,1.12,2.15,0x593136)
      for(const s of [-1,1]) b(x,.28,z+s*.8,.64,.57,.15,wood)
      h(x-.4,1.19,z,.17,.05,2.17,gold)
    }
    for(const room of [den,vault]) {
      const x=room.x, z=room.z-3.2
      b(x,.53,z,5.7,1.1,1.2,wood)
      for(let i=-6;i<=6;i++) {
        const t=3.62-Math.abs(i)*.35
        b(x+i*.398,1+t/2,z,.34,t,.48,i%2?0x9e9cab:0xc4b291)
        h(x+i*.398,1+t,z,.37,.13,.52,gold)
        b(x+i*.398,1.47,z+.25,.2,.27,.025,iron)
        b(x+i*.27,.95,z+.83,.24,.11,.73,i%3?0xfee5bb:0x423044)
      }
    }
    if (d.slain && d.answer) person(vault.x-.8,vault.z-1.4,'Ivo')
    for (const room of [passage,boss]) for (const s of [-1,1]) {
      const x=room.x+s*(room.r-.5)
      for(let i=-3;i<=3;i++) {
        b(x,.41,room.z+i,.17,.82,.17,0xffdb95)
        h(x,.92,room.z+i,.16,.27,.16,0xffbb4b,0,0,.3)
      }
    }
  } else {
    for(const r of [hall,passage,vault]) for(const side of [-1,1]) {
      for(let i=-1;i<=1;i++){
        const x=r.x+i*1.71, z=r.z+side*(r.r-.8)
        b(x,.7,z,1.27,1.45,1.25,wood)
        for(const y of [.22,1.25]) b(x,y,z,1.34,.13,1.32,iron)
        b(x,1.46,z,1.12,.09,1.11,r===vault&&!d.answer?0x5c9aa4:0xffca62)
      }
    }
    for(let i=-1;i<=1;i++){
      const x=boss.x+3.2*i,z=boss.z-5.1,fire=d.answer?0xff7e2d:0x6bdadc
      b(x,1.4,z,2.87,2.81,1.63,0x934530)
      b(x,3.36,z,1.38,1.13,1.36,0x613033)
      b(x,1,z+.85,2.08,1.75,.19,iron)
      h(x,.8,z+.98,1.7,.97,.12,fire)
      for(let j=-2;j<=2;j++) b(x+j*.36,.79,z+1.06,.12,1.27,.16,iron)
    }
    const x=den.x,z=den.z-2.4
    b(x,.9,z,.39,1.8,.43,wood)
    for (let i=0;i<16;i++){
      const a=i*Math.PI/8
      b(x+Math.cos(a),1.56+Math.sin(a),z+.18,.18,.44,.18,gold,0,0,a)
      if (i%4===0) b(x,1.56,z+.2,.14,2,.13,wood,0,0,a)
    }
    h(x,1.56,z+.36,.44,.44,.38,d.taken.den?0x6bebce:0xffb744)
  }
  // The shutters are part of the wall until the quest mechanism opens.
  if(!d.taken.den) for(let i=-2;i<=2;i++) {
    const x=den.x+(chapel?4.35:i),z=den.z+(chapel?i:4.35)
    b(x,.91,z,chapel ? .28 : .88,1.83,chapel ? .88 : .28,wood)
    h(x,1.35,z,chapel ? .35 : 1,.11,chapel?1:.35,gold)
  }
}
