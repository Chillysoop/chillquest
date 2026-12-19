// The guides write or gesture because their voices are trapped in the crown.
export const farTales={
  11:{
    place:'The Flooded Registry',title:'Names on the floodwall',npc:'Orris',role:'Stone reader',
    line:'Orris holds a torch over the only list connecting the bottles to their owners. The Queen’s guards are coming. Burn the list to hide the families, or take it through the flooded stacks so the voices can go straight home.',
    choices:['Burn the index','Carry the index'],
    costs:['A guard leaves to investigate the smoke. The families keep their hiding places.','Face both guards. Recover 3 star ore and give Reedhaven the delivery list.'],
    acts:['Light the paper chute','Lift the ledger clear'],
    beats:['The index catches. A guard runs back to the smoke.','Orris ties the ledger inside an oilskin bag. Water spills down the back stairs.'],
    end:['Orris brings home a sack of unsorted bottles. Families take turns listening at the market.','Orris calls out the house numbers with his fingers. The first nine families collect their bottles before sunset.'],
    theme:2,seed:57123,reward:'3 star ore',guardian:'Defeat the Copper King',
    rooms:[[0,0,4,'Dock'],[17,0,4,'Counting room'],[17,17,4,'Index stacks'],[34,17,4,'Sluice'],[34,0,6,'Floodwall'],[51,0,4,'Records boat'],[6,0,3,'Orris']],
    packs:[['slime','bone'],['stone','wisp'],['bone','slime'],['stone','bone','wisp']],
    ground:[['hall','water',-1,-1,1.9],['sanctum','water',-1,1,2.6]]
  },
  14:{
    place:'The Glass Choir',title:'Who owns the echoes?',npc:'Jun',role:'Glassworker',
    line:'Jun points at hundreds of glass copies of the voices stolen from Saltbridge. The noise keeps the guards awake. The real voices are safe in the Crown. Break the copies or sort them by the names scratched on their bases.',
    choices:['Smash the copies','Sort the glass'],
    costs:['Silence one guard. The shipping labels break with the glass.','Keep both guards awake. Bring back the names and 65 gold.'],
    acts:['Pull down the rack','Turn the sorting wheel'],
    beats:['The rack crashes down. The nearest ghost disappears.','The wheel turns. Behind the glass, two figures draw their swords.'],
    end:['Jun beds the broken glass in the road so travelers can find the market at night.','Jun hangs a named bottle at every stall. Families can hear each other while they wait for the Queen to fall.'],
    theme:3,seed:67245,reward:'65 gold',guardian:'Defeat Archivist Vael',
    rooms:[[0,0,4,'Lift'],[15,0,4,'Cooling rack'],[31,0,4,'Sorting wheel'],[31,-17,4,'Glass walk'],[14,-17,6,'Resonance kiln'],[14,-34,4,'Loading dock'],[6,0,3,'Jun']],
    packs:[['imp','wisp'],['stone','imp'],['imp','imp'],['bone','imp','wisp']],
    ground:[['hall','oil',0,1,1.75],['passage','water',0,1,1.9],['sanctum','oil',-2,1,1.7]]
  },
  17:{
    place:'The Crown Below',title:'Nine voices in glass',npc:'Nim',role:'Choir keeper',
    line:'Nim writes on a slate. The Queen trapped nine singers in a glass bell. Asterion guards the key. Break the bell and the singers lose their voices until the Queen falls. Keep it whole and they can stop her first Eclipse.',
    choices:['Break the bell','Free the singers'],
    costs:['Dispel one ghost beside Asterion.','Face both guards. Reach the choir for 3 star ore and help at the summit.'],
    acts:['Strike the bell','Unhook the clapper'],
    beats:['Glass falls into the water. A ghost vanishes from the royal guard.','Nine hands press against the glass. The lock is shaped like the star on Asterion’s breast.'],
    end:['Nim helps nine silent singers into the boat. She points up at the summit.','Nim turns the star key. Nine singers step out, draw breath and start a song that will stop the Queen’s first Eclipse.'],
    theme:2,seed:47397,reward:'3 star ore',guardian:'Defeat Asterion',
    rooms:[[0,0,4,'Last landing'],[16,0,4,'Listening hall'],[16,-16,4,'Glass bell'],[32,-16,4,'Mirror walk'],[48,-16,6,'Crown guard'],[48,2,4,'Choir loft'],[6,0,3,'Nim']],
    packs:[['bone','wisp'],['stone','bone'],['imp','wisp'],['stone','bone','wisp']],
    ground:[['hall','water',0,-2,1.65],['sanctum','oil',-1,2,1.7],['sanctum','oil',2,-1,1.6]]
  },
  10:{
    place:'The Flooded Choir',title:'The children in the bells',npc:'Nell',role:'Rescue crew',
    line:'Nell draws six children on the wet deck. Each time the bells ring, six small hands appear in the water below. Cutting the ropes will silence the choir. Tying them to the ferry will pull the children out.',
    choices:['Cut the ropes','Haul them aboard'],
    costs:['Remove the choir spirit. Lose the children.','Face the whole choir. Gain 3 star ore and free local brews.'],
    acts:['Cut the bell ropes','Hitch the ropes to the ferry'],
    beats:['The choir falls quiet. Six coats float up through the reeds.','Nell pulls six coughing children over the rail. The choir follows the boat.'],
    end:['Nell wraps the six coats in a sail and rows home.','On the ferry home, the smallest child taps a tune on Nell’s knee. She taps it back.'],
    theme:2, seed:80993, reward:'3 star ore', guardian:'Defeat Cantor Ysra',
    rooms:[[0,0,4,'Jetty'],[14,0,4,'Boat shed'],[14,16,4,'Rope winch'],[31,16,4,'Orchard pier'],[47,16,6,'Drowned choir'],[47,-2,4,'Lifeboat'],[6,0,3,'Nell']],
    packs:[['slime','wisp'],['stone','slime'],['bone'],['bone','stone','wisp']],
    ground:[['den','water',1,-2,1.8],['sanctum','water',0,2,2.3]]
  },
  13:{
    place:'Saltbridge Undercroft',title:'Three taps below',npc:'Orsa',role:'Kiln tender',
    line:'Three masons tap on the drain beneath Orsa’s feet. She points to two wheels. One sends brine through the drain and puts out the burning oil ahead. The other lifts the grate and lets the masons escape.',
    choices:['Flood the drain','Lift the grate'],
    costs:['Put out the oil. Drown the masons.','Leave the fire burning. Earn 65 gold and free local brews.'],
    acts:['Divert the brine','Winch up the grate'],
    beats:['The oil washes away. The tapping stops.','Three masons climb the ladder and run for the street. Oil spits through the cracks ahead.'],
    end:['Orsa lays three hammers across the sealed grate.','The masons hammer a new stone into place. Orsa presses your hand into the wet mortar.'],
    theme:3,seed:19081,reward:'65 gold',guardian:'Break the Cracked Bell',
    rooms:[[0,0,4,'Lift'],[16,0,4,'Scaffold'],[32,0,4,'Drain controls'],[32,-16,4,'Kiln'],[14,-16,6,'Pumping station'],[14,-32,4,'Masons’ pay chest'],[6,0,3,'Orsa']],
    packs:[['bone','imp'],['stone','imp'],['imp','imp'],['stone','bone','imp']],
    ground:[['passage','oil',1,0,1.8],['sanctum','oil',-2,0,2.4],['sanctum','oil',2,2,1.8]]
  },
  16:{
    place:'The Counterfeit Sky',title:'A light for the lost',npc:'Vela',role:'Star reader',
    line:'Vela’s map shows a line of footprints running straight off a cliff. A mirror above the pass has been leading refugees toward the edge. Vela can smash it or carry it outside to turn the light back toward home.',
    choices:['Smash the mirror','Light the safe path'],
    costs:['Blind one sentry. Leave the pass dark.','Face both sentries. Gain 3 star ore and free local brews.'],
    acts:['Shatter the mirror','Aim the light at Glassfall'],
    beats:['The mirror bursts. One sentry fades with its reflection.','A ribbon of light falls across the safe ledge. Both sentries turn to face you.'],
    end:['Vela knots a guide rope to the last fence post. She sets out to lead the travelers back one by one.','The first family reaches Glassfall before you do. They leave a lamp burning in your window.'],
    theme:2,seed:72641,reward:'3 star ore',guardian:'Defeat Solenne the Eclipsed',
    rooms:[[0,0,4,'Lower station'],[18,0,5,'Star chart'],[18,-15,4,'Mirror mount'],[34,-15,4,'Lens walk'],[34,4,6,'False summit'],[51,4,4,'Watch fire'],[6,0,3,'Vela']],
    packs:[['wisp','bone'],['stone','bone'],['imp','wisp'],['stone','wisp','wisp']],
    ground:[['hall','water',1,0,2],['sanctum','water',-1,1,2.6]]
  }
}
export function farArt(d,b,h,person){
  const t=farTales[d.tale]
  const [,hall,den,pass,boss,vault,guide]=d.rooms
  const host=d.slain?vault:guide
  person(host.x+1.5,host.z-1.65,t.npc)
  if(d.tale===11||d.tale===14){
    const glass=d.tale===14
    for(const r of [hall,den,pass,boss,vault]){
      const x=r.x,z=r.z-2.97
      for(const j of [-1,1])b(x+2.41*j,1.56,z,.17,3.35,.2,0x593436)
      for(const y of [.64,1.67,2.69]){
        b(x,y,z,5,.16,.62,0x904d33)
        if(r===den&&d.taken.den&&!d.answer)continue
        for(let k=-3;k<=3;k++){
          const u=x+.62*k,high=.51+.16*Math.sin(k*11+y*8)
          if(glass||r===vault){
            h(u,y+.31,z,.34,high,.36,k%2?0x4fc9c4:0x9c8cea)
            b(u,y+high+.09,z,.17,.23,.19,0xebad57)
          }else b(u,y+.43,z,.48,.7,.43,k%2?0x396459:0xc5783e,0,0,k*.05)
        }
      }
    }
    return
  }
  if(d.tale===17){
    const hands=[hall,boss,pass]
    for(const [i,r] of hands.entries()){
      const light=d.crew[i]
      for(const side of [-1,1]){
        const x=r.x+side*2.4,z=r.z-2.45
        b(x,1.14,z,.33,2.29,.34,0x494869)
        h(x,2.32,z,.7,.7,.7,light?[0xffc85c,0xff8762,0x7bead8][i]:0x677680,0,0,.785)
      }
    }
    for(let i=-4;i<=4;i++){
      const x=vault.x+i*.61
      b(x,1.37,vault.z+2.61,.44,3.8-.39*Math.abs(i),.47,0x704d72)
      h(x,1.59,vault.z+2.9,.24,1.17,.12,d.slain&&d.answer?0xffda87:0x7b95b0)
    }
    return
  }
  const lit=d.taken.den && d.answer
  for(const r of [hall,den,pass,boss,vault]){
    const x=r.x,z=r.z-2.9
    if(d.tale===10){
      for(let i=-2;i<=2;i++)b(x+i,.08,z,.89,.19,1.38,0x98604c)
      for(const dx of [-1.96,1.96])b(x+dx,1.55,z,.24,3.1,.24,0x463348)
      b(x,3,z,4.45,.27,.33,0x815043)
      for(let i=-1;i<=1;i++){
        b(x+i*1.1,2.46,z,.07,.86,.07,0xeed492)
        b(x+i*1.1,1.85,z,.54,.67,.54,0xb68431)
        h(x+i*1.1,1.5,z,.8,.12,.8,lit?0x7affef:0xffb758)
      }
    }else if(d.tale===13){
      for(const dx of [-2,2]){
        b(x+dx,1.5,z,.57,3,.56,0xc67749)
        for(let i=0;i<3;i++)b(x+dx,.56+i,z,.69,.15,.68,0x514551)
      }
      for(let i=0;i<12;i++){
        const a=Math.PI*i/6
        b(x+Math.cos(a)*1.12,1.38+Math.sin(a)*1.12,z,.61,.19,.27,0xffbf72,0,0,a+Math.PI/2)
      }
      for(let i=0;i<3;i++)b(x,1.38,z,.12,2.17,.18,0x8a4938,0,0,i*Math.PI/3)
    }else{
      for(let i=-1;i<=1;i++){
        b(x+i*1.45,1.35,z,.98,2.73,.48,0x604d8a,.22*i)
        h(x+i*1.45,1.42,z+.29,.76,2.2,.12,lit?0xffeca6:0x9e79f1,.22*i)
        h(x+i*1.45,3,z,.36,.36,.36,0xaaf9fe,0,0,.79)
      }
    }
  }
}

