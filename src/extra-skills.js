// The first five IDs remain the original class book. New roots carry the same
// two forks and four leaves as earlier skills. Times and distances are in game units.
function skill(name,cd,root,range,power,element,mark,shape,color,left,right){
  return {name,cd,root,range,power,element,mark,shape,color,branches:[left,right]}
}
export const additions={
  vanguard:[
    skill('Chain Hook',7,'Hook a foe within 7 m for 115% attack. Pull it closer and inflict two cuts. Immovable foes take 60% more damage.',7,1.15,null,'bleed','single','#ffac62',
      ['Tow line','Catch a second foe within 3 m of the target.',
        ['Chain gang','Hook a third nearby foe.'],['Frost links','Chill every hooked foe.']],
      ['Barbs','Inflict three cuts instead of two.',
        ['Open wound','Hit bleeding foes 60% harder.'],['Draw steel','Gain a shield worth 10% of max health.']]),
    skill('Glacier Ram',8,'Smash foes within 4 m for 110% frost and chill them. Spend half your shield to add its spent strength as damage, up to 150% attack.',4,1.1,'frost','chill','circle','#80defa',
      ['Avalanche','Expand the smash to 5.5 m.',
        ['Ice splinters','Inflict two cuts per foe.'],['White wall','Push ordinary foes back.']],
      ['Reinforced rim','Keep your shield and still add the damage.',
        ['Ironclad','Add half your armor as damage.'],['Rally','Restore 5% health if shielded.']]),
    skill('Return Guard',12,'Hit a foe within 5 m for 65% attack and gain a 12% shield. For 4s, your next three blocks each return 85% attack as storm damage.',5,.65,null,null,'single','#ffca56',
      ['Storm guard','Counters deal 120% attack.',
        ['Razor rim','Cut the target twice before counters begin.'],['Ground wire','Counters also hit a nearby enemy.']],
      ['Hold fast','Raise the shield to 20% of max health.',
        ['Second line','Guard lasts 7s and allows five counters.'],['Brace','Each counter heals 3% of max health.']]),
  ],
  arcanist:[
    skill('Shard Relay',6,'Strike for 130% frost and chill the target. Bounce to two foes up to 4 m apart for 65% frost each. Aim within 9 m.',9,1.3,'frost','chill','bounce','#78e7fd',
      ['Ice bridge','Reach two additional foes.',
        ['Long winter','Bounce up to 6 m between foes.'],['Sharp edges','Bounces deal full damage.']],
      ['Still point','The first hit deals 45% more damage.',
        ['Brittle','The first hit deals another 70% against chilled targets.'],['Snow guard','Gain a 10% shield if no bounce is possible.']]),
    skill('Gravity Knot',9,'Pull foes within 3 m of the target together, hit for 95% void and seal them. Fire or storm detonates seals. Aim within 9 m.',9,.95,'void','void','cluster','#c991fb',
      ['Wide orbit','Draw in foes from 4.5 m.',
        ['Cold core','Also chill enemies.'],['Time sink','Slow enemies for 3s.']],
      ['Binary star','The central target takes double damage.',
        ['Dark matter','Restore 2% health per target, up to 8%.'],['Singularity','Gain a 12% shield against a lone target.']]),
    skill('Prism Echo',11,'Fire a 70% void bolt within 9 m. For 6s your next two direct hits echo for 75% frost each. Echoes cannot repeat themselves.',9,.7,'void',null,'single','#eeabf8',
      ['Split light','Echo on three hits instead of two.',
        ['Glacial lens','Echoes also chill.'],['Refraction','Echoes also strike a second nearby foe.']],
      ['Solar lens','Echoes deal fire damage and can ignite poison or detonate seals.',
        ['Flare','Echoes strike for 110% attack.'],['Coronal mist','Poison the opening target twice.']]),
  ],
  ranger:[
    skill('Briar Fan',7,'Fire a cone of arrows up to 9 m. Hit up to four foes for 100% attack and poison them twice.',9,1,null,'venom','cone','#b0dc66',
      ['Broad draw','Widen the cone and hit up to six foes.',
        ['Vine net','Root ordinary targets for 1.5s.'],['Torn leaves','Also inflict a cut.']],
      ['Needlepoint','The primary target takes 60% more damage.',
        ['Heartwood','Double the primary hit against a lone target.'],['Deep poison','Apply three doses to each target.']]),
    skill('Pinning Shot',8,'Deal 140% attack within 9 m. Interrupt a windup or root ordinary foes for 2s. An interrupted target takes 60% more damage.',9,1.4,null,null,'single','#f7cb79',
      ['Cold iron','Chill the target.',
        ['Ice trap','Chill nearby enemies within 3 m too.'],['Snap line','A successful interrupt refunds 3s.']],
      ['Serrated tip','Inflict two cuts.',
        ['Barbed flight','Deal 80% more damage against poisoned foes.'],['Hamstring','Slow the target for 4s.']]),
    skill('Hunt Mark',10,'Tag a foe within 9 m for 80% attack. Each of your next four direct hits on it within 6s adds 45% attack.',9,.8,null,null,'single','#ffe489',
      ['Run down','Your mark lasts 9s and allows six hits.',
        ['Blood trail','Each bonus hit cuts the target.'],['Fresh tracks','Killing the marked foe refunds 5s.']],
      ['Black arrow','Bonus hits deal 65% void damage.',
        ['Bullseye','Double bonus damage below 40% enemy health.'],['Hunting blind','Heal 2% health per bonus hit.']]),
  ],
  reaver:[
    skill('Crimson Toll',7,'Spend 6% of max health to strike within 4 m for 155% attack and inflict two cuts. Requires more health than the cost.',4,1.55,null,'bleed','circle','#ff6769',
      ['Blood mist','Expand the sweep to 5 m.',
        ['Infection','Also poison targets twice.'],['Sanguine veil','Gain 4% shield per target, up to 16%.']],
      ['Thin blood','Reduce the health cost to 2%.',
        ['Desperation','Deal 70% more damage below half health.'],['Last payment','Apply a third cut.']]),
    skill('Harvest',8,'Strike within 4 m for 85% void. Consume up to three cuts per foe for 45% more attack per cut. Heal 2% per cut, up to 12%.',4,.85,'void',null,'circle','#e185aa',
      ['Sickle moon','Keep the cuts on surviving foes.',
        ['Second crop','Heal up to 20% instead.'],['Grave soil','Seal each foe that was bleeding.']],
      ['Thresh','Each cut adds 75% attack instead.',
        ['Winter crop','Chill every target.'],['Reprisal','Recover 1s per cut, up to 4s.']]),
    skill('Soul Stitch',11,'Bind a foe within 7 m and its nearest neighbor within 5 m for 6s. Hit both for 75% void. Four more direct hits can jump to the other for 80% void, or 40% against a lone foe.',7,.75,'void',null,'link','#d798fa',
      ['Red thread','Cut both foes twice on binding.',
        ['Living thread','Each jump heals 3% health.'],['Long stitch','Bind across 8 m for 9s.']],
      ['Funeral cord','Jump for 115% void, or 65% against a lone foe.',
        ['Strangle','Bonus hits double below 35% enemy health.'],['Pall','Gain a 12% shield when binding.']]),
  ]
}
export const extra=(g,id)=>additions[g.archetype||'vanguard']?.[id-5]
export const rankScale=(g,id)=>1+.1*g.build[id].rank
export function rangeOf(g,id){
  const b=g.build[id]
  if(b.path===0){
    if(g.archetype==='vanguard'&&id===6)return 5.5
    if(g.archetype==='reaver'&&id===5)return 5
  }
  return extra(g,id).range
}
export const costOf=g=>Math.ceil(g.hero.max*(g.build[5].path===1?.02:.06))
export function targets(g,id,aim,visible){
  const h=g.hero,b=g.build[id],s=extra(g,id)
  const gap=(a,e)=>Math.hypot(a.x-e.x,a.z-e.z)
  const near=(p,r,skip=[])=>g.enemies.filter(e=>e.hp>0&&!skip.includes(e)&&gap(p,e)<=r&&visible(p,e)).sort((a,b)=>gap(p,a)-gap(p,b))
  const r=rangeOf(g,id),left=b.path===0
  if(s.shape==='circle')return near(h,r)
  if(!aim||aim.hp<=0||gap(h,aim)>r||!visible(h,aim))return []
  const list=[aim]
  if(s.shape==='bounce'){
    while(list.length<(left?5:3)){
      const next=near(list.at(-1),left&&b.leaf===0?6:4,list)[0]
      if(!next)break
      list.push(next)
    }
  }else if(s.shape==='cluster')list.push(...near(aim,left?4.5:3,list))
  else if(s.shape==='link')list.push(...near(aim,left&&b.leaf===1?8:5,list).slice(0,1))
  else if(s.shape==='cone'){
    const dx=aim.x-h.x,dz=aim.z-h.z
    list.push(...near(h,r,list).filter(e=>(e.x-h.x)*dx+(e.z-h.z)*dz>=gap(h,aim)*gap(h,e)*(left?.5:.8)).slice(0,left?5:3))
  }else if(g.archetype==='vanguard'&&id===5&&left)list.push(...near(aim,3,list).slice(0,b.leaf===0?2:1))
  return list
}

