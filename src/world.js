import {rivalName} from './road-rivals.js'
import {castle,castleGate} from './keep-art.js'
import {inKeep,gateIndex,halls,counters} from './keep.js'
import {onRoad,keepDoor} from './final-road.js'
import {air as localWeather} from './air.js'
import {stride as travelStride,followRoot,strideTime,turnBody} from './stride.js'
import { quill,spellStroke } from './strike-ink.js'
import { weaponBadge } from './weapon-badges.js'
import { brace } from './weapon-motion.js'
import {overlooks} from './lookouts.js'
import {drift,zoneAt,grovePlan} from './backcountry.js'
import {weather,footfalls,pulse} from './valley-art.js'
import {budget} from './frame-budget.js'
import {marketArt,guardArt,steam,fungus,reactionArt} from './field-effects.js'
import {crowd} from './crowd.js'
import {combatCenter,followView,streamGround} from './framing.js'
import {visitor} from './visitors.js'
import {swingAge} from './foley.js'
import * as relief3 from './sculpted.js'
import {riverBirds,collage,landscape,salt,setLight,flourishes} from './river-ink.js'
import {tail} from './avatar-body.js'
import {onBank,bankBenefit} from './far-bank.js'
import { cargoAt } from './wayside.js'
import { frameSight } from './sight.js'
import { citizen, citizenHead, workClothes } from './folk.js'
import { masks } from './crossing.js'
import { finery, echoRig, gates as gateCrests } from './echo-art.js'
import { avatarHead } from './avatar-head.js'
import { painted, paintedPart } from './figure-mesh.js'
import { baseBody, mantle } from './avatar-body.js'
import { gearStyle, wardrobe } from './avatar-gear.js'
import { avatarKey,lookOf } from './appearance.js'
import { spriteEffect } from './vfx.js'
import { clear as terrainLine, obstacleRoom } from './atlas.js'
import { activeMarks, marks, stacks } from './runes.js'
import { actions, kit, sweep, affixes, exposed } from './mobility.js'
import { colors, party } from './game.js'
import { focus } from './tactics.js'
import { atFord, pool } from './battle.js'
import { gearIcon, symbols, elementColors, enemyElement } from './equipment.js'
import { place as dropLocation, has } from './loot.js'
import { drawNumbers } from './numbers.js'
import { targetCue, supportOnly } from './combat-feedback.js'
import { autoRing, warnings, barInk, barPosition } from './combat-ink.js'
import { poolArt } from './surface-art.js'
import { CLICK, guardRadius, hereNow, nav, horizon } from './scout.js'
import { seenTravelers } from './living.js'
import { residents } from './streets.js'
import { activeRanger, factions, escorting, commission } from './factions.js'
import { objective as contractObjective, stageKey } from './contracts.js'
import { townAt, jobFor, found, raidPoint, landing, berth } from './settlements.js'
import { wharf, skiff, replica } from './shore-art.js'
import { fenVisiting, sighted } from './shore.js'
import { home, streetView, local } from './town.js'
import {
  route as roadRoute,
  road as roadHeight,
  section,
  entry,
  ford as riverCenter,
  waypoints,
  along,
  base,
  direction,
  offset,
} from './road.js'
import { restored } from './marches.js'
import { story, fork, branch, depth, signalPoint, coverRadius, inSignal } from './quests.js'
import * as T from 'three'
import { makeEffects, actionScale, fall, strikePose } from './combat-art.js'
import { riverX, water, field, surface, memory, cache, under, gap, nameAt, untamed } from './atlas.js'
const PI = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  floor = Math.floor,
  abs = Math.abs
function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
const pal = [
  {
    ground: ['#9ccc50', '#94c447', '#95c64a', '#9acb49', '#a5d150', '#8ebc45'],
    moss: ['#639d38', '#7aaa34', '#598c36'],
    tuft: ['#6caa2d', '#c7e953', '#80b931', '#e3ef6b'],
    pine: ['#164845', '#146449', '#1a8050', '#36974b', '#68ae42'],
    oak: ['#326830', '#4e9126', '#7ab327', '#9dcc32', '#b8df3a'],
    stone: ['#829087', '#a6ae99', '#929f99', '#bbc3aa'],
    sand: ['#e7be79', '#e2b671', '#e4bb77', '#dfb370', '#eac37c'],
    water: 0x23baba,
    sky: 0xfff4c6,
    flag: 0x2655b5,
  },
  {
    ground: ['#d7a435', '#e2ac43', '#eabc53', '#dba13b', '#d59837', '#dfae4c'],
    moss: ['#bb7128', '#ad7424', '#a05b1e'],
    tuft: ['#c7801e', '#ffdf5e', '#ed8536', '#fff286'],
    pine: ['#383e43', '#454e39', '#66672d', '#99942e', '#bcad34'],
    oak: ['#983e1a', '#c74c1c', '#e86c1e', '#ff9226', '#ffbf33'],
    stone: ['#837670', '#a48b75', '#ac9579', '#beb19c'],
    sand: ['#f6ce89', '#f1c685', '#f5d692', '#ebba73', '#f2cb87'],
    water: 0x33a8b3,
    sky: 0xffe5a9,
    flag: 0xac3229,
  },
  {
    ground: ['#687da3', '#6c83a8', '#778ab0', '#7683a9', '#7184a7', '#657797'],
    moss: ['#45517a', '#565386', '#564978'],
    tuft: ['#658ac1', '#81c3d6', '#9881e7', '#e884ff'],
    pine: ['#24244d', '#393482', '#4659a0', '#377fa3', '#3caab5'],
    oak: ['#442479', '#743991', '#924aab', '#b55ac4', '#c877e2'],
    stone: ['#54577a', '#8a8bab', '#777ea4', '#9da8c2'],
    sand: ['#acaac4', '#aaa7bc', '#a1a4b6', '#b8b2c5', '#a6a3b6'],
    water: 0x3870e0,
    sky: 0xc7cdff,
    flag: 0x893479,
  },
]
const marchPalette = [
  {
    ...pal[0],
    ground: ['#60b78d', '#71c89d', '#69be93', '#74c699', '#89cb9c'],
    moss: ['#498e82', '#3e9683', '#409e78'],
    oak: ['#773366', '#aa3980', '#d94a89', '#ff7ca1', '#ffb795'],
    tuft: ['#6bcf93', '#a8ffb8', '#ffabce', '#e9e479'],
    water: 0x3c95c1,
    sky: 0xffe7ce,
  },
  {
    ...pal[1],
    ground: ['#a4b3be', '#cbc8b9', '#bbc1be', '#b2b5b2', '#b6babb'],
    moss: ['#898ba1', '#878ca1', '#87919a'],
    pine: pal[2].pine,
    sand: ['#eac9a9', '#efcf96', '#f9d89b'],
    water: 0x3eadcb,
  },
  {
    ...pal[2],
    ground: ['#907cab', '#9065a3', '#9172b0', '#a677bd', '#9a6ca7'],
    moss: ['#674778', '#6e4684', '#65418a'],
    oak: pal[1].oak,
    water: 0x2540cf,
  },
]
// Recolor existing Briarwood tiles and plants without consuming any extra
// random draws. The same patch crosses tile edges and looks the same on return.
const heather = {
  ground: [0xbcc75e, 0xb9c354, 0xb0bc50, 0xc2ca68, 0xb8c759],
  moss: [0x81934a, 0x96a54b, 0x8c9641],
  tuft: [0x7d9239, 0xe8cf70, 0x929e3f, 0xdca4d8],
  bloom: [0xc85aac, 0xe884c0, 0xac70cf, 0xd971aa],
}
const birch = {
  ground: [0x85bb66, 0x85b957, 0x8ec45e, 0x90c569, 0x90bf5d],
  moss: [0x4d904f, 0x669d4c, 0x598849],
  tuft: [0x689c43, 0xa3d767, 0x7eae37, 0xd4ef86],
  bloom: [0xfff9cd, 0xffd353, 0xfff6df],
  leaves: [0x6f9139, 0x88af37, 0xa4c835, 0xcdda4d, 0xf5e474],
}
const bank = {
  ground: [0x61af78, 0x68b774, 0x6eb16c, 0x71b86b, 0x7bbf72],
  moss: [0x458661, 0x50995b, 0x4a955a],
  tuft: [0x398546, 0xa3c94e, 0x579f50, 0x759e42],
  bloom: [0x964722, 0xa45e2c, 0x80452d],
}
const cube = new T.BoxGeometry(1, 1, 1)
const mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })
const basic = new T.MeshBasicMaterial({ vertexColors: true })
const color = new T.Color()
class Blocks {
  constructor() {
    this.p = []
    this.n = []
    this.c = []
    this.i = []
  }
  add(x, y, z, w, h, d, c, turn = 0, pitch = 0, roll = 0) {
    const { position: p, normal: n } = cube.attributes,
      start = this.p.length / 3
    color.set(c)
    const e = new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, turn, roll, 'YXZ')).elements
    for (let j = 0; j < 24; j++) {
      const u = p.getX(j) * w,
        v = p.getY(j) * h,
        q = p.getZ(j) * d
      this.p.push(
        x + u * e[0] + v * e[4] + q * e[8],
        y + u * e[1] + v * e[5] + q * e[9],
        z + u * e[2] + v * e[6] + q * e[10],
      )
      const a = n.getX(j),
        b = n.getY(j),
        s = n.getZ(j)
      this.n.push(
        a * e[0] + b * e[4] + s * e[8],
        a * e[1] + b * e[5] + s * e[9],
        a * e[2] + b * e[6] + s * e[10],
      )
      this.c.push(color.r, color.g, color.b)
    }
    for (let j = 0; j < 36; j++) this.i.push(cube.index.array[j] + start)
  }
  mesh(parent, m = mat) {
    const g = new T.BufferGeometry()
    for (const [k, a] of [
      ['position', this.p],
      ['normal', this.n],
      ['color', this.c],
    ])
      g.setAttribute(k, new T.Float32BufferAttribute(a, 3))
    g.setIndex(this.i)
    const o = new T.Mesh(g, m)
    o.receiveShadow = true
    parent.add(o)
    return o
  }
}
function piece(parent, build, m) {
  const b = new Blocks()
  build(b.add.bind(b))
  return b.mesh(parent, m)
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
function dispose(g) {
  g.traverse((o) => {
    if (o.userData.sharedPart) releasePart(o)
    else if (o.geometry && o.geometry !== cube && !o.userData.keep) o.geometry.dispose()
  })
  g.removeFromParent()
}
function glowTex() {
  const el = document.createElement('canvas')
  el.width = el.height = 64
  const ctx = el.getContext('2d'),
    grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, '#fff')
  grad.addColorStop(0.52, '#ffffff80')
  grad.addColorStop(1, '#ffffff00')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(el)
}
const halo = glowTex()
const shaMat = new T.MeshBasicMaterial({
  map: halo,
  transparent: true,
  opacity: 0.48,
  color: 0x291d33,
  depthWrite: false,
})
function shadow(parent, x, z, w, d) {
  const sh = new T.Mesh(new T.PlaneGeometry(w, d), shaMat)
  sh.rotation.x = -PI / 2
  sh.position.set(x, 0.055, z)
  parent.add(sh)
  return sh
}
function oldTrailDist(x, z) {
  const a = section(x, z)
  const t = fork(a).z - z
  const side = branch(a, clamp(t, 0, depth))
  return Math.min(abs(z - roadHeight(x, a)), abs(z - roadRoute(x, a)), Math.hypot(x - side.x, z - side.z))
}
// Static 12 × 12 tiles are generated from world coordinates, independent of travel direction.
const regionalGroves=new WeakMap()
import {gesture,plates} from './gestures.js'
import * as Couriers from './couriers.js'
import {outposts,districtVillage,villages,jobLabel,stepOf} from './outposts.js'
import {stonesFor} from './carving-sites.js'
function landmarksFor(atlas,seed){
  if(!regionalGroves.has(atlas)){
    const choices=[[],[],[]]
    for(const t of atlas.groves)if(t.radius>=2.16&&!overlooks(atlas).index.has(t))choices[floor(section(t.x,t.z)/3)].push(t)
    regionalGroves.set(atlas,choices.map((a,i)=>a[floor(salt(seed+i*761,atlas.second?85:49)*a.length)]))
  }
  return regionalGroves.get(atlas)
}
function tile(root, ix, iz, atlas,g) {
  const sway=[]
  const trailDist = (x, z) => {
    const i=floor(x),j=floor(z),u=x-i,v=z-j
    const d=(a,b)=>{const k=atlas.index(a,b);return Math.min(5,atlas.trails[k]??5,.33+1.1*(atlas.trace?.[k]??9))}
    const val=(1-u)*((1-v)*d(i,j)+v*d(i,j+1))+u*((1-v)*d(i+1,j)+v*d(i+1,j+1))
    return Math.min(val, oldTrailDist(x, z))
  }
  const cx = ix * 12,
    cz = iz * 12
  const level = section(cx, cz),
    road = (x) => roadHeight(x, section(x, cz)),
    ford = (x) => riverCenter(x, section(x, cz)),
    bio = floor(level / 3)
  const env = group(root),
    p = (atlas.second ? marchPalette : pal)[bio],
    rng = random(3918 + atlas.parts[0].seed%3701 + ix * 9283 + iz * 23561),
    pick = (a) => a[floor(rng() * a.length)],
    R = (a, b) => a + rng() * (b - a)
  const solid = new Blocks(),
    terrain = new Blocks(),
    shine = new Blocks()
  const B = solid.add.bind(solid),
    G = terrain.add.bind(terrain),
    H = shine.add.bind(shine)
  const wood = [0x7c482c, 0x945a32, 0x794128, 0x673921],
    bark = 0x53311f
  const map = waypoints(level)
  const np = fork(level)
  const inTile = (x, z) => Math.round(x / 12) === ix && Math.round(z / 12) === iz
  const flats = collage(env)
  const ripples = group(env)
  const ripple = new Blocks()
  const owns = (x, z) => inTile(x, z)
  const distToSite = (x, z) =>
    Math.min(...map.map((s) => Math.hypot(s.x - x, s.z - z)), Math.hypot(np.x - x, np.z - z))
  const gateSite = atlas.parts[level].sites.find((s) => s.kind === 'settlement')
  const nearGate = (x, z) => {
    const gate = gateSite
    return gate && abs(x - gate.x) < 21 && z > gate.z - 41 && z < gate.z + 3.5
  }
  const cargo = cargoAt(atlas.parts[0].seed)
  function patch(x, z, river) {
    if (atlas.second || section(x, z) !== 0 || nearGate(x, z)) return
    const wave = 2.6 * sin(z * 0.35) + 1.2 * sin(x * 0.57 + z * 0.69)
    if (z >= -58 && z <= 36 && (river ?? abs(x - riverX(x, z))) < 4.6 + wave * 0.34) return bank
    const u = x + wave + 3.3 * sin(z * 0.11)
    if (abs(u - cargo.pack) < 12) return cargo
    if (abs(u - 8) < 8 || abs(u - 41) < 9 || abs(u - 99) < 11) return heather
    if (abs(u - 24) < 7 || abs(u - 62) < 11) return birch
  }
  function clearance(x, z) {
    if (nearGate(x, z)) return false
    const dst = trailDist(x, z)
    if (dst < 3.8 || water(x, z) || distToSite(x, z) < 4.4) return false
    if (z > road(x) && dst < 5.84) return false
    const t = np.z - z
    if (t >= -2 && t < depth + 5 && abs(branch(level, clamp(t, 0, depth)).x - x) < 4.5) return false
    return true
  }
  const inkSeed=atlas.parts[0].seed
  landscape(env,cx,cz,trailDist,(x,z)=>roadHeight(x,section(x,z)),(x,z)=>{
    const v=z-base(section(x,z))
    const edge=Math.min(36-v,v+58)
    if(edge<-.4)return 0
    const dist=abs(x-riverX(x,z))
    const radius=1.9-.45*clamp(1-edge,0,1)**2
    return clamp(.5+1.35*Math.min(edge,radius-dist),0,1)
  },bio,atlas.second,inkSeed)
  // Round the shoreline within the existing river footprint. Place the
  // endpoint once, even where neighboring terrain tiles share samples.
  for(const reach of [15.6,76.8])for(const sign of [-1,1]){
    const z=base(level)+(sign===1?34.67:-56.67)
    const x=riverX(along(level,reach),z,level)
    if(owns(x,z))relief3.spring(env,x,z,zoneAt(x,z,atlas.second),sign,salt(x+inkSeed,z))
  }
  function grass(x,z,s=1){
    const r=salt(x,z)
    if(r<.73 || nearGate(x,z))return
    const id=sin(x*.52+z*.8)>.21?11:9
    flats(id,x,z,(.33+.48*salt(z,x))*s,(.28+.36*r)*s,0,r>.85,.86)
  }
  function flower(x,z){
    const r=salt(x,z)
    if(nearGate(x,z)||r<.28)return
    flats(10,x,z,.38+r*.39,.42+r*.42,0,r>.52)
  }
  function rock(x,z,s){
    s=Math.min(s,obstacleRoom(atlas,x,z,s*.9)/.9)
    if(s<.22)return
    const r=salt(x,z)
    flats(r<.47?13:14,x,z,s*1.47,s*.99,0,r>.69,.93)
  }
  function shroom(x,z,s){if(!nearGate(x,z)&&salt(x,z)>.55)flats(12,x,z,s*1.18,s,0)}
  function pine(x,z,s,oak=false,y=0){
    const r=salt(x+inkSeed,z), zone=patch(x,z)
    const id=zone===birch&&r<.47?17:r<.025?0:bio===1?(r<.44?19:r<.72?1:17):bio===2?(r<.4?2:r<.82?18:19):r<.12?1:r<.32?2:r<.45?17:r<.69?18:r<.78?19:20
    flats(id,x,z,(id===2?3.01:4.17)*s,(3.84+salt(z,x))*s,y,r>.5,.81+salt(-x,z)*.25)
  }
  const wildflowers=relief3.meadow(env)
  for(let i=0;i<152;i++){
    const x=R(cx-6,cx+6),z=R(cz-6,cz+6),d=trailDist(x,z)
    if(d<1.45||water(x,z)||nearGate(x,z))continue
    const v=drift(x,z,inkSeed),rich=v>.62,fringe=Math.abs(v-.44)<.19
    if(fringe&&i<84){
      wildflowers.tuft(x,z,zoneAt(x,z,atlas.second),rng(),R(.52,1.28))
    }else if(rich&&rng()<.18)flower(x,z)
    else if(v>-.38||i<19)grass(x,z,rich?R(.77,1.24):.71)
  }
  // Keep accents beside paths rather than spreading equal-density scatter
  // over a tile. Reuse global coordinates without consuming terrain RNG.
  const habitat=drift(cx*.61,cz*.61,inkSeed+119)
  if(habitat>-.67){
    let placed=0
    for(let j=0;j<45 && placed<2;j++){
      const x=cx+10*(salt(cx+j,cz+inkSeed)-.5)
      const z=cz+10*(salt(cz-j,cx+inkSeed+52)-.5)
      const d=trailDist(x,z)
      if(d<2.37 || d>4.73 || nearGate(x,z) || water(x,z) || distToSite(x,z)<3)continue
      const k=salt(cx+inkSeed,cz-2)
      for(let m=0;m<4;m++){
        const dx=m*.45-.68,dz=.37*sin(x+2*m)
        if(!water(x+dx,z+dz) && trailDist(x+dx,z+dz)>1.79)
          wildflowers.edge(x+dx,z+dz,zoneAt(x,z,atlas.second),k,.67+.54*salt(x+m,z))
      }
      placed++
    }
  }
  wildflowers.finish()
  const vistas=overlooks(atlas).index, crowns=grovePlan(atlas,salt)
  // One grove per region. Its location depends on the map seed, never tile load order.
  const relic=landmarksFor(atlas,inkSeed)[bio], stones=stonesFor(atlas,inkSeed)
  for (const t of atlas.groves)
    if (owns(t.x, t.z) && !nearGate(t.x, t.z)) {
      const r = t.radius
      if(districtVillage(atlas,section(t.x,t.z))?.homes.some(h=>h.lot===t))continue
      const feature=vistas.get(t)
      if(feature){relief3.lookout(env,feature,sway);continue}
      if(stones.has(t)){
        relief3.carving(env,t.x,t.z,Math.min(1.22,.55*t.radius),stones.get(t),salt(t.x,t.z))
        flats(11,t.x+.68,t.z+.66,1.14,.72)
        continue
      }
      if(t===relic){
        relief3.shrine(env,t.x,t.z,bio+(atlas.second?3:0))
        flats(11,t.x-1.04,t.z+.7,1.29,.9)
        continue
      }
      const stamp=salt(t.x+inkSeed,t.z)
      const id=zoneAt(t.x,t.z,atlas.second)
      if(t.kind!=='trees')relief3.crag(env,t.x,t.z,r,id,stamp)
      else if(crowns.has(t))relief3.crownGrove(env,t.x,t.z,r,id,stamp,crowns.get(t),sway)
      else if(drift(t.x,t.z,inkSeed)>.23)relief3.bower(env,t.x,t.z,r,id,stamp)
      else relief3.spinney(env,t.x,t.z,r,id,stamp)
    }
  for (let i = 0; i < 23; i++) {
    const x = R(cx - 6, cx + 6),
      z = R(cz - 6, cz + 6)
    if (!clearance(x, z)) continue
    if (atlas.free(x, z)) {
      if (i < 6) grass(x, z, 0.83)
      continue
    }
    if(atlas.parts[level].groves.some(t=>Math.hypot(t.x-x,t.z-z)<t.radius+1.7))continue
    if (i < 4) {
      const tall = z < road(x) || trailDist(x, z) > 8.8
      const height = tall ? R(0.77, 1.34) : R(0.48, 0.71)
      if (obstacleRoom(atlas, x, z, 0.42) < 0.4) continue
      const hill = 0
      pine(x, z, height, rng() < 0.26, hill)
    } else rock(x, z, R(0.33, 1.34))
  }
  for (let i = 0; i < 9; i++) {
    const x = cx + R(-6, 6),
      z = cz + R(-6, 6),
      d = trailDist(x, z)
    if (d < 2.1 || d > 4.65 || water(x, z) || nearGate(x, z)) continue
    if (i % 2 === 0) {
      shroom(x, z, 0.57)
      shroom(x + 0.47, z + 0.22, 0.32)
    } else rock(x, z, R(0.27, 0.64))
  }

  // The western river now bends around the city. Carry the rescue
  // trail across that bend on a plank footbridge.
  // One shrine on the north bank, with no new obstacle or loot marker.
  if(owns(76.8,roadHeight(76.8,0)-5.4)){
    const x=riverX(76.8,roadHeight(76.8,0)-5.4,0)
    relief3.bell(env,x,roadHeight(76.8,0)-3.62)
  }
  if (owns(8.28, -21.6)) {
    for (let j = -9; j <= 9; j++) {
      const z = -21.6 + j * 0.42,
        x = branch(0, fork(0).z - z).x
      B(x, 0.016, z, 3.25, 0.12, 0.412, wood[(j + 9) % 4])
      for (const side of [-1, 1]) {
        B(x + side * 1.49, 0.61, z, 0.14, 0.15, 0.55, bark)
        if (j % 3 === 0) B(x + side * 1.49, 0.32, z, 0.23, 1, 0.24, bark)
      }
    }
  }
  function pillar(x, z, h, flag = false) {
    flats(flag?15:16,x,z,1.55+Math.min(.6,h*.17),h+.53,0,x%2>1)
  }
  function lamp(x, z) {
    B(x, 0.73, z, 0.18, 1.48, 0.18, bark, 0.3)
    B(x, 1.36, z, 0.46, 0.14, 0.46, 0x4c3940, 0.3)
    H(x, 1.63, z, 0.32, 0.48, 0.32, 0xffcf58, 0.3)
    B(x, 1.91, z, 0.48, 0.13, 0.46, 0x4c3940, 0.3)
    B(x, 2.02, z, 0.23, 0.13, 0.23, 0x644442, 0.3)
  }
  function sign(x, z) {
    B(x, 0.88, z, 0.22, 1.82, 0.22, bark, 0.14)
    for (let i = 0; i < 2; i++) {
      const y = 1.6 - i * 0.51
      B(x, y, z + 0.13, 1.23, 0.42, 0.14, pick(wood))
      B(x + 0.62, y, z + 0.13, 0.296, 0.296, 0.14, pick(wood), 0, 0, 0.785)
      B(x, y, z + 0.22, 0.67, 0.065, 0.032, 0xf9ca75)
    }
  }
  function gate(x, z) {
    pillar(x - 1.75, z, 4, true)
    pillar(x + 1.75, z, 4, true)
    B(x, 3.02, z, 3.85, 0.57, 0.88, p.stone[1])
    B(x, 3.39, z, 4.13, 0.19, 1, p.moss[1])
    B(x, 3.03, z + 0.49, 0.49, 0.49, 0.14, p.stone[3], 0, 0, 0.78)
    B(x, 3.03, z + 0.59, 0.27, 0.27, 0.11, p.flag, 0, 0, 0.78)
  }
  if (atlas.ferry && owns(14, -12)) {
    for (let i = -11; i <= 11; i++)
      B(14 + i * 0.37, -0.06, -12, 0.36, 0.2, 2.8, i % 3 ? 0xb37548 : 0xd39458)
    for (const side of [-1, 1]) {
      B(14, 0.28, -12 + side * 1.34, 8.4, 0.13, 0.15, 0x965635)
      for (let i = -2; i <= 2; i++) B(14 + i * 2, 0.28, -12 + side * 1.34, 0.18, 0.98, 0.18, 0x86523b)
      lamp(14 + side * 4, -12 + side * 1.52)
    }
  }
  function bridge(x) {
    const z = road(x)
    if(level===0 && x<20)flats(30,x,z+4.01,2.91,2.21)
    for (let i = -9; i <= 9; i++) {
      const dx = i * 0.344
      B(
        x + dx,
        -0.068,
        road(x + dx),
        0.34,
        0.175,
        3.42 + R(-0.06, 0.05),
        pick([0xb46c39, 0xd18b48, 0xad663b, 0x9c5931]),
      )
      for (let s of [-1, 1]) {
        B(x + dx, 0.056, road(x + dx) + s * 1.26, 0.052, 0.042, 0.058, 0x543237)
      }
    }
    relief3.rails(env,x,z,road)
    lamp(x - 3.1, z - 1.96)
    lamp(x + 3.15, z - 2.12)
  }
  for (const n of [0, 1, 2, 3, 4, 5, 6, 7, 8]) {
    const start = entry(n),
      at = (u) => along(n, u)
    if (base(n) !== base(level)) continue
    for (const dx of [15.6, 76.8]) if (owns(at(dx), road(at(dx)))) bridge(at(dx))
    for (const z of atlas.parts[n].crossings.map((b) => b + base(n)))
      if (owns(at(76.8), z)) {
        const x = riverX(at(76.8), z)
        for (let j = -9; j <= 9; j++) {
          B(x + j * 0.339, -0.06, z, 0.336, 0.16, 3.15, pick(wood))
          if (j % 3 === 0)
            for (const d of [-1, 1]) {
              B(x + j * 0.339, 0.23, z + d * 1.5, 0.18, 1.1, 0.18, bark)
              B(x + j * 0.339, 0.82, z + d * 1.5, 0.24, 0.17, 0.24, 0xffb445)
            }
        }
        for (const d of [-1, 1]) B(x, 0.38, z + d * 1.5, 6.4, 0.096, 0.13, 0x815033)
        lamp(x - 3.1, z - 1.97)
        lamp(x + 3.1, z - 1.97)
      }
    if (owns(at(-2), road(at(-2)) - 2.2)) {
      sign(at(-2), road(at(-2)) - 2.2)
      lamp(at(-3.13), road(at(-2)) - 2.25)
      gate(at(1.8), road(at(1.8)) - 5.18)
    }
    if (owns(at(120), road(at(120)))) {
      const x = at(120),
        z = road(x)
      gate(x, z - 4.8)
      for (const s of [-1, 1]) {
        for (let k = 0; k < 5; k++)
          B(x + s * (2.6 + k * 0.79), 0.67, z - 4.72, 0.77, 1.4, 0.71, pick(p.stone))
        pillar(x + s * 5.4, z - 3.9, 4, true)
        pillar(x + s * 4.6, z + 3.97, 1)
      }
      for (let j = 0; j < 32; j++) {
        const a = (j * PI) / 16
        G(x + 4.8 * cos(a), 0.01, z + 4.6 * sin(a), 0.31, 0.023, 0.75, p.stone[j % 2 ? 0 : 3], -a)
      }
    }
    for (const d of [30, 54, 98, 109])
      if (owns(at(d), road(at(d)) - 4.2)) {
        const x = at(d),
          z = road(x) - 4.2
        if (d === 54 || d === 109) {
          pillar(x, z, 2)
          pillar(x + 1.55, z - 0.39, 1, true)
        } else {
          lamp(x, z)
          sign(x + 1.19, z - 0.21)
        }
      }
  }
  flats.finish()
  if(terrain.i.length)terrain.mesh(env)
  if (solid.i.length) solid.mesh(env).castShadow = true
  if (shine.i.length) shine.mesh(env, basic)
  return { env, ripples, sway }
}

const archMaterial = mat.clone()
archMaterial.transparent = true
const lanterns = new Map()
import { waystone } from './road.js'
function village(scene, g) {
  const env = group(scene), flats=collage(env),
    q = story(g),
    p = (g.cycle ? marchPalette : pal)[floor(g.area / 3)],
    start = fork(g.area)
  const props = new Blocks(),
    lights = new Blocks()
  const b = props.add.bind(props),
    h = lights.add.bind(lights),
    brown = 0x693823,
    plank = 0xb06b3e
  let districtStyle = onBank(g,townAt(g.area))
  // Built along with the landmarks, never accumulated across map changes.
  const animate = (env.userData.scenery = [])
  function light(x, y, z, tint, size) {
    if (!lanterns.has(tint))
      lanterns.set(
        tint,
        new T.SpriteMaterial({
          color: tint,
          map: halo,
          blending: T.AdditiveBlending,
          opacity: 0.42,
          depthWrite: false,
        }),
      )
    const aura = new T.Sprite(lanterns.get(tint))
    aura.userData.keep = true // Sprite geometry is shared by Three.
    aura.position.set(x, y + 0.29, z + 0.34)
    aura.scale.setScalar(size)
    env.add(aura)
    return aura
  }
  // The person can stand beside the counter, well outside the sign's hit box.
  const people=env.userData.people=[]
  function npc(x,z,name,work,destination) {
    const model=residentFigure(env,animate,x,z,name,districtStyle ? .21 : 0,work)
    if(destination) people.push({model,destination})
    return model
  }
  function fire(x, z, lit) {
    b(x, 0.292, z, 0.536, 0.609, 0.524, p.stone[0], 0.3)
    b(x, 0.619, z, 0.82, 0.14, 0.86, brown, 0.24)
    if (!lit) return b(x, 0.73, z, 0.66, 0.12, 0.55, 0x512f39)
    const flame = piece(env, (add) => {
      for (let i = -2; i <= 2; i++) {
        const height = 0.38 + 0.27 * cos(i)
        const tint = i % 2 ? 0xffb023 : 0xff6819
        add(i * 0.119, height / 2, 0, 0.17, height, 0.34, tint, 0.2, 0.16, -i * 0.12)
      }
      add(0, 0.16, 0.17, 0.29, 0.34, 0.18, 0xffed78, 0, 0, 0.16)
      add(-0.15, 0.78, 0.03, 0.083, 0.12, 0.06, 0xffb443, 0, 0, -0.31)
      add(0.14, 0.94, 0, 0.055, 0.085, 0.06, 0xffdc66)
    }, basic)
    flame.position.set(x, 0.67, z)
    const aura = light(x, 1.06, z, 0xff8433, 2)
    animate.push((t) => {
      const flicker = sin(t * 5 + x) * 0.12 + sin(t * 8 + z) * 0.07
      flame.scale.y = 1 + flicker
      flame.rotation.z = 0.12 * sin(t * 4.3 + z)
      aura.scale.setScalar(2.22 + flicker * 2)
    })
  }
  function chest(x, z, open) {
    if(!open){flats(29,x,z,1.64,1.47,.04);return}
    b(x, 0.375, z, 1.23, 0.67, 0.825, brown, 0.05)
    b(x, 0.75, z - (open ? 0.335 : 0), 1.22, 0.28, 0.82, plank, 0, open ? 1.36 : 0)
    for (let i of [-1, 1]) b(x + 0.454 * i, 0.386, z, 0.119, 0.795, 0.876, 0xffb536)
    b(x, 0.519, z + 0.437, 0.221, 0.269, 0.102, 0xffc638)
    if (open) h(x, 0.72, z, 0.744, 0.19, 0.54, 0xffd345)
  }
  function shop(x, z, stop='shop') {
    flats(33,x,z-.42,4.91,4.04,.07)
    npc(
      x + (districtStyle ? -0.88 : 0),
      z + 0.86,
      districtStyle?.owners[0] || 'porter','shop',stop,
    )
    chest(x + (districtStyle?.id === 'kilnreach' ? -2.39 : 2.39), z + 1, false)
  }
  function forge(x, z, stop='forge') {
    relief3.kiln(env,x,z)
    npc(
      x + (districtStyle ? 1.06 : 0.572),
      z + (districtStyle ? 1.18 : 0.497),
      districtStyle?.owners[2] || 'Bram','forge',stop,
    )
  }
  const atlas = surface(g)
  const village=districtVillage(atlas,g.area)
  if(village){
    const v=village, [,seller,local]=villages[v.id]
    const done=memory(g).outpost?.stage===3
    relief3.lanes(env,v)
    v.homes.forEach((home,i)=>{
      relief3.dwelling(env,v,home,i,done)
      const p=home.door
      if(i<2){
        const {x,z}=home.resident
        const resident=residentFigure(env,animate,x,z,i?seller:local,.08,i?'shop':'')
        people.push({model:resident,destination:p})
        animate.push(time=>{
          const facing=gap(g.hero,p)<2.8?Math.atan2(p.x-x,p.z-z):home.yaw
          resident.rotation.y=facing+.15*sin(time*.78+i)
        })
      }else{
        relief3.pump(env,v.id,p.x,p.z,home.yaw)
      }
    })
    const road=Couriers.link(g,v.id), guest=Couriers.visitorAt(g,v.id)
    const carrier=residentFigure(env,animate,v.x,v.z,road?.path==='guard'?'guard':road?'courier':'porter',.08)
    // Each leg crosses the square along a checked path. Keep the pump clear
    // while a visitor is waiting to speak, even when motion is reduced.
    localRounds(carrier,animate,v,[v.homes[1].door,v.homes[guest?0:2].door,v.homes[0].door],v.id)
    if(guest&&(guest.step!=='settled'||g.parley==='report')){
      const point=v.homes[2].resident
      const traveler=residentFigure(env,animate,point.x,point.z,Couriers.routes[guest.id].name,.08)
      animate.push(time=>{
        const target=gap(g.hero,point)<3.7?g.hero:v
        traveler.rotation.y=Math.atan2(target.x-point.x,target.z-point.z)+.09*sin(time*1.1)
      })
    }
    if(road)relief3.project(env,v,road.path,road.step==='settled',animate)
  }
  if (atlas.city) {
    const city = atlas.city
    neighborhood(
      group(env, city.x, 0, city.z),
      new Blocks(),
      new Blocks(),
      shop,
      forge,
      npc,
      chest,
      city.town,
      city,
      g,
      animate,
    )
    districtStyle = null
  }
  if (g.area === 0) {
    wharf(g, b, h, light)
    if (g.shore?.answered) {
      const boat = piece(env, skiff)
      residentFigure(boat,animate,0,-.31,'ferryman',.18)
      boat.position.set(berth.x - 1.54, 0, berth.z)
      animate.push((t) => {
        boat.position.y = 0.057 * sin(t * 2.3)
        boat.rotation.x = 0.03 * sin(t * 2.3 + 0.6)
        boat.rotation.z = 0.037 * sin(t * 1.85)
      })
    }
  }
  for (const [i, turn] of atlas.localTurns.entries()) {
    const { x, z } = turn.tip
    relief3.trailEnd(env,x,z+turn.side*(i?2.54:2.36),floor(g.area/3)+(g.cycle?3:0),!!i)
    if (turn.glint && !memory(g)['spur' + i])
      for (let j = 0; j < 3; j++)
        h(
          x + 0.72 + j * 0.29,
          0.35,
          z + turn.side * 0.97,
          0.22,
          0.88 - j * 0.17,
          0.29,
          0xb687ff,
          0,
          0,
          -0.28 * j,
        )
  }
  // Only the lead the party has uncovered is marked in the world.
  // Keep searched dirt and the opened cache visible on the return leg.
  const bounty = g.contract
  if (bounty?.field) {
    const { x, z } = bounty.point
    const key = stageKey(bounty)
    const tint = bounty.id === 2 ? 0xffd775 : 0xff7557
    const stone = p.stone
    if (key === 'spring' || key === 'core') {
      const hot = key === 'core'
      for (let i = 0; i < 10; i++) {
        const a = (2 * i * PI) / 10
        b(x + 1.36 * cos(a), 0.37, z - 1.25 + 1.1 * sin(a), 0.9, 0.8, 0.6, stone[i % 3], -a)
      }
      h(x, 0.53, z - 1.25, 2.2, 0.15, 1.9, hot ? 0xff822e : 0x55eeff)
      for (let i = 0; i < 3; i++)
        h(
          x - 0.59 + 0.6 * i,
          1.23 + (i % 2) * 0.35,
          z - 1.25,
          0.45,
          1.32,
          0.47,
          hot ? 0xffb432 : 0x93f2ff,
          0,
          0,
          0.38 - 0.38 * i,
        )
      if (hot) fire(x, z - 1.27, true)
    } else if (key === 'beacon' || key === 'signal') {
      for (let j = 0; j < 5; j++)
        b(x + 1.3, 0.36 + 0.5 * j, z - 1, 1.93 - 0.18 * j, 0.55, 1.83 - 0.16 * j, stone[j % 3], 0.03 * j)
      b(x + 1.3, 2.72, z - 1, 1.6, 0.28, 1.6, 0x3d3569)
      for (const d of [-1, 1]) b(x + 1.3 + 0.63 * d, 3.28, z - 1, 0.25, 1.19, 0.33, 0xefc978)
      h(x + 1.3, 3.64, z - 1, 0.83, 0.83, 0.83, 0x8bdcff, 0, 0, PI / 4)
    } else if (key === 'chart' || key === 'ledger') {
      const ax = x + 0.93,
        az = z - 0.88
      b(ax, 0.41, az, 1.4, 0.85, 0.89, brown)
      b(ax, 0.88, az, 1.64, 0.19, 1.02, plank)
      b(ax, 1.08, az, 1.23, 0.09, 0.86, 0xfce3ae, 0.27)
      for (const d of [-1, 1]) b(ax + 0.58 * d, 1.14, az, 0.16, 0.18, 0.97, 0xf7bd74, 0.27)
      for (let j = 0; j < 4; j++)
        b(ax - 0.36 + 0.14 * j, 1.15, az + 0.1 * sin(j * 2), 0.1, 0.07, 0.095, 0xa84d31)
      h(ax + 0.31, 1.18, az, 0.22, 0.085, 0.22, 0xff6958, 0.3, 0.67)
      fire(x - 1.67, z - 1.1, true)
    } else if (key === 'dial') {
      const ax = x + 1,
        az = z - 1.06
      for (let i = 0; i < 3; i++)
        b(ax, 0.2 + 0.38 * i, az, 1.67 - i * 0.32, 0.41, 1.39 - i * 0.17, stone[i], 0.15)
      for (let j = 0; j < 12; j++) {
        const angle = (j * PI) / 6
        b(
          ax + cos(angle) * 0.97,
          2.1 + sin(angle) * 0.97,
          az,
          0.54,
          0.26,
          0.42,
          0xb17a45,
          0,
          0,
          angle + PI * 0.5,
        )
        h(ax + cos(angle) * 0.95, 2.1 + sin(angle) * 0.95, az + 0.23, 0.14, 0.14, 0.07, tint, 0, 0, 0.785)
      }
      h(ax, 2.1, az, 0.52, 0.52, 0.34, 0x6cf8d5, 0, 0.08, 0.785)
      for (const d of [-1, 1]) b(ax + d * 0.49, 2.1, az, 0.42, 0.12, 0.13, 0xfbc062)
    } else if (key === 'cart') {
      const ax = x + 1.34,
        az = z - 1.32
      for (let j = 0; j < 4; j++)
        b(ax, 0.43 + j * 0.15, az + j * 0.31, 2.08, 0.13, 0.33, plank, -0.2, 0, 0.12)
      for (const d of [-1, 1]) {
        b(ax + d * 0.9, 0.92, az + 0.48, 0.16, 0.5, 1.5, brown, 0.18)
        b(ax + d * 0.61, 0.41, az + 1.45, 0.13, 0.16, 1.65, plank, 0.3)
      }
      for (let j = 0; j < 9; j++) {
        const a = (j * PI * 2) / 9
        b(ax - 1.12, 0.61 + sin(a) * 0.6, az + cos(a) * 0.6, 0.22, 0.47, 0.19, 0x523741, a)
      }
      b(ax, 0.91, az, 1.22, 0.68, 0.87, 0x9b3a46, 0, 0.21, 0.14)
      for (let i = 0; i < 6; i++)
        b(x - 1.2 - i * 0.17, 0.04, z - 0.17 + i * 0.35, 0.19, 0.04, 0.28, 0x5b3844, 0, 0.49)
    } else if (key === 'camp' || key === 'mark' || key === 'duel') {
      const red = key === 'duel' ? 0x721d46 : key === 'mark' ? 0xb82f49 : 0xa15b36
      for (const d of [-1, 1]) {
        const xx = x + d * 2.8,
          zz = z - 1.45
        b(xx, 1.6, zz, 0.17, 3.22, 0.16, brown)
        b(xx, 3.17, zz, 0.35, 0.35, 0.3, 0xd6a253, 0, 0, 0.785)
        b(xx - d * 0.52, 2.36, zz, 1.05, 1.38, 0.13, red)
        b(xx - d * 0.52, 2.45, zz + 0.1, 0.44, 0.44, 0.09, 0xefe0c5, 0, 0, 0.785)
        b(xx - d * 0.52, 2.45, zz + 0.16, 0.18, 0.18, 0.08, red, 0, 0, 0.785)
        fire(xx, zz + 1.25, true)
      }
      for (const d of [-1, 1]) b(x + d * 0.8, 1, z - 3.26, 0.21, 2.85, 2.26, red, 0, 0, d * 0.67)
      chest(x + 1.89, z - 2.9, false)
    }
    if (bounty.id === 2 && bounty.stage >= 2) {
      const last = bounty.survey ? bounty.buried : bounty.checked
      for (let i = bounty.survey ? last : 0; i <= last; i++) {
        const at = bounty.points[2 + i],
          open = bounty.stage === 3 && i === last
        for (let j = 0; j < 9; j++) {
          const a = (j * 2 * PI) / 9
          b(at.x + cos(a) * 1.15, 0.07, at.z + sin(a) * 0.78, 0.54, 0.15, 0.47, stone[j % 3], 0, a)
        }
        b(at.x, 0.03, at.z, 1.96, 0.095, 1.33, 0x72472f, 0, 0.12)
        if (open) chest(at.x + 0.52, at.z - 0.4, true)
        else if (i === last) {
          for (const d of [-1, 1]) h(at.x, 0.106, at.z, 1.11, 0.055, 0.19, 0xffcc50, 0, d * 0.785)
          b(at.x + 0.94, 0.87, at.z - 0.32, 0.1, 1.64, 0.11, plank, 0, 0, -0.19)
          b(at.x + 1.1, 1.64, at.z - 0.32, 0.55, 0.13, 0.17, 0xb77842)
          b(at.x + 0.83, 0.39, at.z - 0.32, 0.46, 0.48, 0.15, 0xbac5d5, 0, 0, -0.19)
        } else for (let j = 0; j < 4; j++) h(at.x + 0.4 * j, 0.16, at.z - 0.28 * j, 0.19, 0.07, 0.19, tint)
      }
    }
  }
  if (!g.outing && !g.trip)
    for (const bank of [0, 1]) {
      const { x, z } = waystone(g.area, bank),
        lit = memory(g).stones?.[bank]
      const blue = lit ? 0x79fff4 : 0x79a6ef
      for (let i = 0; i < 16; i++) {
        const a = (i * PI) / 8
        b(x + sin(a) * 1.48, 0.058, z + cos(a) * 1.48, 0.54, 0.12, 0.42, 0x625679, a)
        if (lit || i % 4 === 0) h(x + sin(a) * 1.43, 0.13, z + cos(a) * 1.43, 0.43, 0.028, 0.1, blue, a)
      }
      for (const i of [-1, 1]) {
        const px = x + i * 1.18,
          pz = z - 1.03
        b(px, 0.84, pz, 0.51, 1.65, 0.56, 0x514569)
        for (const y of [0.2, 1.61]) b(px, y, pz, 0.7, 0.23, 0.7, 0xc89852)
        h(px, 1.02, pz + 0.29, 0.12, 0.74, 0.04, blue)
        h(px, 2.05, pz, 0.43, 0.43, 0.43, blue, 0, 0, PI / 4)
      }
      if (lit) {
        const gleam = light(x, 2.05, z - 1.03, blue, 1.47)
        animate.push((t) => {
          const a = (PI / 2) * (1 + sin(t * 1.65))
          gleam.position.x = x + cos(a) * 1.18
          gleam.position.y = 2.34 + sin(a) * 1.08
        })
        for (let i = 0; i <= 12; i++) {
          const a = (i * PI) / 12
          h(x + cos(a) * 1.18, 2.05 + sin(a) * 1.08, z - 1.03, 0.11, 0.23, 0.12, blue, 0, 0, a)
        }
      }
    }
  if (!g.area && !g.cycle && !g.outing && !g.contract) {
    const cargo = cargoAt(memory(g).seed), x = cargo.pack, z = roadRoute(x,0)-3.6
    if(cargo.kind==='barrel')for(let j=-2;j<=2;j++)
      b(x+j*.82,.047,z+.24*sin(j*4),1.3,.08,.28,brown,j*.43)
    if(cargo.kind==='boat'){
      flats(5,x-2.46,z+.78,5.87,4.69)
      flats(2,x-6.8,z+.76,3.26,4.6)
      relief3.canopy(env,x+5.72,z+1.39,.90)
      for(let i=0;i<6;i++) b(x-1.8+i*.68,.04,z+1.6+sin(i)*.4,.39,.026,.24,0xffe5b8,i*.8)
    } else if(cargo.kind==='barrel'){
      relief3.canopy(env,x-3.4,z,.94,true)
      flats(3,x+3.1,z,4.7,3.61)
      flats(31,x,z,2.09,1.93)
      for(let i=0;i<22;i++) b(x+2.2*sin(i*4),.086,z+1.6+.58*cos(i*7),.15,.16,.16,i%3?0xc64126:0xffbf33,i)
    } else {
      flats(19,x-4.68,z,4.48,4.52)
      flats(17,x+3.6,z-.8,4.79,4.88)
      for(const dx of [-1.8,1.8])b(x+dx,1,z,.092,2.1,.09,plank)
      for(let i=-5;i<=5;i++){
        b(x+i*.34,1.34+.009*i*i,z,.35,1.2,.083,i%3?0x8d53ac:0xf8bb7d)
        b(x+i*.34,.06,z+1.4,.35,.07,1.1,i%3?0x684182:0xce9241,.13)
      }
    }
    const motes = piece(env, add=>{
      for(let i=0;i<18;i++) add(3*sin(i*2),.7+.52*cos(i),1.7*sin(i*3),.063,.045,.096,cargo.tone,i)
    },basic)
    animate.push(t=>{motes.position.set(x+.58*sin(.63*t),.31+.24*cos(t),z+.4*sin(t*.43));motes.rotation.y=.15*sin(t*.74)})
  }
  for (const s of g.stops) {
    const x = s.x,
      z = s.z
    if (s.kind === 'settlement') {
      const t = onBank(g,townAt(g.area)),
        lit = found(g, t)
      const rock = p.stone,
        top = t.roof
      if (g.settlements[t.id].raid === 'active') {
        const pt = raidPoint(t)
        for (const side of [-1, 1]) {
          const cx = pt.x + side * 2.35
          b(cx, 1.45, pt.z, 0.13, 2.95, 0.13, brown)
          b(cx + side * 0.48, 2.16, pt.z, 1, 1.22, 0.12, 0xb21f32)
          b(cx + side * 0.48, 2.22, pt.z + 0.07, 0.33, 0.33, 0.1, 0xffc372, 0, 0, 0.785)
          b(cx, 2.94, pt.z, 0.3, 0.3, 0.25, 0xc6814c, 0, 0, 0.785)
        }
      }
      // An open passage between two roofed guard towers.
      b(x, 0.04, z - 1.32, 6, 0.18, 3.1, rock[2])
      b(x, 0.15, z - 2, 2.4, 0.06, 4.4, t.banner)
      for (const side of [-1, 1]) {
        const xx = x + side * 2.88,
          zz = z - 3.45
        relief3.watch(env,xx,zz+.87,side)
        b(x + side * 1.73, 1.29, z - 2.06, 0.28, 2.68, 0.41, brown)
        b(x + side * 1.72, 1.84, z - 0.99, 0.41, 0.24, 0.48, brown)
        fire(x + side * 1.94, z - 0.58, true)
        relief3.rampart(env,x+side*4.23,zz-.55,side,t.banner)
      }
      env.userData.arch=relief3.arch(env,x,z-2.62,lit,archMaterial)
      for (let j = 0; j < 8; j++)
        b(
          x + 1.29 * cos(j * 0.785),
          0.152,
          z + 1.24 * sin(j * 0.785),
          0.29,
          0.11,
          0.29,
          lit ? 0x6eeafd : 0xffca64,
          0.785,
        )
      // Matching banners guide the approach from the ford.
      for (const [px, pz] of [
        [x - 3.89, -5],
        [x - 3.89, -10],
        [x - 4.64, -16],
        [x - 3.89, -22],
        [x - 3.89, -26],
        [x + 5.9, -10],
        [x + 6.4, -17],
        [x + 5.32, -23],
      ]) {
        const xx = x + direction(g.area) * (px - x),
          zz = base(g.area) + pz
        b(xx, 1.32, zz, 0.14, 2.79, 0.14, brown)
        b(xx + 0.41, 2.26, zz, 0.93, 0.87, 0.09, t.banner)
        b(xx + 0.41, 2.26, zz + 0.075, 0.4, 0.4, 0.08, t.sky, 0, 0, 0.785)
      }
    }
    if (s.kind.startsWith('errand')) {
      const j = Number(s.kind.slice(-1)),
        type = jobFor(g).stages[j][0],
        t = townAt(g.area)
      const xx = x + 0.73,
        zz = z - 0.92
      if (type === 'chest') chest(xx, zz, s.visited)
      if (type === 'rescue' && !s.visited) npc(xx, zz, rescueName(g))
      if (type === 'cloth' || type === 'hunt') {
        b(xx, 1.2, zz, 0.16, 2.46, 0.16, brown)
        b(xx + 0.44, 2.02, zz, 1, 0.731, 0.1, t.banner)
        b(xx + 0.42, 2.04, zz + 0.09, 0.44, 0.44, 0.12, 0xffce6b, 0, 0, 0.785)
      }
      if (type === 'lamp' || type === 'kiln') {
        b(xx, 0.49, zz, 0.77, 1.08, 0.77, p.stone[0])
        for (let side of [-1, 1]) b(xx + side * 0.51, 0.76, zz, 0.215, 1.54, 0.83, p.stone[1])
        const lit = (t.region === 2) !== s.visited
        b(xx, 1.07, zz, 1.11, 0.27, 1.04, brown)
        if (lit)
          for (let k = -2; k <= 2; k++)
            h(xx + 0.16 * k, 1.61, zz, 0.184, 1.28 - 0.3 * abs(k), 0.6, k % 2 ? 0xff7912 : t.sky)
      }
      if (type === 'crystal') {
        for (let k = -1; k <= 1; k++) {
          b(xx + 0.5 * k, 0.84, zz, 0.41, 1.3 + cos(k * 2), 0.46, t.banner, 0, 0, -k * 0.3)
          h(
            xx + 0.46 * k,
            1.14,
            zz + 0.27,
            0.22,
            0.75 + cos(k * 2) * 0.53,
            0.18,
            s.visited ? 0xf6ffff : t.sky,
            0,
            0,
            -k * 0.3,
          )
        }
      }
    }
    if (untamed(s.kind)) {
      const spent = s.visited
      const cart=s.kind==='wild2', pool=s.kind==='wild1'||s.kind==='wild5'
      relief3.wayside(env,cart?x-1:x,z-(cart?1.2:pool?1.5:s.kind==='wild4'?1:0),zoneAt(x,z,atlas.second),s.kind,spent,salt(x+atlas.parts[0].seed,z))
      if(cart)chest(x+.88,z-.5,spent)
      else if(s.kind==='wild0')chest(x+.28,z-.69,spent)
      else if(s.kind==='wild3' && !spent)h(x,1,z,.5,.5,.5,0x71f4de,.53,.1,.8)
    }
    if (s.kind === 'shop') shop(x + 1.26, z - 3.41,s)
    if (s.kind === 'forge') forge(x + 1.32, z - 3.34,s)
    if (cache(s.kind)) {
      if (s.kind === 'cache4' && !s.visited) {
        for (const j of [-1, 1]) {
          b(x + j * 1.2, 1, z - 1.7, 0.41, 2, 0.43, 0x535b96)
          b(x + j * 1.2, 1.9, z - 1.7, 0.58, 0.16, 0.55, 0xffca64)
          h(x + j * 1.2, 2.36, z - 1.7, 0.36, 0.36, 0.36, 0x70eeff, 0, 0, 0.78)
        }
      }
      if (s.visited || memory(g).seen[s.kind]) chest(x + 0.84, z - 0.86, s.visited)
      else {
        for (let i = 0; i < 4; i++)
          b(x + 0.53 + i * 0.22, 0.19, z - 0.73, 0.16, 0.52, 0.41, 0x86a532, 0.25, 0.29, i * 0.13)
        h(x + 0.84, 0.44, z - 0.77, 0.22, 0.22, 0.12, 0xffef83, 0, 0, 0.78)
      }
    }
    if (s.kind === 'postern') {
      const tint = s.visited ? 0x666e80 : [0x58ffe1, 0xff9447, 0xaecbff][floor(g.area / 3)]
      const y = z - 3.35,
        rock = p.stone
      b(x, 1.6, y - 0.68, 4.5, 3.4, 1.2, 0x211c34)
      for (let j = 0; j < 5; j++) {
        b(x, 0.04 + j * 0.135, y + 1.92 - j * 0.41, 3.65 - j * 0.13, 0.28, 0.59, rock[(j + 1) % 4])
        h(x, 0.186 + j * 0.135, y + 1.91 - j * 0.41, 1.6 - j * 0.22, 0.026, 0.09, tint)
      }
      for (const side of [-1, 1]) {
        const px = x + side * 1.71
        for (let j = 0; j < 6; j++) b(px, 0.25 + j * 0.55, y, 0.91, 0.54, 1.22, rock[(j + 1) % 4])
        for (const height of [0.27, 2.94]) b(px, height, y, 1.24, 0.34, 1.48, 0x5a4850)
        h(px, 1.52, y + 0.65, 0.14, 1.76, 0.11, tint)
        h(px, 2.08, y + 0.7, 0.35, 0.35, 0.1, tint, 0, 0, 0.785)
        b(px, 3.56, y, 0.62, 0.65, 0.62, rock[2], 0, 0.78)
        h(px, 4.06, y, 0.38, 0.44, 0.41, tint, 0, 0, 0.785)
        h(x + side * 1.13, 1.78, y + 0.02, 0.09, 2.4, 0.1, tint)
        for (let j = 0; j < 4; j++)
          b(
            x + side * (1.8 + j * 0.28),
            0.22 + j * 0.12,
            y - 1.03,
            0.83,
            0.8 + j * 0.28,
            1.75,
            rock[j],
            side * 0.22,
          )
      }
      for (let j = 0; j < 4; j++) b(x, 3.28 + j * 0.35, y, 4.1 - j * 0.85, 0.37, 1.4, rock[j])
      h(x, 3.58, y + 0.77, 0.73, 0.73, 0.14, tint, 0, 0, 0.785)
      b(x, 3.58, y + 0.86, 0.33, 0.33, 0.11, 0x30293e, 0, 0, 0.785)
      h(x, 1.78, y + 0.05, 0.63, 0.65, 0.09, tint, 0, 0, 0.785)
    }
    if (s.kind === 'cave' || s.kind === 'dungeon') {
      const cave = s.kind === 'cave',
        y = z - 3.18
      relief3.threshold(env,x,y,cave,floor(g.area/3)+(g.cycle?3:0))
      if(!cave)for(const i of [-1,1])fire(x+i*2.13,y+1.74,true)
      for (let i = 0; i < 4; i++) {
        b(x, 0.21 - i * 0.049, y + 0.64 + i * 0.37, 3.14, 0.32, 0.514, p.stone[i % 3])
        if (!s.visited)
          h(
            x,
            0.385 - i * 0.049,
            y + 0.83 + i * 0.37,
            1.7 - i * 0.34,
            0.05,
            0.064,
            cave ? 0x7ef4ff : 0xffb044,
          )
      }
      if (s.visited) fire(x - 1.43, y + 1.39, true)
    }
    if (s.kind === 'tracks' || s.kind === 'runes' || s.kind === 'grove') {
      for (let i of [-1, 1]) {
        if (s.kind === 'tracks')relief3.cluster(env,x+i*2.68,z,i)
        else {
          relief3.pillar(env,x+i*2.43,z,i,s.kind==='grove')
        }
      }
    }
    if (s.kind === 'shrine') {
      b(x, 0.24, z - 1.45, 2.82, 0.46, 2.28, p.stone[1], 0.22)
      h(x, 0.48, z - 1.45, 2.53, 0.12, 2.11, 0x42dae6, 0.22)
      for (let j = -1; j < 2; j++)
        b(
          x + j * 0.53,
          1.28,
          z - 1.7,
          0.543,
          j ? 1.51 : 2.38,
          0.576,
          s.visited ? 0x92bdc3 : 0x63ffe3,
          0.72,
          0.1,
          -j * 0.26,
        )
    }
  }
  if(g.site==='rival' && g.roadRivals?.spot){
    const {x,z}=g.roadRivals.spot
    const rival=npc(x,z,rivalName(g))
    rival.rotation.y=Math.atan2(g.hero.x-x,g.hero.z-z)
  }
  npc(start.x + 1.34, start.z - 1.33, q.npc,null,start)
  const done = g.quests[g.area] === 'done'
  if (done) {
    fire(start.x - 1.36, start.z - 1.45, true)
    b(start.x + 1.89, 1.4, start.z - 2.38, 0.129, 2.91, 0.124, brown)
    b(start.x + 2.46, 2.49, start.z - 2.38, 1.01, 0.686, 0.132, 0x4ebe83)
    if (q.type === 'rescue') npc(start.x + .22, start.z - 1.47, q.target)
  } else if (!g.trip) {
    b(start.x, 1.148, start.z - 2.31, 2.8, 0.197, 0.15, brown, 0.18)
    for (const s of [-1, 1])
      b(start.x + s * 1.28, 0.716, start.z - 2.31 - s * 0.22, 0.21, 1.435, 0.22, brown)
  }
  for (const d of [11.5, 19.4]) {
    const pt = branch(g.area, d)
    fire(pt.x + 1.76, pt.z, q.type === 'lights' ? done || g.trip?.lit >= (d > 15 ? 2 : 1) : true)
  }
  // The clues at the fork and along the route refer to the traveler's story.
  const end = branch(g.area, depth)
  const returning = done || g.trip?.returning
  function letter(x, z, angle) {
    b(x, 0.041, z, 0.518, 0.052, 0.36, 0xfff3d3, angle)
    b(x, 0.081, z, 0.135, 0.036, 0.13, 0xd32726, angle)
  }
  function wagon(x, z, c) {
    b(x, 0.73, z, 2.26, 0.65, 1.23, plank)
    for (let i of [-1, 1]) {
      b(x, 0.96, z + i * 0.61, 2.37, 0.14, 0.1, brown)
      for (let j of [-1, 1]) {
        b(x + i * 0.81, 0.44, z + j * 0.73, 0.74, 0.74, 0.17, 0x4a2d25, 0, 0, 0.42)
        b(x + i * 0.81, 0.44, z + j * 0.84, 0.3, 0.3, 0.12, plank, 0, 0, 0.42)
      }
    }
    for (let i = -1; i <= 1; i++) b(x, 1.59 - abs(i) * 0.31, z + i * 0.455, 2.09, 0.62, 0.524, c)
    b(x + 0.03, 1.93, z, 0.224, 0.114, 0.66, 0xffc140)
  }
  function bell(x, z, s) {
    for (let d of [-1, 1]) b(x + d * 0.81 * s, 1.33 * s, z, 0.19 * s, 2.65 * s, 0.2 * s, brown)
    b(x, 2.65 * s, z, 2.2 * s, 0.21 * s, 0.33 * s, plank)
    b(x, 2.03 * s, z, 0.672 * s, 1.13 * s, 0.67 * s, 0xb86214)
    b(x, 1.6 * s, z, 1.08 * s, 0.389 * s, 1.06 * s, 0xf89f23)
    b(x, 1.35 * s, z, 1.26 * s, 0.18 * s, 1.22 * s, 0xffd356)
    b(x, 1.11 * s, z, 0.311 * s, 0.38 * s, 0.31 * s, brown)
  }
  function mirror(x, z, lit) {
    b(x, 1.23, z, 0.24, 2.5, 0.24, 0xda973c)
    b(x, 2.44, z, 1.48, 1.48, 0.23, 0xffcd63, 0, -0.3, 0.785)
    h(x, 2.49, z + 0.13, 1.12, 1.12, 0.08, lit ? 0x89faff : 0x493c7d, 0, -0.3, 0.785)
    if (lit) h(x, 2.55, z + 0.19, 0.396, 0.39, 0.07, 0xfffece, 0, -0.3, 0.785)
  }
  if (g.cycle) {
    // Clues sit on the spur itself so the fork can be read from either end.
    const region = floor(g.area / 3),
      ink = [0x67ffe2, 0xffb24d, 0xe9b6ff][region]
    const at = (d, side = 1) => {
      const u = branch(g.area, d)
      return [u.x + side * 2.24, u.z]
    }
    const lamp = (x, z, on) => {
      b(x, 1.1, z, 0.19, 2.22, 0.2, brown)
      b(x, 2.15, z, 0.93, 0.16, 0.78, 0xb47838)
      b(x, 3.02, z, 1.06, 0.2, 1.02, 0x483060)
      b(x, 3.2, z, 0.56, 0.2, 0.57, 0xd69948)
      for (const j of [-1, 1]) b(x + j * 0.36, 2.57, z, 0.1, 0.87, 0.17, brown)
      if (on) h(x, 2.59, z, 0.6, 0.76, 0.52, ink)
      else b(x, 2.59, z, 0.6, 0.76, 0.52, 0x453458)
    }
    if (q.type === 'lights')
      for (const d of [11.5, 19.4]) lamp(...at(d, -1), done || g.trip?.lit >= (d > 15 ? 2 : 1))
    if (g.area === 0) {
      for (const d of [1, 7, 12, 17, 21, 25])
        for (const s of [-1, 1]) {
          const [x, z] = at(d, s)
          for (let i = -1; i <= 1; i++)
            b(x + i * 0.23, 0.44, z, 0.12, 1 + sin(i + d) * 0.37, 0.14, 0x5d9f3c, 0, 0, i * 0.2)
          for (const wing of [-1, 1])
            h(x + wing * 0.13, 1.27 + 0.22 * sin(d), z + 0.31, 0.23, 0.3, 0.09, ink, 0, 0, wing * 0.55)
        }
    } else if (g.area === 1) {
      for (const d of [4, 14, 24]) bell(...at(d, d === 14 ? 1 : -1), 0.82)
      for (let j = 0; j < 12; j++) {
        const a = (PI * j) / 6
        b(end.x + 1.05 * cos(a), 0.65, end.z - 3 + 1.05 * sin(a), 0.69, 1.3, 0.45, p.stone[j % 3], a)
      }
    } else if (g.area === 2) {
      for (const d of [7, 15, 22, 27])
        for (const s of [-1, 1]) {
          const [x, z] = at(d, s)
          b(x, 1, z, 1.42, 2.05, 0.52, 0x718579)
          b(x, 2, z, 1.56, 0.33, 0.76, 0x609547)
          for (let i = 0; i < 4; i++)
            h(x, 1.48 - 0.26 * i, z + 0.27, 0.44 + abs(sin(d + i)) * 0.55, 0.07, 0.03, ink)
        }
    } else if (g.area === 3) {
      for (const d of [6, 18, 26]) {
        const [x, z] = at(d)
        b(x, 0.42, z, 2.59, 0.62, 1.1, 0x814427)
        b(x, 1.57, z, 0.11, 2.48, 0.13, brown)
        for (let k = 0; k < 4; k++)
          b(
            x + 0.52 - 0.11 * k,
            1.12 + k * 0.4,
            z,
            1.05 - k * 0.22,
            0.41,
            0.11,
            k === 1 ? 0xe5784a : 0xfff3d3,
          )
      }
    } else if (g.area === 4 || g.area === 8) {
      for (const d of [6, 16, 25]) {
        const pt = branch(g.area, d)
        for (const s of [-1, 1]) {
          b(pt.x + s * 2, 1.7, pt.z, 0.6, 3.4, 0.66, p.stone[2])
          for (let i = 0; i < 3; i++)
            b(pt.x + s * (1.91 - i * 0.44), 3.41 + i * 0.33, pt.z, 0.83, 0.36, 0.79, p.stone[0])
          h(pt.x + s * 2, 2.23, pt.z + 0.365, 0.34, 0.34, 0.08, g.area === 4 ? 0x45afff : ink, 0, 0, 0.78)
        }
        if (g.area === 8) h(pt.x, 3.75, pt.z, 0.66, 0.66, 0.4, ink, 0, 0, 0.78)
        b(pt.x, 4.37, pt.z, 1.48, 0.51, 0.84, 0xb27c42)
      }
    } else if (g.area === 5) {
      for (const d of [8, 14, 21, 26]) {
        const [x, z] = at(d, d % 3 ? 1 : -1)
        b(x, 0.5, z, 2.15, 1, 0.88, brown)
        for (const s of [-1, 0, 1]) {
          h(x + 0.67 * s, 1.41, z, 0.48, 0.67, 0.46, [0x69e4ff, 0xfdcc67, 0xeba7ff][s + 1])
          b(x + 0.67 * s, 1.8, z, 0.31, 0.16, 0.32, plank)
        }
      }
    } else if (g.area === 6) {
      for (let d = 2; d < 29; d += 0.66) {
        const [x, z] = at(d, -1)
        h(x + 0.85, 0.13, z, 0.15, 0.11, 0.82, 0xf5edff)
        b(x, 0.46, z, 0.44, 0.82, 0.42, d % 3 < 1 ? 0xefa0e7 : 0x9560cd)
      }
    } else if (g.area === 7) {
      for (const d of [4, 12, 20, 27]) mirror(...at(d), done || g.trip?.lit >= (d > 15 ? 2 : 1))
    }
  } else
    switch (g.area) {
      case 0: {
        if (!returning) {
          const x = start.x - 1.43,
            z = start.z - 1.63
          b(x, 0.31, z, 0.91, 0.57, 0.44, 0x8a3f27, -0.25)
          b(x, 0.52, z, 0.95, 0.24, 0.51, 0xd47229, -0.25)
          b(x - 0.07, 0.392, z + 0.26, 0.16, 0.24, 0.08, 0xffbe38, -0.25)
          letter(x - 0.34, z + 0.54, 0.32)
          for (let d of [3, 7, 14, 16, 23, 26]) {
            const pt = branch(0, d)
            letter(pt.x + sin(d) * 0.96, pt.z, d * 1.4)
          }
        }
        break
      }
      case 1:
        if (!done)
          for (let d of [13, 24]) {
            const pt = branch(1, d)
            wagon(pt.x - 2.64, pt.z, d === 13 ? 0xb82430 : 0xfff4c4)
          }
        break
      case 2: {
        const x = end.x,
          z = end.z - 3.3
        b(x, 1.7, z, 3, 3.46, 1.49, 0xe6ba84)
        for (let i = 0; i < 4; i++) b(x, 3.45 + i * 0.35, z, 3.83 - i * 0.88, 0.36, 1.91, 0x993224)
        for (let d of [-1, 1]) b(x, 3.1, z + 1, 4.74, 0.292, 0.19, brown, 0, 0, d * 0.785)
        b(x, 3.1, z + 1.14, 0.54, 0.54, 0.26, plank)
        const pt = branch(2, 19)
        wagon(pt.x - 2.5, pt.z, 0xdab157)
        break
      }
      case 3: {
        const x = end.x,
          z = end.z - 2.41
        b(x, 1.56, z, 0.55, 3.27, 0.61, brown, 0.19)
        for (let i = -1; i <= 1; i++)
          b(
            x + i * 0.91,
            3.48 - abs(i) * 0.79,
            z,
            1.78,
            1.41,
            1.78,
            i === 0 ? 0x7bb52a : 0x4d841f,
            0.16 * i,
          )
        if (!returning) {
          b(x - 0.46, 2.61, z + 0.99, 0.16, 0.41, 0.14, brown)
          b(x - 0.46, 2.25, z + 0.99, 0.58, 0.58, 0.54, 0xef2d17, 0.15)
          b(x - 0.52, 2.32, z + 1.26, 0.17, 0.14, 0.07, 0xff9e6b)
        }
        break
      }
      case 4:
        bell(end.x, end.z - 2.64, 1.65)
        break
      case 5:
        for (let d of [12, 20]) {
          const pt = branch(5, d)
          const x = pt.x - 2.42,
            z = pt.z
          for (let side of [-1, 1]) b(x + 0.75 * side, 1.42, z, 0.18, 2.95, 0.18, brown)
          b(x, 2.04, z, 1.36, 0.98, 0.19, 0x9c2823)
          b(x, 2.04, z + 0.13, 0.46, 0.46, 0.05, 0xffd26a, 0, 0, 0.785)
          fire(x, z + 0.38, done || g.trip?.lit >= (d === 12 ? 1 : 2))
        }
        break
      case 6:
        for (let d of [10, 14, 19, 24, 28]) {
          const pt = branch(6, d)
          for (let k = 0; k < 4; k++)
            b(
              pt.x - 2 - k * 0.33,
              1,
              pt.z,
              0.45,
              2.32 + cos(k * 2 + d),
              0.61,
              [0x99feff, 0x20a9d4, 0x5bd1ff, 0x428aec][k],
              0.49,
              0.1,
              (k - 1) * 0.236,
            )
        }
        break
      case 7:
        for (let d of [11.5, 19.4]) {
          const pt = branch(7, d)
          mirror(pt.x - 2.43, pt.z, done || g.trip?.lit >= (d > 15 ? 2 : 1))
        }
        break
      case 8: {
        const x = end.x,
          z = end.z - 2.4
        for (let k = 0; k < 6; k++)
          b(x, 2.11 + k * 0.34, z, 4.45 - k * 0.68, 0.355, 1.16, k % 2 ? p.stone[0] : p.stone[2])
        b(x, 2.59, z + 0.68, 0.71, 0.71, 0.17, 0xffce63, 0, 0, 0.785)
        h(x, 2.59, z + 0.79, 0.49, 0.49, 0.16, 0x8ae7ff, 0, 0, 0.785)
        break
      }
    }
  for (const i of [-1, 1]) {
    b(end.x + i * 2.27, 1.54, end.z - 2.5, 1.124, 3.25, 1.124, p.stone[0], 0.16)
    b(end.x + i * 2.27, 3.213, end.z - 2.5, 1.34, 0.26, 1.34, p.stone[3])
    b(end.x + i * 2.27, 2.421, end.z - 1.866, 0.71, 1.58, 0.07, p.flag)
    b(end.x + i * 2.27, 2.421, end.z - 1.81, 0.296, 0.296, 0.081, 0xffdd4c, 0, 0, 0.78)
  }
  if (q.type === 'recover') chest(end.x, end.z - 1.26, g.trip?.returning || done)
  if (q.type === 'lights') fire(end.x, end.z - 1.34, g.trip?.returning || done)
  if (q.type === 'rescue' && !g.trip?.returning && !done) npc(end.x, end.z - 1, q.target)
  flats.finish()
  props.mesh(env).castShadow = true
  if (lights.i.length) lights.mesh(env, basic)
  return env
}

// Batched scenery anchored to the outdoor grid, with no separate floor.
function neighborhood(env, props, lights, shop, forge, npc, chest, t, city, g, animate) {
  const streets=collage(env)
  const zone = t.region,
    vale = zone === 1,
    ice = zone === 2
  const b = props.add.bind(props),
    glow = lights.add.bind(lights),
    r = random(88371 + zone * 117),
    pick = (a) => a[floor(r() * a.length)]
  const wood = ice ? 0x423c68 : 0x723e2b,
    oak = ice ? 0x69558c : 0xac6236,
    beam = 0x522c29,
    straw = 0xffd574,
    gold = 0xf6ab33,
    dark = 0x353043
  const rock = ice
      ? [0x577198, 0x879bc0, 0x6d87ad, 0x859fcb]
      : vale
        ? [0xb16b50, 0x975748, 0xcf8261, 0xd99473]
        : [0x8c8991, 0x999498, 0xb6aea2, 0x9e9a96],
    path = ice
      ? [0xb8c6de, 0xa9b4d5, 0xb2c3dc, 0x97b4ca, 0xb5bddd]
      : vale
        ? [0xd59154, 0xeab271, 0xec9c54, 0xeba55a, 0xf1c486]
        : [0xdeb683, 0xe4bc8b, 0xedc594, 0xe9bd85, 0xd6ac80]
  const slate = [0x295072, 0x386c94, 0x4282a2],
    tile = t.far ? [[0x185564,0x318488,0x63d4b0],[0x973733,0xc96f4e,0xfad599],[0x352758,0x79529e,0xf6aafa]][zone] : ice
      ? [0x433764, 0x865dbb, 0xd0d3ff]
      : vale
        ? [0x1d4752, 0x256766, 0x43927f]
        : [0xb23825, 0xce4525, 0xe9612f]
  if(t.far){
    const saved=bankBenefit(g,zone)
    if(zone===2 && g.taleEndings?.[17]){
      if(g.taleEndings[17].answer)streets(4,-4.2,10.94,3.4,3.4)
      else streets(28,-4.2,10.94,2.7,2.21)
    }
    // The gate avenue records the outcome of this district's rescue.
    for(const sign of [-1,1]){
      const x=sign*5.6
      if(zone===0){
        for(let j=-6;j<=6;j++){
          b(x,.1,13+j*.55,1.8-.033*j*j,.33,.51,j%2?wood:oak)
          for(const edge of [-1,1])b(x+edge*(.85-.017*j*j),.34,13+j*.55,.13,.43,.57,0x216361)
        }
        b(x,1.95,13,.14,3.86,.14,wood)
        for(let j=0;j<8;j++)b(x+.12+j*.084,3.58-.28*j,13,.28+j*.166,.31,.1,j%3?0xffe9bb:t.banner)
      }else if(zone===1){
        for(let j=-1;j<=1;j++) {
          const z=13+j*2.8
          for(let k=0;k<4;k++)b(x,.4+k*.78,z,1.35-k*.12,.75,1.18,k%2?0xc29374:0xe4c8ab)
          b(x,3.26,z,1.28,.42,2.92,0xaf6553)
          glow(x,2.63,z+.63,.35,.53,.19,0x8ef3ff)
        }
      }else{
        for(let j=-2;j<=2;j++){
          const length=3.35-abs(j)*.93
          b(x,.22,13+j*1.24,1.36,.48,1.27,0x453352)
          glow(x,.48+length/2,13+j*1.24,.41,length,.48,j%2?0x86ddef:0xd8aaff,.6)
          glow(x,length+.66,13+j*1.24,.37,.37,.37,0xffdeb1,.6,0,.77)
        }
      }
      if(saved)for(let j=-1;j<=1;j++){
        const z=13+j*1.9
        b(sign*3.36,1,z,.085,2,.085,wood)
        glow(sign*3.36,2,z,.44,.56,.44,0xffdb74)
        b(sign*3.36,2.35,z,.59,.12,.59,t.dye)
      }
    }
  }
  // Stone streets follow the actual junctions, including the blind lanes.
  const cobbles = new Set()
  for (const [a, b] of city.edges) {
    const n = Math.ceil(gap(a, b) * 2)
    for (let j = 0; j <= n; j++) {
      const x = Math.round((a.x - city.x + ((b.x - a.x) * j) / n) * 2)
      const z = Math.round((a.z - city.z + ((b.z - a.z) * j) / n) * 2)
      for (let u = -3; u <= 3; u++)
        for (let v = -3; v <= 3; v++) if (u * u + v * v <= 11) cobbles.add((x + u) * 1000 + z + v)
    }
  }
  for (const i of cobbles) {
    const col = Math.round(i / 1000),
      row = i - col * 1000
    if (row > 32) continue
    const x = col * 0.5,
      z = row * 0.5
    const edge =
      !cobbles.has(i + 1000) || !cobbles.has(i - 1000) || !cobbles.has(i + 1) || !cobbles.has(i - 1)
    b(x, 0.017, z, .501, 0.065, .501, edge ? rock[1] : path[0])
    if (r() < 0.14) b(x + 0.05, 0.054, z - 0.1, 0.21, 0.014, 0.064, edge ? rock[2] : 0xffdb98)
  }
  for (const [x, z] of [
    [0, 6],
    [0, -5],
  ]) {
    for (let j = 0; j < 16; j++) {
      const a = (j * PI) / 8
      b(x + 1.52 * cos(a), 0.065, z + 1.52 * sin(a), 0.22, 0.05, 0.52, j % 2 ? t.banner : straw, -a)
    }
    b(x, 0.068, z, 1.6, 0.04, 1.6, t.banner, PI / 4)
    b(x, 0.093, z, 0.91, 0.04, 0.91, straw, PI / 4)
  }
  function lamp(x, z) {
    b(x, 0.22, z, 0.53, 0.5, 0.53, pick(rock))
    b(x, 1.27, z, 0.18, 2.2, 0.18, wood)
    for (const y of [1.91, 2.55]) b(x, y, z, 0.57, 0.133, 0.59, beam)
    glow(x, 2.22, z, 0.393, 0.57, 0.39, 0xffc139)
    glow(x, 2.22, z + 0.21, 0.22, 0.38, 0.05, 0xfff2a2)
    b(x, 2.69, z, 0.33, 0.23, 0.36, dark)
    b(x, 2.9, z, 0.144, 0.24, 0.151, gold)
  }
  function flowers(x,z,count,w=1.4){
    const n=Math.max(2,Math.round(count*.32))
    for(let j=0;j<n;j++){
      const u=x+w*(r()-.5)*1.84,v=z+(r()-.5)*.68
      streets(j%4?9:10,u,v,.65+r()*.51,j%4?.68:.88,.08,j%2)
    }
  }
  function tree(x, z, size, pine = false) {
    streets(pine?2:x>0?1:20,x,z,4.15*size,4.62*size,.08,x<0)
  }
  function cottage(x, z, roof, wall) {
    streets(6,x,z,5.65,5.8+.5*sin(x),.06,x>0,ice?.86:1)

  }
  for (let j = -2; j <= 2; j++)
    cottage(j * 5.7, -11.36 - (abs(j) % 2) * 0.8, j % 2 ? tile : slate, j % 2 ? 0xffcb86 : 0xffebae)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) cottage(18.34 * s, -5.86 + j * 6.4, j % 2 ? tile : slate, 0xffcf88)
    // Short garden walls, lamplight and timber porches line the two squares.
    for (let j = 0; j < 13; j++) {
      const x = s * (2.8 + j * 0.77)
      b(x, 0.19, 8.3, 0.755, 0.45, 0.59, pick(rock))
      if (j % 4 === 0) b(x, 0.51, 8.3, 0.6, 0.42, 0.57, rock[0])
    }
    flowers(s * 8.45, 8.86, 62, 6.44)
    flowers(s * 6.8, 3.4, 13, 1.7)
    flowers(s * 4.3, -7.46, 30, 3.2)
    tree(s * 7.6, 12.8, 0.87, true)
    tree(s * 11.5, 13.6, 0.91)
    tree(s * 4.76, -9.7, 1.03, true)
    flowers(s * 10.3, -1.78, 34, 4)
    // Small houses face the green. Their roofs stay below the rear lane.

    const x = s * 4.92,
      z = 1.97
    b(x, 1.14, z - 1.65, 4.53, 2.3, 3.31, ice ? 0xb4c2f0 : vale ? 0xf19b59 : 0xffdd96)
    for (const y of [0.33, 2.14]) b(x, y, z - 1.66, 4.65, 0.22, 3.49, wood)
    for (const dx of [-2.11, -0.6, 0.6, 2.11]) b(x + dx, 1.1, z + 0.055, 0.17, 2.25, 0.24, wood)
    for (const side of [-1, 1]) {
      b(x + side * 1.38, 1.24, z + 0.1, 0.98, 1.13, 0.18, beam)
      glow(x + side * 1.38, 1.28, z + 0.21, 0.73, 0.87, 0.05, 0xffbb54)
      b(x + side * 1.38, 1.3, z + 0.26, 0.088, 1, 0.06, wood)
      b(x + side * 1.38, 1.3, z + 0.26, 0.91, 0.1, 0.06, wood)
    }
    b(x, 0.93, z + 0.13, 1.1, 1.86, 0.21, oak)
    b(x + 0.31, 1, z + 0.27, 0.13, 0.13, 0.12, gold)
    for (let j = 0; j < 6; j++) {
      b(
        x,
        2.36 + j * 0.27,
        z - 1.58,
        5.1 - 0.42 * j,
        0.32,
        4.12 - 0.63 * j,
        (s === 1 ? tile : slate)[j % 3],
      )
    }
    b(x - 0.97, 3.68, z - 1.52, 0.49, 1.41, 0.58, rock[0])
    b(x - 0.97, 4.38, z - 1.52, 0.68, 0.2, 0.7, dark)
    for (const [x, z] of [
      [2.29, 9.2],
      [6.91, 4.1],
      [2.42, -6.92],
      [12.21, -7.21],
      [15.91, 3.55],
    ])
      lamp(s * x, z)
    for (let j = 0; j < 14; j++) {
      const x = s * (6.7 + j * 0.79)
      b(x, 0.84, 16.02, 0.782, 1.8, 0.89, rock[j % 4])
      b(x, 1.79, 16.02, 0.78, 0.27, 0.97, rock[3])
      if (!(j % 2)) b(x, 2.15, 16.02, 0.62, 0.52, 0.86, rock[0])
    }
    const end = city.nodes[s > 0 ? 'eastEnd' : 'westEnd']
    const ex = end.x - city.x,
      ez = end.z - city.z + (end.z > city.z ? 2.03 : -2.45)
    for (let j = -3; j <= 3; j++) b(ex + j * 0.45, 1.44, ez, 0.43, 2.99, 0.21, j % 2 ? beam : wood)
    for (const dir of [-1, 1]) b(ex, 1.36, ez + 0.18, 3.6, 0.28, 0.19, oak, 0, 0, 0.61 * dir)
    for (const side of [-1, 1]) lamp(ex + side * 1.53, ez + 0.17)
    b(ex, 1.42, ez + 0.34, 0.51, 0.46, 0.14, gold)
    b(ex, 1.37, ez + 0.43, 0.14, 0.22, 0.11, beam)
    flowers(ex - 1, ez + 0.5, 16)
  }
  // A short canal and wooden bridge just inside the twin towers.
  b(0, 0.058, 13.33, 12.2, 0.096, 2.74, ice ? 0x467bc6 : vale ? 0xdd4e1d : 0x175968)
  for (let j = 0; j < 66; j++)
    b(
      (r() - 0.5) * 11.88,
      0.121,
      12.1 + r() * 2.35,
      0.25 + r() * 0.48,
      0.028,
      0.09,
      vale ? 0xffcc59 : ice ? 0xa3d2ff : 0x4cead8,
    )
  for (let j = 0; j < 12; j++) b(0, 0.084, 11.58 + j * 0.32, 3.65, 0.17, 0.308, j % 3 ? oak : 0xc07843)
  relief3.rails(env,0,13.33,null,true)
  for(const side of [-1,1]){
    for(const j of [0,1,2,3,4]){
      const x=side*(2.34+j*.866)
      const z=12.02+Math.sin(j*1.79+side)*.187
      streets(j===2?14:j===3?9:11,x,z,1.37,j%2?.64:.9,.11,j%2===0)
      streets(j%2?11:13,x,14.74+Math.cos(j*2.18)*.27,1.5,.69,.1,j%2===1)
    }
  }
  // The crossing records the work done for this town. Ground-level
  // decorations keep the street and sightline through the gate clear.
  if (restored(g, t.id)) {
    const glowColor = [0x82ffbf, 0xff9328, 0x99eaff][zone]
    for (const side of [-1, 1])
      for (const z of [11.55, 15.14]) {
        const x = side * 1.8
        b(x, 1.45, z, 0.17, 1.29, 0.17, wood)
        b(x, 2.06, z, 0.6, 0.14, 0.6, gold)
        if (zone === 0) {
          glow(x, 2.39, z, 0.45, 0.56, 0.45, glowColor)
          b(x, 2.74, z, 0.69, 0.16, 0.69, 0x256468)
          b(x, 2.92, z, 0.33, 0.21, 0.33, gold)
        } else if (vale) {
          for (const s of [-1, 0, 1])
            glow(
              x + s * 0.16,
              2.4,
              z,
              0.15,
              s ? 0.47 : 0.88,
              0.28,
              s ? 0xff6119 : 0xffcf46,
              0,
              0,
              -s * 0.21,
            )
        } else {
          for (let j = 0; j < 4; j++) glow(x, 2.57, z, 0.14, 1, 0.13, glowColor, 0, 0, j * 0.785)
          glow(x, 2.58, z + 0.08, 0.23, 0.23, 0.15, 0xffffff, 0, 0, 0.78)
        }
      }
  }
  if (restored(g, t.id, 1)) {
    for (const side of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = side * (2.68 + i * 1.18),
          z = 13.4 + (i % 2) * 0.39
        if (!zone) {
          b(x, 0.2, z, 0.98, 0.11, 0.89, 0x368557, 0.03, i * 0.22)
          for (let k = -1; k <= 1; k++)
            b(x + k * 0.19, 0.46, z, 0.14, 0.54, 0.16, k ? 0x8ede49 : 0xff91b2, 0, 0, -k * 0.49)
        } else {
          b(x, 0.23, z, 0.82, 0.29, 0.74, rock[1], 0, 0.6)
          glow(x, 0.62, z, 0.44, 0.45, 0.46, ice ? 0x76cafa : 0xffce54, 0.2, 0.12, 0.785)
        }
      }
  }
  const position = (kind) => t.places.find((p) => p.kind === kind)
  const region=Couriers.regionId(g,t),road=Couriers.link(g,region)
  if(road){
    const shop=city.nodes.shop
    const side=Math.sign(shop.x-city.x)
    if(road.path==='trade'){
      // Goods are unloaded on the shop side of the street.
      for(let i=0;i<3;i++){
        const x=side*(6.2+i*.86),z=-6.15
        b(x,.54,z,.8,.68,.62,oak)
        b(x,.68,z,.82,.13,.65,t.banner)
        glow(x,.97,z,.5,.19,.37,t.sky)
      }
    }
    if(road.thanks==='tools'){
      const x=side*7,z=-7.08
      for(const a of [-1,1])b(x+a*.71,1.64,z,.17,3.16,.2,wood)
      b(x,3.17,z,1.92,.27,.26,oak)
      const load=group(env,x,0,z)
      const lift=new Blocks()
      lift.add(0,0,0,1.12,.8,.8,wood)
      lift.add(0,0,0,.22,.85,.85,t.banner)
      lift.add(0,1.35,0,.052,2.16,.052,oak)
      lift.mesh(load)
      animate.push(time=>load.position.y=1.05+.38*sin(time*.81))
    }
    if(road.step==='settled'){
      const witness=npc(shop.x-side*2,shop.z+1.11,Couriers.routes[region].name)
      animate.push(time=>witness.rotation.y=side*1.69+.28*sin(time*.92))
    }
    const runner=npc(city.x,city.z,road.path==='guard'?'guard':'courier')
    // Town helpers change shifts between the market and the gate. They
    // stay on the main street and never displace an interactive shopkeeper.
    localRounds(runner,animate,city.nodes.portal,[city.nodes.gate,shop,city.nodes.cross],region,.21)
  }
  const guest=visitor(g,t)
  if(guest){
    npc(city.x-4.87,city.z+3.82,guest.name)
    if(guest.mark){
      const counter=position(guest.mark==='market'?'shop':guest.mark)
      const pos=counter?[counter.objectX-city.x-2.72,counter.objectZ-city.z+1.88]:
       guest.mark==='gate'?[5.46,18.22]:[-3.76,13.22]
      relief3.guestMark(env,...pos,guest.name,guest.mark,animate)
    }
  }
  if(t.far&&zone===0&&g.taleEndings?.[11]){
    const sorted=g.taleEndings[11].answer
    for(let j=0;j<9;j++)glow(-6.1+j*.34,.48+(sorted?0:(j%3)*.11),8.58,.21,.69,.24,sorted?0xffdd91:0x6bf2e3)
  }
  if(t.far&&zone===1&&g.taleEndings?.[14]){
    if(g.taleEndings[14].answer){
      for(const kind of ['forge','shop','brew']){
        const stop=position(kind)
        glow(stop.x-city.x-1.6,2.28,stop.objectZ-city.z+.98,.42,.65,.42,0x85ead0)
      }
    }else for(let j=0;j<14;j++)glow(sin(3.5*j)*.92,.26,7+j*.32,.16,.09,.22,0x87d5f3,0,j)
  }
  if (zone === 1 && g.settlements.kilnreach.smith) {
    const f = position('forge')
    npc(f.objectX + 2.15, f.objectZ + 1.9, 'Runa')
    if (g.keepsake?.display)
      replica(b, glow, f.objectX - city.x + 1.67, f.objectZ - city.z + 0.55, g.keepsake.form)
  }
  if (!zone && fenVisiting(g)) {
    npc(city.x - 5.62, city.z + 4.15, 'Fen')
    b(-6.01, 1.82, 4.39, 0.44, 0.17, 0.17, 0xff4c4b, 0, 0, -0.5)
  }
  if (g.tornOrder?.closed && g.tornOrder.contact === t.id) {
    const x = position('brew').objectX - city.x - 1.25
    b(x, 1.99, 3.14, 0.72, 0.86, 0.09, 0xfce0a5)
    b(x, 2.31, 3.2, 0.17, 0.17, 0.07, 0xb33231)
    for (let i = 0; i < 3; i++) b(x, 2.07 - i*0.13, 3.2, 0.45-i*0.06, 0.04, 0.04, beam)
  }
  if (!zone && g.settlements.hearthmere.choice === 'supply') {
    const f = position('shop')
    for (const [dx, dz] of [
      [-2.6, 1.37],
      [-3.42, 1.03],
      [-2.7, 2.29],
    ]) {
      b(f.objectX + dx, 0.5, f.objectZ + dz, 0.8, 0.81, 0.81, oak)
      b(f.objectX + dx, 0.63, f.objectZ + dz, 0.86, 0.21, 0.86, t.banner)
    }
  }
  if (ice && g.settlements.starwatch.choice === 'watch') {
    for (const side of [-1, 1]) npc(city.x + side * 2.05, city.z + 14, side===1?'sentry':'guard')
  }
  for (const [k, fn] of [
    ['shop', shop],
    ['forge', forge],
  ]) {
    const p = position(k)
    fn(p.objectX, p.objectZ)
  }
  {
    // The keeper and waypoint overlook the entrance.
    const b = (x, y, z, ...a) => props.add(x, y, z + 1.43, ...a)
    const glow = (x, y, z, ...a) => lights.add(x, y, z + 1.43, ...a)
    npc(city.x - 3.38, city.z + 3.94, t.keeper,'ledger','localJob')
    b(-4.13, 0.28, 2.86, 0.68, 0.6, 0.6, wood)
    b(-4.13, 0.63, 2.86, 0.69, 0.112, 0.7, oak)
    b(-4.02, 0.736, 2.86, 0.46, 0.09, 0.42, 0xffe1ab, 0.25)
    for (let j = 0; j < 3; j++)
      b(3.42, 0.14 + j * 0.21, 2.58, 1.24 - 0.18 * j, 0.26, 1.24 - 0.18 * j, rock[j], 0.785)
    const crystal = piece(env, (gem) => {
      gem(0, 0, 0, 0.84, 0.84, 0.84, 0x7844ed, 0, 0.55, 0.785)
      gem(0, 0.17, 0.31, 0.54, 0.54, 0.5, 0xc583ff, 0, 0, 0.785)
      gem(0, 0.19, 0.58, 0.24, 0.24, 0.07, 0xffedff, 0, 0, 0.785)
    }, basic)
    animate.push((t) => {
      crystal.position.set(3.42, 1.5 + 0.107 * sin(t * 2.35), 4.01)
      crystal.rotation.y = 0.28 * sin(t * 1.54)
    })
    for (const s of [-1, 1]) {
      b(3.42 + s * 0.68, 0.84, 2.62, 0.15, 1.44, 0.2, dark)
      glow(3.42 + s * 0.68, 1.59, 2.62, 0.24, 0.24, 0.22, 0xdab1ff, 0, 0, 0.785)
    }
  }
  // The apothecary's shelves and colored glass flasks.
  const ax = position('brew').objectX - city.x
  for (let s of [-1, 1]) {
    b(ax + s * 1.77, 1.39, 2.07, 0.16, 3.01, 0.16, beam)
    b(ax + s * 1.77, 3.02, 2.07, 0.24, 0.33, 0.24, gold)
  }
  b(ax, 1.28, 1.4, 3.62, 2.5, 0.29, wood)
  relief3.awning(env,ax,1.87,zone)
  npc(city.x + ax + 1.07, city.z + 2.71, t.owners[1],'brew','brew')
  b(ax, 0.48, 3.26, 3.76, 0.92, 0.69, wood)
  b(ax, 0.94, 3.26, 3.94, 0.15, 0.84, oak)
  b(ax, 0.64, 3.62, 1.16, 0.76, 0.064, 0x753393)
  b(ax, 0.65, 3.67, 0.36, 0.36, 0.044, straw, 0, 0, 0.785)
  for (let j = 0; j < 3; j++) {
    const y = [1.01, 1.12, 1.81][j],
      z = j ? 1.77 : 3.29
    if (j) b(ax, y - 0.1, z, 3.48, 0.18, 0.55, oak)
    for (let k = -4; k <= 4; k++) {
      if (!j && abs(k) < 2) continue
      const x = ax + k * 0.377,
        color = pick([0xf72958, 0x6c56da, 0x24dab8, 0x2ecaff, 0xff721e])
      b(x, y + 0.144, z, 0.26, 0.29, 0.245, color)
      b(x, y + 0.32, z, 0.14, 0.18, 0.14, straw)
      glow(x - 0.045, y + 0.18, z + 0.13, 0.056, 0.083, 0.028, 0xffeee1)
    }
  }
  // The vault sits on a two-step dais between guild banners.
  const vx = position('stash').objectX - city.x
  b(vx, 0.15, 2.65, 4.18, 0.31, 2.33, rock[0])
  b(vx, 0.348, 2.65, 3.86, 0.24, 2.12, rock[2])
  b(vx, 1.014, 2.71, 2.83, 1.19, 1.63, beam)
  for (let j = 0; j < 4; j++) b(vx, 0.66 + j * 0.26, 2.71, 2.91, 0.241, 1.68, j % 2 ? wood : oak)
  for (let j = 0; j < 3; j++)
    b(vx, 1.64 + j * 0.205, 2.71, 2.94, 0.217, 1.77 - j * 0.354, [wood, oak, 0xd58435][j])
  for (const s of [-1, 1]) {
    b(vx + s * 1.11, 1.31, 2.71, 0.216, 1.61, 1.806, gold)
    b(vx + s * 1.64, 1.83, 1.78, 0.128, 3.16, 0.14, beam)
    b(vx + s * 1.64, 3.43, 1.78, 0.187, 0.287, 0.218, gold)
    b(vx + s * 1.64, 2.69, 1.885, 0.653, 1.22, 0.09, 0x1b579a)
    b(vx + s * 1.64, 2.68, 1.95, 0.323, 0.323, 0.063, straw, 0, 0, 0.785)
  }
  b(vx, 1.58, 2.71, 3.02, 0.166, 1.897, gold)
  b(vx, 1.43, 3.68, 0.65, 0.62, 0.135, straw)
  b(vx, 1.45, 3.76, 0.15, 0.25, 0.07, dark)
  chest(city.x + vx + (ice ? -2.26 : 2.26), city.z + 3.89, false)
  {
    const b = (x, y, z, ...a) => props.add(x, y, z - 7.37, ...a)
    const glow = (x, y, z, ...a) => lights.add(x, y, z - 7.37, ...a)
    // Return gate. The animated surface is drawn in the plane of this arch.
    b(0, 0.128, -1.51, 3.92, 0.24, 1.82, rock[0])
    b(0, 0.29, -1.56, 3.63, 0.17, 1.57, rock[2])
    b(0, 0.17, -0.52, 2.83, 0.21, 0.52, rock[2])
    b(0, 1.69, -1.67, 2.47, 2.82, 0.25, 0x164476)
    for (let i = 0; i < 18; i++) {
      const a = (i * PI) / 9
      const x = 1.52 * cos(a),
        y = 1.88 + 1.61 * sin(a)
      b(x, y, -1.58, 0.55, 0.52, 0.76, rock[i % 4], 0, 0, a)
      glow(1.34 * cos(a), 1.88 + 1.45 * sin(a), -1.17, 0.087, 0.47, 0.1, 0x40eaf9, 0, 0, a)
    }
    b(0, 3.62, -1.54, 0.69, 0.69, 0.92, dark, 0, 0, 0.785)
    glow(0, 3.64, -1.045, 0.36, 0.36, 0.127, 0x70ffff, 0, 0, 0.785)
    for (let s of [-1, 1]) {
      b(1.54 * s, 0.72, -1.39, 0.66, 0.87, 0.86, rock[1])
      b(1.54 * s, 1.2, -1.39, 0.76, 0.19, 0.93, dark)
      glow(1.54 * s, 1.51, -1.37, 0.32, 0.58, 0.32, 0x2bdffc, 0, 0, 0.52)
    }
  }
  props.mesh(env).castShadow = true
  streets.finish()
  lights.mesh(env, basic)
  return env
}

// Underground floors use the exact walkable cells used for scouting and combat.
import { taleArt } from './tale-art.js'
function underworld(scene, g) {
  const d = g.deep,
    m = field(g),
    cave = d.kind === 'cave',
    env = group(scene)
  const solid = new Blocks(),
    shine = new Blocks()
  const b = solid.add.bind(solid),
    h = shine.add.bind(shine)
  const rng = random(d.seed),
    pick = (arr) => arr[Math.floor(arr.length * rng())]
  const accent = [0xff994f, 0x52ede2, 0xbc91ff, 0xffdc74][d.theme]
  const floorColors =
    [
      [0x875455, 0x70474d, 0x8b5953, 0x74494a],
      [0x416270, 0x3b666a, 0x386174, 0x4d6970],
      [0x635684, 0x665889, 0x62597b, 0x695985],
      [0x83695a, 0x876f60, 0x836854, 0x7e675b],
    ][d.theme] ||
    (cave
      ? [0x475875, 0x495b7a, 0x505e7b, 0x4d6484, 0x4a5876]
      : [0x82717c, 0x947f82, 0x8a7a83, 0x807282, 0x837686])
  const stone = cave ? [0x2b3153, 0x373e61, 0x374269, 0x4a4e77] : [0x544557, 0x695463, 0x584c60, 0x615166]
  const edge = cave ? 0x53568b : 0x99818a
  const crystal = (x, y, z, s) => {
    for (let k = -1; k <= 1; k++) {
      const ht = (k === 0 ? 1.56 : 0.82 + rng() * 0.34) * s
      const c = k
        ? [0x31b8dd, 0xff9f3c, 0x9e78ff][floor(g.area / 3)]
        : [0x75f6fe, 0xffda6f, 0xf993ff][floor(g.area / 3)]
      b(
        x + k * 0.32 * s,
        y + ht * 0.41,
        z + 0.15 * k,
        0.37 * s,
        ht,
        0.38 * s,
        0x1d739f,
        0.43,
        0.16,
        -k * 0.41,
      )
      h(
        x + k * 0.41 * s,
        y + ht * 0.6,
        z + 0.15 * k,
        0.274 * s,
        0.82 * ht,
        0.29 * s,
        c,
        0.43,
        0.16,
        -k * 0.41,
      )
      h(x + k * 0.55 * s, y + ht, z + 0.15 * k, 0.23 * s, 0.25 * s, 0.22 * s, 0xdaffff, 0.43, 0.16, 0.78)
    }
  }
  const lightSources = []
  const lamp = (x, z, y = 0) => {
    if (cave) relief(28,x,z,1.5,1.6,y)
    else {
      relief(26,x,z,1.46,2.03,y+.03)
    }
    lightSources.push({ x, z, y: y + (cave ? 0.86 : 1.87) })
  }
  const relief=collage(env)
  const o = d.rooms[0]
  for(const [i,r] of d.rooms.entries()){
    if(!r || !Number.isFinite(r.x+r.z))continue
    let z=r.z
    while(m.free(r.x,z)&&z>r.z-14)z--
    if(d.tale===17&&i===2)continue
    if(i>0 && i<6 && z>r.z-14 && !m.free(r.x-1.7,z) && !m.free(r.x+1.7,z) && salt(d.seed+i,z)>.29){
      relief3.vaultFrieze(env,r.x,z,d.theme,(i+d.seed)%2)
      if(cave)crystal(r.x,0,z,.81)
      continue
    }
    if(i===0)relief(cave?28:25,r.x,z+1.54,3.95,3.12,.13)
    else if(z>r.z-14&&i<6)relief(cave?28:[15,4,16,3,8][i%5],r.x,z+.7,3.58,3.27,.91,i%2===1)
  }
  if(!cave){
    for(const sign of [-1,1]){
       relief(32,o.x+sign*5.63,o.z-2.19,2.21,3.86,.25,sign===1)
       relief(27,o.x+sign*3.66,o.z-3.37,1.54,3.13,.56)
    }
  }
  b(m.x0 + m.w / 2, -0.78, m.z0 + m.h / 2, m.w + 2, 0.68, m.h + 2, cave ? 0x191e3a : 0x261f34)
  for (let i = 0; i < m.cost.length; i++) {
    const { x, z } = m.at(i)
    const free = m.free(x, z)
    const side = m.free(x - 1, z) || m.free(x + 1, z),
      front = m.free(x, z + 1)
    const border = side || front || m.free(x, z - 1)
    if (free) {
      const color = pick(floorColors)
      b(x,-.267,z,1.001,.53,1.001,cave?color:floorColors[1])
      if (cave && rng() < 0.37)
        b(
          x + 0.39 * rng(),
          0.013,
          z - rng() * 0.42,
          0.18 + rng() * 0.59,
          0.036,
          0.24,
          pick(floorColors),
          0.4,
        )
      if (!cave && ((z === o.z && x < o.x + 12) || Math.abs(x - d.rooms[4].x) < 2)) {
        b(x, 0.019, z, 0.998, 0.04, 1, [0x9a2840, 0x27576e, 0x642899][floor(g.area / 3)])
        const vertical = x > o.x + 18
        for (const e of [-1, 1])
          if (!vertical || x === o.x + 30 + e)
            b(
              x + (vertical ? 0.37 * e : 0),
              0.046,
              z + (vertical ? 0 : 0.37 * e),
              vertical ? 0.08 : 1,
              0.026,
              vertical ? 1 : 0.08,
              0xe4a448,
            )
      }
      if (rng() < 0.095)
        for (let j = 0; j < 3; j++)
          b(x + 0.31 * cos(2 * j), 0.056, z + 0.22 * sin(2 * j), 0.22, 0.134, 0.16, pick(stone), j)
    } else if (border) {
      // Low cutaway edges on the near side keep actors visible.
      const high = front && !m.free(x, z - 1),
        height = high ? 2.08 : side ? 1.09 : 0.49
      if (cave) {
        const size = height * (0.77 + 0.49 * rng())
        b(x, size / 2 - 0.21, z, 1.35, size + 0.48, 1.23, pick(stone), rng() * 0.35)
        b(x, size + 0.08, z, 0.88, 0.41, 0.9, edge, rng() * 0.38)
        if (rng() < 0.38) b(x + 0.28, size + 0.39, z, 0.53, 0.46, 0.53, pick(stone), 0.24)
        if (rng() < 0.079) lamp(x, z, size + 0.09)
      } else {
        const n = high ? 5 : side ? 3 : 1
        for (let j = 0; j < n; j++) b(x, j * 0.46 + 0.21, z, 0.99, 0.45, 0.99, pick(stone))
        b(x, n * 0.46, z, 1.1, 0.155, 1.1, edge)
        if ((x + 2 * z) % 5 === 0 && high) {
          b(x, 1.57, z, 0.862, 3.21, 0.85, 0x78616d)
          for (const y of [0.33, 2.74, 3.16]) b(x, y, z, 1.2, 0.21, 1.22, 0xb69b8a)
          b(x, 2, z + 0.48, 0.61, 1.26, 0.09, 0x9f2439)
          b(x, 2, z + 0.56, 0.28, 0.28, 0.09, 0xffbe48, 0, 0, 0.78)
          lamp(x, z + 0.72, -0.1)
        }
      }
    } else if (cave && rng() < 0.024) {
      crystal(x, -0.36, z, 0.61)
    }
  }
  // The channel beds and oil jars belong to the dungeon. Surface animation
  // and hit boundaries are projected from the current simulation below.
  for (const p of d.surfaces || []) {
    if (p.kind === 'furnace') {
      for (const i of [-1, 1]) b(p.origin, 0.06, p.z + i * 0.75, 7, 0.12, 0.16, 0x54313b)
      for (let j = -3; j <= 3; j += 0.75) b(p.origin + j, 0.08, p.z, 0.15, 0.15, 1.7, 0x905641)
      continue
    }
    const wet = p.kind === 'water'
    const edge = wet ? 0x358db7 : 0x512c43,
      inner = wet ? 0x276b91 : 0x372239
    for (let i = -3; i <= 3; i++) {
      const drop = Math.abs(i)
      b(
        p.x,
        0.061,
        p.z + i * 0.45,
        ((drop === 3 ? 1.64 : drop === 2 ? 2.45 : 3.02) * p.base) / 2,
        0.09,
        0.46,
        drop === 3 ? edge : inner,
      )
      if (wet && i % 2) h(p.x + sin(i) * 0.5, 0.12, p.z + i * 0.43, 0.55, 0.03, 0.075, 0x6ae9ff)
    }
    if (!wet) {
      const x = p.x - 0.9,
        z = p.z - 1.23
      b(x, 0.27, z, 0.67, 0.55, 0.63, 0x8b4133, 0.25, 0, -0.24)
      for (const dy of [0.14, 0.47]) b(x, 0.05 + dy, z, 0.71, 0.087, 0.68, 0xeeb054, 0.25, 0, -0.24)
      b(x + 0.1, 0.6, z, 0.38, 0.2, 0.44, 0xb56a38, 0.25, 0, -0.24)
      b(x + 0.1, 0.71, z, 0.25, 0.025, 0.27, 0x382042, 0.25)
    }
  }
  const motions = env.userData.scenery = []
  if(d.tale===17){
    const bell=d.rooms[2]
    if(!d.taken.den||d.answer)relief3.bell(env,bell.x,bell.z-3.36)
    else relief3.shrine(env,bell.x,bell.z-3.36,5)
  }
  if (d.tale) taleArt(d,b,h,(x,z,name)=>residentFigure(env,motions,x,z,name,0))
  for (const r of d.rooms) {
    if (r.role === 'stair') {
      // Low brass-edged treads keep both the hero and the dry bypass visible.
      for (let i = -4; i <= 4; i++) {
        const rise = 0.08 + (4 - Math.abs(i)) * 0.055
        b(r.x, rise / 2, r.z + i * 0.58, 4.1, rise, 0.56, i % 2 ? 0x63617a : 0x4c4962)
        b(r.x, rise, r.z + i * 0.58 + 0.24, 4.15, 0.035, 0.065, 0xcf9954)
      }
      for (const side of [-1, 1]) {
        b(r.x + side * 2.22, 0.55, r.z, 0.38, 1.2, 4.5, 0x45405b)
        h(r.x + side * 2.22, 1.18, r.z, 0.45, 0.08, 4.62, 0xe0ab62)
      }
    }
    if (r.role === 'sluiceVault') {
      for (let j = 0; j < 7; j++) {
        const angle = j * PI / 6
        const x = r.x + 3.85 * cos(angle), z = r.z + 3.85 * sin(angle) * Math.sign(r.z - d.rooms[0].z)
        b(x, 0.56, z, 0.6, 1.2, 0.6, 0x384866)
        h(x, 1.35, z, 0.41, 0.52, 0.41, j % 2 ? 0x61eeef : 0xffcd78, 0.5, 0, PI / 4)
      }
    }
    if (r.role === 'valve') {
      const x = r.x,
        z = r.z - 1.9,
        on = !!(r.bit & d.valves),
        color = on ? 0x77ffee : r.bit === 1 ? 0xffc661 : 0x9bcaff
      for (const side of [-1, 1]) {
        b(x + side * 1.27, 0.9, z, 0.42, 1.86, 0.54, 0x524c65)
        b(x + side * 1.27, 1.78, z, 0.68, 0.28, 0.74, 0xd59d52)
        h(x + side * 1.27, 2.06, z, 0.38, 0.38, 0.35, color, 0, 0, 0.78)
        h(x + side * 0.96, 0.06, z + 1.31, 0.12, 0.06, 2.67, color)
      }
      b(x, 1.14, z, 2.8, 0.27, 0.41, 0x946847)
      for (let i = 0; i < 16; i++) {
        const a = (i * PI) / 8
        b(x + 0.85 * cos(a), 1.14 + 0.85 * sin(a), z + 0.32, 0.22, 0.39, 0.24, 0xe9ae5b, 0, 0, a)
        if (i % 2 === 0)
          h(x + 0.4 * cos(a), 1.14 + 0.4 * sin(a), z + 0.34, 0.78, 0.092, 0.1, color, 0, 0, a)
      }
      h(x, 1.14, z + 0.5, 0.41, 0.41, 0.24, color, 0, 0, 0.78)
    }
    if (r.role === 'seam' || r.role === 'spring') {
      for (let i = -2; i <= 2; i++) {
        const size = i % 2 ? 1 : 0.7
        b(r.x + i * 0.48, size * 0.4, r.z - 1.63, 0.42, size, 0.41, 0x4b5272, 0, 0, -i * 0.16)
        h(
          r.x + i * 0.55,
          size,
          r.z - 1.63,
          0.4,
          0.43,
          0.46,
          r.role === 'seam' ? 0xffce70 : 0x66ffbb,
          0.3,
          0,
          0.72,
        )
      }
    }
    if (r.kind.startsWith('way') && !r.role) {
      for (const i of [-1, 1]) {
        const x = r.x + 1.64 * i,
          z = r.z - 2.3
        b(x, 0.68, z, 0.66, 1.47, 0.68, edge)
        h(x, 1.48, z, 0.61, 0.16, 0.65, accent)
        b(x, 1.68, z, 0.83, 0.24, 0.87, pick(stone))
      }
    }
    if (r.kind === 'entry' || r.kind === 'sanctum') {
      const count = 16
      for (let i = 0; i < count; i++) {
        const a = (i * 2 * PI) / count
        const c = r.kind === 'entry' ? 0x5aceff : cave ? 0xaceeff : 0xf5af46
        h(r.x + cos(a) * 2.2, 0.069, r.z + sin(a) * 2.2, 0.54, 0.05, 0.095, c, -a + PI / 2)
      }
    }
    if (r.kind === 'archive' || r.kind === 'reliquary') {
      const x = r.x,
        z = r.z - 1.4
      b(x, 0.4, z, 2, 0.82, 1.3, 0x894427)
      for (const i of [-1, 1]) h(x + i * 0.66, 0.49, z, 0.19, 0.98, 1.37, 0xffbc53)
      b(
        x,
        d.taken[r.kind] ? 1.3 : 0.97,
        d.taken[r.kind] ? z - 0.62 : z,
        2.12,
        0.32,
        1.46,
        0xd78833,
        0,
        d.taken[r.kind] ? 1.4 : 0,
      )
      if (!d.taken[r.kind])
        for (let j = 0; j < 14; j++)
          h(
            x + cos(j * 4) * 1.8,
            0.29 + (j % 4) * 0.33,
            z + sin(j * 4) * 1.6,
            0.12,
            0.15,
            0.12,
            0xffdf63,
            0.56,
          )
      lamp(x - 2.1, z)
    }
    if (r.kind === 'den' && d.locked) {
      const a = d.rooms[2],
        b2 = d.rooms[3],
        z = a.z + Math.sign(b2.z - a.z) * 4,
        x = a.x + Math.sign(b2.x - a.x) * 4
      for (let j = -2; j <= 2; j++)
        if (!d.gateOpen || Math.abs(j) === 2)
          b(x + j * d.axis.x, 0.97, z + j * d.axis.z, 0.25, 2, 0.25, 0x5a4d64)
      h(x, 2.06, z, d.axis.x ? 4.3 : 0.28, 0.19, d.axis.z ? 4.3 : 0.28, d.gateOpen ? 0x7ffff2 : 0xef916e)
    }
    if (r.kind === 'belfry') {
      const x = r.x,
        z = r.z - 2.4
      for (const i of [-1, 1]) {
        b(x + i * 1.75, 1.9, z, 0.35, 3.8, 0.4, 0x61494a)
        lamp(x + i * 2.4, z + 1.2)
      }
      b(x, 3.8, z, 4.1, 0.4, 0.5, 0x956a4c)
      b(x, 3.15, z, 0.42, 0.9, 0.42, 0x714638)
      for (let j = 0; j < 5; j++) {
        const w = 1.04 + j * 0.22
        b(x, 2.96 - j * 0.31, z, w, 0.34, w, j === 4 ? 0xffd782 : j === 3 ? 0x96532f : 0xd79743)
      }
      b(x, 1.43, z, 0.43, 0.45, 0.43, 0xe5ae62)
      for (let i = 0; i < 16; i++)
        h(
          r.x + 2.6 * cos((i * PI) / 8),
          0.078,
          r.z + 2.6 * sin((i * PI) / 8),
          0.64,
          0.08,
          0.14,
          0x5adfcf,
          PI / 2 - (i * PI) / 8,
        )
    }
    if (!d.tale && r.kind === 'den')
      for (let i = -1; i <= 1; i++) crystal(r.x + i * 0.91, 0, r.z - 2.51, 1.22 - i * 0.3)
    if (r.kind === 'passage') {
      b(r.x, 0.3, r.z - 2, 2, 0.6, 1.76, edge, 0.04)
      h(r.x, 0.62, r.z - 2, 1.74, 0.09, 1.52, 0x50eed0, 0.04)
      for (let i of [-1, 1]) b(r.x + 0.84 * i, 0.79, r.z - 2.54, 0.36, 1.66, 0.32, 0x95aad0, 0.26)
    }
    if (r.kind === 'vault') {
      const x = r.x + 1.77,
        z = r.z - 1.58,
        open = !!d.taken.vault
      for (const i of [-1, 1]) lamp(x + i * 1.57, z - 0.4)
      b(x, 0.46, z, 1.94, 0.92, 1.22, 0xa9431d, 0.03)
      b(x, open ? 1.36 : 1.03, z - (open ? 0.48 : 0), 1.95, 0.389, 1.25, 0xffba32, 0.03, open ? 1.45 : 0)
      for (let i of [-1, 1]) b(x + 0.71 * i, 0.52, z, 0.167, 1.04, 1.27, 0xffbd42)
      b(x, 0.74, z + 0.66, 0.37, 0.39, 0.1, 0x5d3425)
      h(x, 0.79, z + 0.737, 0.21, 0.23, 0.1, 0xffea77, 0, 0, 0.79)
      if (open) h(x, 0.96, z, 1.56, 0.14, 1, 0xffec7f)
      for (let j = 0; j < 66; j++) {
        const a = j * 0.428,
          dd = rng() * 1.35
        b(
          x + Math.sign(sin(a)) * 1.38 + sin(a) * dd,
          0.087 + rng() * 0.17,
          z + cos(a) * dd,
          0.264,
          0.13,
          0.244,
          j % 3 === 0 ? 0xffda49 : 0xca8622,
          a,
        )
      }
    } else for (const i of [-1, 1]) lamp(r.x + (r.r - 0.87) * i, r.z - 1.38)
  }
  relief.finish()
  solid.mesh(env).castShadow = true
  shine.mesh(env, basic)
  env.userData.glows = lightSources
  return env
}

// Vault champions share a gold circlet. Distinct crests, armor and glowing
// inlays identify the boss even at the pulled-back dungeon camera.
// Nearby copies share painted geometry. Release the last reference when the
// actor leaves the camera, including actors still playing a death animation.
const castParts=new Map()
function sharedPart(parent,key,draw){
  let slot=castParts.get(key), mesh
  if(!slot){
    mesh=paintedPart(parent,draw,key.startsWith('small/'))
    slot={geometry:mesh.geometry,count:0}
    castParts.set(key,slot)
  }else{
    mesh=new T.Mesh(slot.geometry,painted)
    parent.add(mesh)
  }
  slot.count++
  mesh.userData.sharedPart=key
  return mesh
}
function releasePart(mesh){
  const key=mesh.userData.sharedPart
  const slot=castParts.get(key)
  if(!--slot.count){
    slot.geometry.dispose()
    castParts.delete(key)
  }
}
function rescueName(g){
  const stage=jobFor(g)?.stages.find(row=>row[0]==='rescue')
  return stage?.[1].split(' ').at(-1)||'courier'
}
function dress(body,look,part,legs,arms){
  const frame=group(body)
  frame.scale.setScalar(look.scale)
  frame.scale.x*=look.build===2?1.099:1
  for (const d of [-1,1]){
    legs.push(part(frame,.194*d,.58,0,b=>workClothes(b,'leg',d,look)))
    arms.push(part(frame,.445*d,1.02,0,b=>workClothes(b,'arm',d,look)))
  }
  part(frame,0,0,0,b=>workClothes(b,'torso',0,look))
  const head=group(frame,0,1.674,0), lids=group(head,0,.007,0)
  head.scale.setScalar(look.build===3?1.077:.94)
  // Cache the eyes separately. Both buffers originate in a single draw.
  const faceKey=frame.children[0].userData.sharedPart+'-face'
  if(castParts.has(faceKey)){
    sharedPart(head,faceKey).position.y=-1.65
    sharedPart(lids,faceKey+'-eyes').position.y=-1.657
  }else{
    sharedPart(lids,faceKey+'-eyes',eyes=>{
      sharedPart(head,faceKey,b=>citizenHead(b,look,eyes)).position.y=-1.65
    }).position.y=-1.657
  }
  return {head,lids}
}
function localRounds(actor,moves,hub,stops,id,height=.08){
  moves.push(time=>{
    // A 300 second day, with a different assignment each 100 seconds.
    const clock=(time+id*3+300)%300
    const point=stops[Math.floor(clock/100)]
    const dx=point.x-hub.x,dz=point.z-hub.z,len=Math.hypot(dx,dz)
    const trip=clock%100, span=Math.max(2,len*.8)
    const out=trip<span,back=trip>100-span
    const fraction=Math.min(1,trip/span,(100-trip)/span)*Math.max(0,1-1.45/len)
    const gait=(out||back)?sin(time*6.3):0
    actor.position.set(hub.x+dx*fraction,height+.048*Math.abs(gait),hub.z+dz*fraction)
    actor.rotation.y=Math.atan2(dx,dz)+(back?Math.PI:out?0:.45*sin(time*.6))
    actor.userData.step(gait)
  })
}
function residentFigure(parent,moves,x,z,name,y,work){
  const body=group(parent,x,y,z),legs=[],arms=[]
  let i=0
  const add=(parent,x,y,z,fn)=>{
    const piece=sharedPart(parent,'town/'+name+'/'+i++,fn)
    piece.position.set(x,y,z)
    return piece
  }
  const {head,lids}=dress(body,citizen(name),add,legs,arms)
  if(work)relief3.tradeProp(arms[1],work)
  const phase=(Math.abs(x+z)+name.length)%5
  body.rotation.y=.28*sin(phase)
  body.userData.step=s=>{legs[0].rotation.x=-.11+.36*s;legs[1].rotation.x=.1-.36*s}
  legs[0].rotation.x=-.11
  legs[1].rotation.x=.1
  arms[0].rotation.z=-.14
  arms[1].rotation.z=.12
  moves.push(time=>{
    const t=time+phase
    head.rotation.y=.21*sin(t*.94)
    head.rotation.x=-.12+.042*sin(t*2.16)
    lids.scale.y=1-.95*Math.max(0,1-Math.abs(t%4.643-3.077)*9)
    arms[0].rotation.x=-.315+.084*sin(t*1.7)
    arms[1].rotation.x=-.19-.085*sin(t*1.7)-.81*Math.max(0,sin(.76*t))**12
    body.scale.y=1+.009*sin(t*2.16)
    if(!work)return
    const offer=(1+sin(t*.91))*.5
    if(work==='forge'){
      const age=swingAge(time)
      const lift=age>2.88?Math.sin((age-2.88)/.92*Math.PI)**.87:0
      arms[1].rotation.x=-1.02-1.49*lift
      arms[1].rotation.z=-.24
      body.rotation.x=.16-.22*lift
      head.rotation.x=.17-lift*.14
      body.rotation.y=-.16
    }else if(work==='brew'){
      arms[1].rotation.x=-.98-offer*1.08
      arms[1].rotation.z=-.46*offer
      head.rotation.y=.31*offer
      head.rotation.x=.14-.25*offer
    }else if(work==='shop'){
      body.rotation.y=.66-.98*offer
      arms[1].rotation.x=-.56-.98*offer
      arms[0].rotation.x=-.33-.86*offer
      body.rotation.x=.16*(1-offer)
    }else{
      arms[1].rotation.x=-1.15
      arms[1].rotation.z=-.39
      head.rotation.x=.29-.45*offer
      arms[0].rotation.x=-.57-.8*offer
    }
  })
  return body
}

const regalia = {
  glow: [0x48836a, 0xb4fd65, 'cap'],
  root: [0x537b3e, 0x97ffcb, 'antler'],
  fox: [0xb72e28, 0xffce63, 'ear'],
  choir: [0x8358ae, 0xffefb5, 'halo'],
  jaw: [0x5a753d, 0xffecc0, 'fang'],
  king: [0xc46228, 0xffb654, 'crown'],
  ash: [0x732f3a, 0xff6633, 'fang'],
  brass: [0xb76f25, 0xff5e2d, 'chimney'],
  coil: [0x3e7382, 0x47f4ff, 'halo'],
  chime: [0x62538c, 0xd1aeff, 'cap'],
  tide: [0x298286, 0x81ffff, 'crown'],
  ink: [0x892343, 0xf69491, 'quill'],
  glass: [0x406295, 0x69deff, 'quill'],
  echo: [0x495b96, 0x84eaff, 'ear'],
  well: [0x564782, 0xe48dff, 'cap'],
  court: [0x9c376d, 0xff7947, 'halo'],
  silence: [0x268fca, 0xcdffff, 'antler'],
  stars: [0x663fb0, 0xff9bde, 'star'],
  sentinel: [0xc88621, 0xffec61, 'quill'],
  toll: [0x92203f, 0xff6868, 'chimney'],
  unbound: [0x4c3182, 0xcc66ff, 'star'],
  bell: [0x3b8986, 0xb0e5fa, 'cap'],
}
function model(root, kind, size, bio, gear, mage = false, farBank = false, unit, look,compact=false) {
  const base = group(root),
    body = group(base)
  const hero = kind === 'hero',
    slime = kind === 'slime',
    boss = kind === 'warden'
  const crestKey=unit.bossKey || (boss ? gateCrests[+farBank][bio] : '')
  const crest = regalia[crestKey]
  const shell=masks[unit.bossKey]?.[0] || kind
  const golem=shell==='stone'||shell==='warden'
  const plate = crest?.[0] ?? [0x599345, 0xe3a231, 0x7443b1][bio],
    gem = crest?.[1] ?? [0xa9fb44, 0xff6833, 0x53fff6][bio]
  const legs = [],
    arms = [],
    cloth = [],
    pieces = []
  let plume, blade, head, lids, wings, ears
  const person = unit.merchant ? unit.name || 'porter' : kind==='ranger' ? ({hearthmere:'scout',kilnreach:'guard',starwatch:'sentry'}[unit.guild] || 'guard')
    : kind==='companion' ? unit.person || 'courier' : ['courier','porter'].includes(kind) ? kind : ''
  const pattern = (compact&&!hero&&!person&&!boss&&!unit.boss?'small/':'')+[kind,person,unit.guild,bio,crestKey,unit.marshal,unit.styleAI,!!unit.hunter,!!mage,!!unit.merchant].join('/')
  const part = (par, x, y, z, fn) => {
    const o = hero ? paintedPart(par, fn) : sharedPart(par,pattern+'/'+pieces.length,fn)
    o.position.set(x, y, z)
    pieces.push(o)
    return o
  }
  if (hero) {
    const layer = (where, side) => b => {
      baseBody(b,where,side,look,gear)
      wardrobe(b,where,side,look,gear)
    }
    const frame=group(body)
    frame.scale.y=1.18
    for (const i of [-1,1]) {
      legs.push(part(frame,i*0.199,0.58,0,layer('leg',i)))
      const joint=group(frame,i*0.447,1.015,0)
      arms.push(joint)
      part(joint,0,0,0,layer('arm',i))
      if(i === -1 && gear[0] && !gear[0].empty)
        blade=part(joint,0,-0.46,0.28,b=>wardrobe(b,'weapon',0,look,gear))
    }
    part(frame,0,0,0,layer('torso',0))
    if(!look.human)plume=part(frame,0,0,0,b=>tail(b,look))
    const shapes={vanguard:[1.22,1.03],arcanist:[.912,1.12],ranger:[.91,.935],reaver:[1,1.11]}
    const [sx,sy]=shapes[look.kind]||[1,1]
    frame.scale.set(sx,sy,1)
    head=group(body,0,1.783*sy,0)
    head.scale.set(.904,.904,look.kind==='reaver'?1.076:.904)
    // Blink around the iris without moving the brow, spectacles or markings.
    lids = group(head, 0, .007, 0)
    const helmet = gearStyle(gear[5], look.kind)
    part(lids, 0, -1.657, 0, eyeLayer => {
      part(head, 0, -1.65, 0, face => avatarHead(face, look, helmet, eyeLayer))
    })
    let parent = frame
    const cloak=gearStyle(gear[12],look.kind)
    for (let j = 0; j < 4; j++) {
      const flap = group(parent, 0, j ? -0.24 : 1.137, j ? 0 : -0.336)
      if(!j && look.kind==='arcanist')flap.scale.y=1.16
      part(flap, 0, 0, 0, b => mantle(b, j, look, cloak))
      parent = flap
      cloth.push(flap)
    }
  } else if (person) {
    const l=citizen(person)
    if (kind==='ranger' && factions[unit.guild]) l.cloth = factions[unit.guild].ink
    const citizenRig = dress(body,l,part,legs,arms)
    head=citizenRig.head
    lids=citizenRig.lids
    if (unit.merchant) {
      // A striped canvas handcart with a pair of turning spoked wheels.
      part(body, 0, 0, -1.47, (b) => {
        for (const d of [-1, 1]) {
          b(d * 0.45, 0.54, 0.7, 0.08, 0.09, 1.48, 0x6c381e)
          for (const z of [-0.42, 0.42]) b(d * 0.48, 1.13, z, 0.082, 1.03, 0.08, 0x5d3424)
        }
        b(0, 0.63, 0, 1.2, 0.24, 1.29, 0x7a4328)
        for (let i = 0; i < 4; i++) b(0, 0.8 + i * 0.09, 0, 1.2, 0.08, 1.27, i % 2 ? 0xab6330 : 0xc47b41)
        b(0, 1.21, 0, 0.69, 0.24, 0.83, 0xffb837)
        for (let j = -3; j <= 3; j++) {
          const tint = j % 2 ? 0x137e7c : 0xffebbe
          const y = 1.82 - j * j * 0.025
          b(j * 0.19, y, 0, 0.2, 0.16, 1.58, tint)
          for (const d of [-1, 1]) b(j * 0.19, y - 0.14, 0.74 * d, 0.19, 0.19, 0.1, tint)
        }
        b(0, 1.1, -0.68, 0.3, 0.32, 0.13, 0xffc429)
      })
      for (const d of [-1, 1]) {
        const wheel = part(body, d * 0.65, 0.42, -1.47, (b) => {
          for (let i = 0; i < 8; i++) {
            const a = (i * PI) / 4
            b(0, 0.38 * cos(a), 0.38 * sin(a), 0.14, 0.105, 0.315, 0x633122, a)
            b(0, 0.19 * cos(a), 0.19 * sin(a), 0.09, 0.35, 0.065, 0xb36b32, a)
          }
          b(0, 0, 0, 0.19, 0.19, 0.19, 0xffc428)
        })
        wheel.userData.axle = true
      }
    }
  } else {
    const rig=echoRig(body,part,legs,arms,shell,bio,plate,gem,unit)
    if(unit.marshal) part(body,0,0,0,b=>{
      const brass=0xffbd53
      if(unit.marshal===1){
        b.flow(0xb9392f,[[0,2.11,0,.12],[.05,2.53,-.2,.21],[.22,2.59,-.7,.17],[.42,2.29,-1.14,.008]])
        b(-.62,1.14,.26,.09,2.35,.09,0x70253b,0,.24)
        b.loft(brass,[[2.07,.18,.14,-.62,.5],[2.69,.005,.005,-.62,.67]])
        b(-.62,1.99,.45,.56,.09,.15,brass)
      }else if(unit.marshal===2){
        for(const s of [-1,1]){
          b.oval(s*.81,1.31,.41,.84,1.5,.35,0x234953)
          b.oval(s*.81,1.31,.51,.65,1.22,.22,brass)
          b.oval(s*.81,1.31,.59,.48,.98,.18,0xb94e32)
          b.flow(brass,[[s*.28,2.12,0,.15],[s*.64,2.6,-.04,.095],[s*.51,2.98,.12,.01]])
        }
      }else{
        for(let i=0;i<12;i++){
          const a=PI*i/6
          b.oval(cos(a)*1.18,1.3+sin(a)*1.18,-.34,.15,i%3?.41:.74,.14,i%3?0x9964b7:0x6bf4f2,0,0,a-PI/2)
        }
      }
    })
    head=rig.head
    wings=rig.wings
    ears=rig.ears
  }
  if (hero) {
    const rim = piece(
      base,
      (b) => {
        for (let i = 0; i < 56; i++) {
          const a = (2 * Math.PI * i) / 56
          b(0.879 * cos(a), 0.098, 0.879 * sin(a), 0.065, 0.016, 0.102, 0xfff791, -a)
          if (i % 14 < 10) b(0.987 * cos(a), 0.091, 0.987 * sin(a), 0.027, 0.012, 0.112, 0xffce48, -a)
        }
      },
      basic,
    )
    rim.receiveShadow = false
    rim.userData.playerRing=true
  }
  if(crest){
    part(body,0,golem?2.24:2.016,0,b=>finery(b,crest[2],plate,gem,crestKey))
  }
  if (unit?.hunter) {
    part(body, 0, 0, 0, (b) => {
      const y = kind === 'stone' ? 2.5 : kind === 'wisp' ? 2.12 : 2.24
      b(0, y, 0, 1.17, 0.15, 0.67, 0x642345)
      for (const d of [-1, 0, 1]) b(d * 0.44, y + 0.15, 0, 0.19, 0.47, 0.26, 0xff4262, 0, 0, -d * 0.42)
    })
  }
  const unitShadow = shadow(base, 0, 0, golem ? 2.46 : 1.97, 1.302)
  const flash = mat.clone()
  base.scale.setScalar(size)
  return {
    base,
    body,
    arms,
    legs,
    cloth,
    blade,
    plume,head, lids, wings, ears, person,
    form: hero && !gear[0].empty ? gear[0].weapon : null,
    pieces,
    unitShadow,
    flash,
    height: hero ? 2.65 : unit?.boss && unit.below ? 2.88 : slime ? 1.26 : golem ? 2.67 : 2.36,
  }
}
function pose(o, u, dt, time, seconds, flashStrength=1, screenDt=dt) {
  const { body, arms, legs, cloth, base } = o,
    hero = u.kind === 'hero',
    moving = u.moving,
    slime = u.kind === 'slime'
  const gait=hero&&!o.preview ? travelStride(u,seconds) : null
  const walk=o.walk=gait?.walk ?? ((o.walk??+!!moving)+(+!!moving-(o.walk??+!!moving))*(1-Math.exp(-dt*13)))
  if(gait){
    o.stride=gait.phase
    followRoot(base.position,u,gait,dt,screenDt)
  }else{
    o.stride ??= u.id || 0
    const dx=u.x-(o.lastX??u.x),dz=u.z-(o.lastZ??u.z)
    const ground=Math.hypot(dx,dz)
    // Enemies can circle and back away while facing the party.
    if(!o.preview && !o.person && !u.motion && moving && ground>.00001 && ground<2){
      const yaw=u.facing||0, k=1-Math.exp(-screenDt*17)
      o.forward??=1
      o.side??=0
      o.forward+=k*((sin(yaw)*dx+cos(yaw)*dz)/ground-o.forward)
      o.side+=k*((cos(yaw)*dx-sin(yaw)*dz)/ground-o.side)
    }
    o.lastX=u.x
    o.lastZ=u.z
    if(moving && ground<2 && !u.motion)o.stride+=ground*3.6
    base.position.set(u.x,0,u.z)
  }
  const sw=sin(!o.preview&&!u.motion?o.stride:time*(hero?9.45:11)+u.id),
    bob=sin(time*3.7+u.id)
  const m = u.motion,
    motion = m ? sin((PI * m.t) / m.duration) : 0
  const diving = m?.kind === 'dash' || m?.kind === 'rush'
  const forced = m?.kind === 'push' || m?.kind === 'pull'
  body.visible = m?.kind !== 'blink' || motion < 0.84
  if (u.merchant && moving) for (const w of body.children) if (w.userData.axle) w.rotation.x += dt * 3.75
  const facing=u.facing||0
  // Walking yaw follows the shortest arc in screen time, including at 3×.
  // Keep attack and mobility timing aligned with their simulation events.
  const traveling=!m && !(u.anim>0) && !u.wind
  const angle=hero?facing:facing-.39*sin(facing)
  body.rotation.y=turnBody(o,angle,traveling?screenDt:dt,diving?42:traveling?16:19,gait?.reset)
  const hit = clamp((u.flash||0) / 0.14,0,1)
  for (let part of o.pieces) part.material = hit && flashStrength ? o.flash : painted
  if (o.wings?.length) o.wings.forEach((wing,i)=>{
    wing.rotation.y=(i?1:-1)*(.47+.49*sin(time*(u.wind?19:9)+u.id))
    wing.rotation.z=(i?1:-1)*.139*bob
  })
  if(o.ears){
    const dart=u.rebounding || (u.moving && u.cd<.33)
    o.ears.rotation.x+=((dart?-.97:-.08+.077*bob)-o.ears.rotation.x)*(1-Math.exp(-dt*19))
  }
  if(o.head&&!o.lids){
    o.head.rotation.x=-.119+.057*bob+.17*(o.charge||0)
    o.head.rotation.y=.074*sw
  }
  if (o.lids) {
    const beat = (time + Math.abs(u.id) * .724) % 4.21
    o.lids.scale.y = 1 - .957 * Math.max(0, 1 - Math.abs(beat - 3.3) * 11)
    o.head.rotation.x = -.082 + .023 * bob + .029 * sw * walk
    o.head.rotation.y = -.039 * sw * walk + (1-walk)*.034*sin(time*1.43+u.id)
  }
  if (hit && flashStrength) o.flash.emissive.setRGB(hit*.56*flashStrength,hit*.22*flashStrength,hit*.116*flashStrength)
  const k = u.anim > 0 ? sin(Math.PI * (1 - u.anim / 0.37)) : 0
  const charge = o.charge = (o.charge||0) + ((u.wind?1:0)-(o.charge||0))*(1-Math.exp(-dt*(u.wind?14:23)))
  // The body is highest as the feet pass, then sinks into each contact.
  const rise=gait && !m ? (.036-.076*sw*sw)*(flashStrength ? 1 : .4) : sw*sw*(hero?.067:.105)
  body.position.y = (1-walk)*bob*.026 + walk*rise+.035
  body.rotation.z = -hit * 0.14
  body.rotation.x = 0.022 + hit * -0.114 + k * 0.15 + (diving ? 0.53 : forced ? -0.4 : 0) * motion
  if (forced || diving) body.position.y += motion * (forced ? 0.38 : 0.12)
  if (u.kind === 'wisp') {
    body.position.y += 0.25 + sin(time * 4) * 0.18
    body.rotation.z += sin(time * 2) * 0.16
  } else if (slime) {
    let stretch = moving ? sin(time * 9) : bob * 0.34
    body.position.y += moving ? Math.max(0, stretch) * 0.199 : 0
    body.scale.set(1 - stretch * 0.054, 0.99 + stretch * 0.105 - k * 0.21, 1 + k * 0.18)
    body.rotation.x += k * 0.3
  } else {
    for (let i = 0; i < 2; i++) {
      const cycle = (i === 0 ? 1 : -1) * sw
      if(gait){
        const passing=Math.max(0,(i?1:-1)*cos(gait.phase))
        legs[i].position.y=.58+(m||!flashStrength?0:walk*(.094*passing*passing-.033*sw*sw))
      }
      if(!hero && !o.person)legs[i].rotation.z=walk*cycle*.44*(o.side||0)
      legs[i].rotation.x = walk*cycle*.57*(gait?.forward??o.forward??1)+(1-walk)*(i===0?-.15:.107)
      arms[i].rotation.x =
        walk*cycle*-.35*(gait?.forward??o.forward??1) -
        (i === 0 ? 1.08 : 0.27) +
        k * (i === 0 ? 0.98 : -0.52) -
        charge * 1.38
      arms[i].rotation.z = (i === 0 ? -1 : 1) * (0.16 + k * 0.17)
      arms[i].rotation.y = i === 0 ? -0.49 + k * 1.5 : 0
    }
    if(o.person && u.kind!=='ranger'){
      arms[0].rotation.x=-.21-.26*sw*walk
      arms[0].rotation.y=0
    }
    if (diving || forced) {
      for (let i = 0; i < 2; i++) {
        arms[i].rotation.x += motion * (diving ? 0.87 : -0.74)
        legs[i].rotation.x += motion * (i === 0 ? 0.85 : -0.68)
      }
    }
    if (o.blade) {
      o.blade.rotation.z = 0
      o.blade.position.z = 0.28
      o.blade.rotation.x = 0.22 - 0.72 * charge - 0.22 * k
      o.blade.rotation.y = hero ? 0.13 : 0
      if (u.archetype === 'ranger') {
        arms[0].rotation.x = -1.42 + 0.15 * k
        arms[0].rotation.y = 0.37
        arms[1].rotation.x = -0.48 - 0.94 * k
        arms[1].rotation.y = -0.64 * k
        o.blade.rotation.x = 1.36 - 0.15 * k
        o.blade.rotation.z = 0.43 - 0.37 * k
        o.blade.position.y = -0.465
        o.blade.position.z = 0.117
        body.rotation.y += 0.26 * k
      }
      if (u.archetype === 'reaver') {
        o.blade.rotation.z = 0.5 - 1.84 * k
        arms[0].rotation.y = -0.81 + 2.51 * k
        body.rotation.y += k * 0.48
      }
      if (o.form === 'orb') {
        o.blade.rotation.z = time * 1.7
        o.blade.position.y = -0.34 + 0.1 * sin(time * 4)
        o.blade.position.z = 0.35 + 0.46 * k
      }
      if (o.form === 'gale') {
        arms[0].rotation.y = -0.28 + k * 0.27
        arms[0].rotation.x -= k * 0.87
        o.blade.position.z = 0.28 + 0.47 * k
      }
      if (o.form === 'maul') {
        arms[0].rotation.x -= 0.51 * (1 - k)
        arms[0].rotation.y = -0.37 + k * 0.65
        o.blade.rotation.x += 0.45 * k
      }
      if (o.form === 'wand') {
        arms[0].rotation.y = -0.38 + k * 0.52
        o.blade.rotation.x -= 0.53 * k
      }
    }
    if (hero) {
      const sweep = .48 + walk*.33
      const ripple = .046 + walk*.067
      cloth.forEach((c, i) => {
        const flutter = gait && !flashStrength ? 0 : sin(time * 5.4 - i * 1.18)
        c.rotation.x = (i ? -.064 : sweep + motion * .29) + ripple * flutter
        c.rotation.z = .025 * flutter
      })
    }
  }
  if(hero){
    const stride=u.archetype==='ranger'?1.28:u.archetype==='vanguard'?.67:.96
    const yaw = o.bank
    body.rotation.z-=yaw*walk*(flashStrength ? .18 : 0)
    body.rotation.x+=walk*.041*stride
    o.head.rotation.y+=yaw*.6
    // The arms stay attached to the same sockets throughout the recovery.
    const release = k>0?k*Math.cos(Math.PI*u.anim/.37):0
    if(u.archetype==='ranger'){
      body.position.y-=.046*walk+.059*k
      arms[1].rotation.y+=release*.74
      arms[0].rotation.z-=release*.19
      o.head.rotation.y-=k*.19
    }else if(u.archetype==='vanguard'){
      body.position.y-=.079*k
      arms[1].rotation.x-=.29+.69*k
      body.rotation.y+=.27*release
      body.rotation.z-=.094*k
    }else if(u.archetype==='arcanist'){
      arms[1].rotation.z+=.4*k
      arms[0].rotation.x-=.53*k
      body.rotation.x-=.24*k-.23*release
    }else if(u.archetype==='reaver'){
      body.rotation.y+=release*.66
      arms[0].rotation.z-=.27*k
      body.rotation.x+=.076*walk
      o.head.rotation.y-=.34*release
    }
    if(gait && flashStrength && !m){
      body.rotation.x+=gait.lean*.17-gait.land*.13
      body.position.y-=gait.land*.14
      body.rotation.z-=gait.lateral*walk*.075
      o.head.rotation.x-=gait.lean*.11
      for(const c of cloth)c.rotation.x+=.28*gait.lean+.2*gait.land
    }
    if(o.plume) o.plume.rotation.y=.13*sin(time*2.26+u.id)+.18*walk*sw-yaw*.51
    if(u.archetype==='arcanist')body.position.y+=.034*sin(time*2.25+u.id)
    if(!u.anim&&!m)for(let j=0;j<legs.length;j++)legs[j].rotation.z=(j?1:-1)*walk*.058*sw*stride
  }
  if(!o.person || u.kind==='ranger')strikePose(o, u, seconds, hit,flashStrength===0)
}

const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
// One shared, upright doorway. World-space geometry lets heroes, walls and
// treasure occlude the light. The art animates even while a choice is open.
function makeReturnPortal(scene) {
  const gate = new T.Group()
  scene.add(gate)
  const frame = new T.Group()
  gate.add(frame)
  frame.position.y = 1.43
  frame.scale.set(1.05, 1.46, 1)
  frame.rotation.x = -0.21
  function part(parent, geo, color) {
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color }))
    parent.add(m)
    return m
  }
  const time = { value: 0 }
  const glow = new T.Mesh(
    new T.PlaneGeometry(3.35, 3.35),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time },
      vertexShader: `varying vec2 p;
    void main(){
      p=position.xy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
    }`,
      fragmentShader: `varying vec2 p;
    uniform float time;
    void main(){
      float r=length(p);
      float a=atan(p.y,p.x+0.00001);
      float flow=a*3.0-11.0*r+time*2.4+sin(a*5.0+time)*0.68;
      float wave=pow(0.5+0.5*cos(flow),3.0);
      float rim=exp(-8.0*abs(r-0.89));
      vec3 shade=mix(vec3(0.035,0.042,0.205),vec3(0.08,0.43,0.93),r*r+wave*0.23);
      vec3 col=mix(shade,vec3(0.15,1.0,0.94),min(1.0,rim*1.6+wave*r*0.3));
      col+=vec3(0.77,0.5,0.19)*smoothstep(0.6,1.0,rim);
      if(r>1.0)col=vec3(0.16,0.92,0.96);
      gl_FragColor=vec4(col,1.0-smoothstep(0.89,1.48,r));
    }`,
    }),
  )
  frame.add(glow)
  part(frame, new T.TorusGeometry(1.02, 0.067, 6, 24), 0x16446c)
  part(frame, new T.TorusGeometry(0.938, 0.025, 5, 32), 0xe2fff7)
  const trim = new T.Group()
  frame.add(trim)
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6
    const shard = part(trim, new T.OctahedronGeometry(i % 3 ? 0.068 : 0.136), i % 3 ? 0x88fff9 : 0xffd16b)
    shard.position.set(1.053 * cos(a), 1.053 * sin(a), 0.09)
    shard.rotation.z = a
    shard.scale.x = 1.55
  }
  const halo = part(gate, new T.RingGeometry(1.28, 1.333, 36), 0x6afff7)
  halo.rotation.x = -PI / 2
  halo.position.y = 0.095
  return (portal, t) => {
    gate.visible = !!portal
    if (!portal) return
    time.value = t
    trim.rotation.z = t * 0.23
    gate.position.set(portal.x, 0, portal.z)
    halo.scale.setScalar(1 + 0.063 * sin(t * 3))
  }
}

export function makeWorld() {
  const canvas = document.querySelector('#land'),
    overlay = document.querySelector('#float')
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene()
  const crowds=crowd(scene)
  const accentInk=flourishes(scene)
  const drawEffects = makeEffects(scene)
  const drawReturnPortal = makeReturnPortal(scene)
  const steady = window.matchMedia('(prefers-reduced-motion: reduce)')
  let projection = 1
  const fallen = new Map()
  scene.background = new T.Color(0x617b52)
  const light = new T.DirectionalLight(0xffe8c2, 2.24)
  light.position.set(-10, 20, -8)
  Object.assign(light.shadow.camera, { left: -18, right: 18, top: 15, bottom: -15, near: 0.1, far: 56 })
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.mapSize.set(2048, 2048)
  light.shadow.bias = -0.00025
  light.shadow.normalBias = 0.023
  light.castShadow = true
  const hemi = new T.HemisphereLight(0xe0edff, 0xffd0be, 1.79)
  const fill = new T.DirectionalLight(0xfff4d0, 0.58)
  fill.position.set(2, 6, 12)
  scene.add(hemi, light, light.target, fill)
  const cam = new T.OrthographicCamera(-14, 14, 7, -7, 0.1, 100)
  const ctx = overlay.getContext('2d'),
    actors = new Map()
  let width = 0,
    height = 0,
    f = 0,
    scale = 0,
    bio = -1,
    landmarks,
    markKey = '',
    trackZ = 0,
    shadowX = Infinity,
    shadowZ = Infinity,
    theta = 0.72,
    clock = 0,
    track = 0,
    shift = 0,
    at = -1
  const tiles = new Map(), view = {}
  const escort = { id: 808, kind: 'companion', size: 1, flash: 0, anim: 0, moving: true, facing: 0 }
  const walkers = ['courier', 'porter'].map((kind, i) => ({
    id: 811 + i,
    kind,
    size: 0.88,
    flash: 0,
    anim: 0,
  }))
  let inTown = false
  // HUD changes precede this pass. Read layout only after an actual resize.
  let mode, resizePending=true
  const sizeObserver=new ResizeObserver(()=>{resizePending=true;window.dirtyInk=true})
  sizeObserver.observe(canvas)
  function resize(setting) {
    mode=setting
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    const dpr = Math.min(1.65, devicePixelRatio || 1)
    const limited=setting===1||(!setting&&width<740)
    renderer.setPixelRatio(Math.min(limited?1:dpr,Math.sqrt((limited?780000:setting===2?3400000:2300000)/(width*height))))
    renderer.shadowMap.enabled=!limited
    renderer.shadowMap.needsUpdate=true
    renderer.setSize(width, height, false)
    overlay.width = Math.round(dpr * width)
    overlay.height = Math.round(dpr * height)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    f = Math.min((15.6 * width) / height, clamp((width / height) * 12.25, 20.6, 31))
    scale = width / f
    theta = clamp(0.69 + (0.44 - height / width) * 0.97, 0.52, 0.79)
    if (width / height < 1.46) theta = 0.67

    cam.position.set(0, 30 * sin(theta), 30 * cos(theta))
    cam.lookAt(0, 0, 0)
    cam.left = -f / 2
    cam.right = f / 2
    cam.top = height / (2 * scale)
    cam.bottom = -cam.top
    cam.updateProjectionMatrix()
  }
  const locationButton=document.querySelector('#world .zone')
  const lootImages = {}
  const droppedArt=new WeakMap()
  function dropArt(it) {
    if (it.slot!==0) return lootImages[gearIcon(it)]
    if (!droppedArt.has(it)) {
      const uri=weaponBadge(it)
      if(!uri)return lootImages[gearIcon(it)]
      const img=new Image()
      img.src=uri
      droppedArt.set(it,img)
    }
    const img=droppedArt.get(it)
    return img.naturalWidth ? img : lootImages[gearIcon(it)]
  }
  for (const key of new Set([
    'coin',
    'bolt',
    'wand',
    'orb',
    'maul',
    'foil',
    ...Object.values(marks).map((m) => m.shape),
    ...symbols,
  ])) {
    const img = new Image()
    img.src = art[key]
    lootImages[key] = img
  }
  const xy = (x, z, h = 0) => [
    width / 2 + (x - track) * scale,
    height / 2 + ((z - trackZ) * sin(theta) - h * cos(theta) + shift) * scale,
  ]
  // Invert the same orthographic projection used by the actor bars. All
  // these coordinates are in CSS pixels, independent of render resolution.
  function pickOrder(g, event) {
    const rect = canvas.getBoundingClientRect()
    const sx = event.clientX - rect.left,
      sy = event.clientY - rect.top
    const [ox, oy] = xy(0, 0)
    const touch=event.pointerType==='touch'
    let best = null,
      score = Infinity
    for (const unit of [...g.enemies, ...g.wild]) {
      const model = actors.get(unit)
      if (!model || !hereNow(g, unit) || gap(unit, g.hero) > 12) continue
      const [x, feet] = xy(unit.x, unit.z)
      const head = xy(unit.x, unit.z, (model.height + 0.25) * unit.size)[1] - scale * 0.23
      const half = Math.max(scale * 0.7 * unit.size, touch ? 22 : 16)
      if (sy < head - 5 || sy > feet + half * 0.42 || abs(sx - x) > half) continue
      const rank = Math.hypot((sx - x) / half, (sy - (head + feet) / 2) / Math.max(12, feet - head))
      if (rank < score) {
        best = unit
        score = rank
      }
    }
    let person=null
    if (!best && !g.deep && !g.trip && !g.outing && !g.contract && !g.castle) {
      for (const {model,destination} of landmarks?.userData.people || []) {
        if (!model.visible || (typeof destination==='string')!==!!g.town) continue
        if (g.town && (g.town.depart!=null || !local(g).seen[destination])) continue
        const {x,z,y}=model.position
        const [cx,feet]=xy(x,z,y)
        const head=xy(x,z,y+2.15)[1]
        const half=Math.max(touch?22:13,scale*.61)
        if (Math.abs(sx-cx)>half || sy<head-4 || sy>feet+5) continue
        const rank=Math.hypot((sx-cx)/half,(sy-(head+feet)/2)/Math.max(12,feet-head))
        if(rank<score){person=destination;score=rank}
      }
    }
    const gate = !g.town && g.deep?.portal
    const [px, py] = gate ? xy(gate.x, gate.z, 1.43) : [0, 0]
    const portal = !!gate && Math.hypot((sx - px) / (scale * 1.2), (sy - py) / (scale * 1.51)) <= 1
    return { unit: best, person, portal, point: { x: (sx - ox) / scale, z: (sy - oy) / (scale * sin(theta)) } }
  }
  const steps=footfalls()
  function ellipse(x, y, r, stroke, fill, thick = 2, a = 0, b = 2 * PI) {
    ctx.beginPath()
    ctx.ellipse(x, y, r, r * sin(theta), 0, a, b)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = thick
      ctx.stroke()
    }
  }
  function label(msg, x, y, size, col, outline = '#2a1423') {
    ctx.lineJoin = 'round'
    ctx.font = size + 'px Jersey, sans-serif'
    ctx.textAlign = 'center'
    ctx.lineWidth = Math.max(size * 0.139, 2)
    ctx.strokeStyle = outline
    ctx.strokeText(msg, x, y)
    ctx.fillStyle = col
    ctx.fillText(msg, x, y)
  }
  function render(g, delta = 0, mobilityAim = null, paused=false) {
    inTown = !!g.town
    if (inTown) g = streetView(g)
    const inside=inKeep(g), entrance=onRoad(g)&&!inside&&!!memory(g).ascent?.last
    const selected=g.detail||0
    const cssWidth=resizePending?canvas.clientWidth:width
    budget.sample(performance.now(),delta>0,selected,cssWidth)
    const requested=selected||(budget.compact||cssWidth<740?1:0)
    if(resizePending || mode!==requested){
      if(mode!==requested || cssWidth!==width || height!==canvas.clientHeight)resize(requested)
      resizePending=false
    }
    const low=mode===1
    if (!width || !height) return
    const speed=g.speed||1, screenDt=delta/speed
    const noFlash=g.steady??steady.matches
    const newView=view.campaign!==g.atlas || view.floor!==g.deep || view.castle!==inside
    if(newView)projection=1
    projection = actionScale(g, screenDt, projection, noFlash)
    // A closer follow camera uses the same scale for picking and telegraphs.
    const distance = g.closeView ? clamp(Math.min(f/8.5, (f*height/width)/6.8),1.22,1.76) : 1
    // Leave headroom for the vaulted walls without changing close-view controls.
    const framed=inside&&!g.closeView&&width>height
    const zoom = framed ? Math.min(projection,f/26,(f*height/width)/17.9) : projection * distance
    const changeDistance = cam.userData.distance !== distance
    cam.userData.distance = distance
    if (cam.zoom !== zoom) {
      cam.zoom = zoom
      cam.updateProjectionMatrix()
    }
    scale = (width / f) * zoom
    const region = inTown ? home(g).region : floor(g.area / 3)
    const h = g.hero,
      small = clamp((19 - f) / 10, 0, 1)
    const gait=travelStride(h,strideTime(g))
    const center=g.phase==='fight' && !inTown && combatCenter(g)
    const movingTo=!g.trip && (inTown || g.phase==='walk')
    const lead=Math.max(3.47,Math.hypot(gait.vx,gait.vz))
    const target =
      h.x +
      (movingTo
        ? (noFlash ? .55 : 1.45) * gait.vx/lead
        : g.phase === 'stop'
          ? 0.71
          : center
            ? clamp(center.x * 0.42, -1.86, 1.86)
            : 0.26) *
        (1 - 0.65 * small)
    const streetLook =
      !g.deep && townAt(g.area) && abs(h.x - surface(g).city.x) < 21
        ? clamp((base(g.area) - h.z - 26) / 9, 0, 1)
        : 0
    const targetZ =
      h.z -
      streetLook * 2.48 +
      (movingTo
        ? (noFlash ? .4 : 1.05) * gait.vz/lead
        : g.phase === 'stop'
          ? -1.12
          : g.trip
            ? g.trip.returning
              ? 1.45
              : -1.51
            : g.phase === 'offer'
              ? g.site==='rival' && height>410 ? (width>610?2.7:width<=350?3.65:1.65) : 0.83
              : g.phase === 'door'
                ? -1.58
                : center
                  ? clamp(center.z * 0.45, -1.8, 1.8)
                  : 0)
    // In narrow portrait views the minimap and travel buttons occupy nearly
    // half the screen. Offset the camera itself so picking and fog still agree.
    const rail = clamp((height/width-1)*3,0,1)*clamp((690-width)/225,0,1)
    const openingFight=g.firstLight?.entry
    const inset = openingFight ? 0 : rail*Math.min(width*.17,68)/scale
    const snap = g.site==='rival' || newView || changeDistance || abs(track - h.x - inset) > 9 || abs(trackZ - h.z) > 8
    view.castle=inside
    view.floor=g.deep
    view.campaign=g.atlas
    const focus=framed&&g.phase==='fight'?halls[gateIndex(g)]:null
    const look=openingFight && center ? center.x*.5*distance : focus?clamp((focus.x-h.x)*.76,-3.75,5.5):target-h.x
    const lookZ=framed?clamp((240-h.z)*.58,-2.1,2.1)-1.33:targetZ-h.z
    const focusEnemy=center && (g.enemies.find(e=>e.id===g.targetId)||g.enemies.find(e=>e.boss)||g.enemies[0])
    const sideOffer=g.site==='rival'&&height<=410&&width>610
    const aim=sideOffer?Math.min(width*.19/scale,7):focusEnemy&&!framed?clamp((focusEnemy.x-h.x)*.46,-3.8,3.8):look/distance
    const headroom=Math.max(.6, (height*.5-Math.min(height*.32,180))/scale-2)
    const bias=focusEnemy&&!framed ? clamp(Math.min((focusEnemy.z-h.z)*.46-.75,focusEnemy.z-h.z+headroom),-5,3) : lookZ/distance
    followView(view,h.x+inset,h.z,aim,bias,screenDt,speed,snap)
    track=view.x
    trackZ=view.z
    const atlas = surface(g)
    const siteKey = [
      entrance,inside?gateIndex(g):'outside',
      g.contract?.id,
      g.contract?.stage,
      g.contract?.checked,
      g.settlements.hearthmere.choice,
      g.settlements.kilnreach.choice,
      g.settlements.kilnreach.smith,
      fenVisiting(g),
      g.shore?.tally,
      g.shore?.lit,
      g.keepsake?.display && g.keepsake.form,
      g.tornOrder?.closed && g.tornOrder.contact,
      g.settlements.starwatch.choice,
      g.settlements[townAt(g.area)?.id]?.raid,
      visitor(g,atlas.city?.town)?.name,visitor(g,atlas.city?.town)?.mark,
      g.taleEndings?.[11]?.answer,g.taleEndings?.[14]?.answer,
      g.taleEndings?.[17]?.answer,
      g.deep?.via,
      memory(g).outpost?.stage,g.parley==='report',
      ...Object.values(g.roads||{}).map(r=>r.id+r.path+r.step+r.thanks),
      g.deep?.seed,
      g.deep?.gateOpen,
      g.deep?.tale && [g.deep.answer, g.deep.taken.den, g.deep.slain].join(':'),
      g.deep?.valves,
      !!memory(g).stones?.[0],
      !!memory(g).stones?.[1],
      g.deep?.inscription?.open,
      g.deep?.taken.reliquary,
      g.deep?.taken.archive,
      g.stops.length,
      !!memory(g).spur0,
      !!memory(g).spur1,
      g.outing?.index,
      g.outing?.step,
      found(g, townAt(g.area)),
      g.cycle && g.settlements[townAt(g.area)?.id]?.jobs.join(','),
      bankBenefit(g,region),
      atlas.key,
      g.deep?.kind,
      g.deep?.taken.vault,
      Object.keys(memory(g).seen).filter(cache).length,
      g.area,
      g.stops.filter((v) => v.visited).length,
      !!g.trip,
      !!g.trip?.returning,
      g.trip?.lit,
      g.quests[g.area],
      g.site==='rival'?rivalName(g):'',
    ].join('/')
    let dirty = false
    if (newView || markKey !== siteKey) {
      markKey = siteKey
      if (landmarks) dispose(landmarks)
      landmarks = inside ? castle(scene,g,{group,piece,residentFigure}) : g.deep ? underworld(scene, g) : village(scene, g)
      if(entrance) castleGate(landmarks,keepDoor,group)
      dirty = true
    }
    const halfW=width/(2*scale),halfH=height/(2*scale*sin(theta))
    const built=streamGround(tiles, inside||g.deep ? null : atlas.key,
      track,trackZ,halfW,halfH,(x,z)=>tile(scene,x,z,atlas,g),dispose)
    if (at !== g.area || dirty) {
      at = g.area
      bio = region
      const cave = g.deep?.kind === 'cave'
      light.color.set(g.deep ? (cave ? 0xb4dcff : 0xffcf93) : (g.cycle ? marchPalette : pal)[bio].sky)
      light.intensity = g.deep ? 1.84 : 2.24
      hemi.color.set(g.deep ? (cave ? 0x91acff : 0xd2b3e3) : 0xe0edff)
      hemi.intensity = g.deep ? 1.24 : 1.79
      if(inside){light.color.set(0xffd799);light.intensity=1.55}
      scene.background.set(inside ? 0x100e21 : g.deep ? (cave ? 0x141932 : 0x1c1529) : 0x617b52)
    }
    if (dirty || built>1 || Math.hypot(track - shadowX, trackZ - shadowZ) > 3) {
      shadowX = Math.round(track)
      shadowZ = Math.round(trackZ)
      light.position.set(shadowX - 10, 20, shadowZ - 8)
      light.target.position.set(shadowX, 0, shadowZ)
      renderer.shadowMap.needsUpdate = true
    }
    clock += delta
    // A restored encounter can also appear in the nearby population list.
    // Render its active copy once so it only has one health bar.
    const present = g.enemies.length ? new Map(g.enemies.map(e=>[e.id,e])) : null
    const current = [
      h,
      ...g.enemies,
      ...(openingFight?.next?[openingFight.next]:[]),
      ...(openingFight?[]:horizon(g).filter(e=>abs(e.x-track)<halfW+3 && abs(e.z-trackZ)<halfH+6)),
      ...(openingFight?[]:g.wild).filter(
        (e) =>
          hereNow(g,e) &&
            !(present?.has(e.id) && present.get(e.id).x===e.x && present.get(e.id).z===e.z) &&
          abs(e.x - track) < width / (2 * scale) + 2 &&
          abs(e.z - trackZ) < height/(2*scale*sin(theta))+6,
      ),
    ]
    if(!inside)current.push(...seenTravelers(g))
    const ranger = !inside && activeRanger(g)
    if (ranger) current.push(ranger)
    if (g.town) residents(atlas.city, g.town).forEach((p, i) => current.push(Object.assign(walkers[i], p)))
    if (!g.town && (g.outing?.escort || escorting(g))) {
      escort.person = g.outing?.escort ? rescueName(g) : g.contract?.id===commission?'Lio':'courier'
      Object.assign(escort, { x: h.x + 1.26, z: h.z + 0.85, facing: h.facing, moving: h.moving })
      current.push(escort)
    }
    if (g.trip?.returning && story(g, at).type === 'rescue') {
      escort.person = story(g,at).target
      Object.assign(escort, branch(at, Math.min(depth, g.trip.depth + 1.68)), {
        facing: h.facing,
        moving: h.moving,
      })
      escort.x += 1.32
      current.push(escort)
    }
    // Rebuild only the hero whose appearance changed. Transfer their stride,
    // heading and pose state across an equipment or detail change.
    const rebuild=new Map()
    for(const owner of [g]){
      const u=owner.hero, key=avatarKey(owner), rig=actors.get(u)
      if(!rig || rig.appearance!==key){
        if(rig){
          dispose(rig.base)
          rig.flash.dispose()
          actors.delete(u)
        }
        rebuild.set(u,{key,rig})
      }
    }
    for (const [u, o] of actors)
      if ((u.kind!=='hero' && o.compact!==low) || !current.includes(u) || (u===escort && o.person!==escort.person)) {
        const end =
          u.kind !== 'hero' && g.fx.find((f) => f.type === 'death' && f.id === u.id && f.kind === u.kind)
        if (end) fallen.set(end, o)
        else {
          dispose(o.base)
          o.flash.dispose()
        }
        actors.delete(u)
      }
    for (const [f, o] of fallen) {
      if (g.fx.includes(f) && !inTown) fall(o, f)
      else {
        dispose(o.base)
        o.flash.dispose()
        fallen.delete(f)
      }
    }
    const cue = !inTown && targetCue(g)
    let lightBudget=2
    for (const u of current) {
      if (!actors.has(u)) {
        // A lead swap moves the characters, including their personal colors.
        const owner = g
        const a = model(scene, u.kind, u.size, bio, owner.gear, u.mage, !!g.cycle, u, u.kind === 'hero' ? lookOf(owner) : null,low)
        a.compact=low
        const change=rebuild.get(u)
        if(change){
          a.appearance=change.key
          if(change.rig){
            a.base.position.copy(change.rig.base.position)
            for(const k of ['heading','bank','atRest','guarded','gaze','wind','tired','brace','drag','stop','prevWalk'])
              a[k]=change.rig[k]
          }else a.base.position.set(u.x,0,u.z)
        }
        if(u.kind!=='hero' && u.hp && !u.boss && !u.wind && !(g.steady ?? steady.matches)){
          a.enter=clock
          a.scale=a.base.scale.x
        }
        actors.set(u, a)
      }
      const obj = actors.get(u)
      const priority=u.kind==='hero'||u.boss||u.id===g.targetId
      const intensity=noFlash ? 0 : priority ? 1 : u.flash>0 && lightBudget-- > 0 ? .54 : 0
      pose(obj, u, delta, clock, strideTime(g),intensity,screenDt)
      gesture(obj,u,g,delta,clock,noFlash,u===g.hero?cue?.foe:null)
      brace(obj,u,g,noFlash)
      if(obj.enter!=null){
        const rise=clamp((clock-obj.enter)/.26,0,1)
        obj.base.position.y=-.42*(1-rise)**2
        obj.base.scale.setScalar(obj.scale*(1-.17*(1-rise)**2))
        if(rise===1)delete obj.enter
      }
      if (u.kind === 'hero' && obj.blade) {
        obj.blade.visible =
          !g.gear[0].empty
        if (!obj.blade.visible) obj.arms[0].rotation.x = -0.14
      }
    }
    const sceneryTime = noFlash ? 0 : clock
    const weatherTime = noFlash ? 0 : g.seconds
    const windPower = noFlash ? 0 : localWeather(g)
    for (const v of tiles.values()) v.ripples.position.z = 0.14 * sin(sceneryTime * 1.67)
    for(const v of tiles.values())for(const move of v.sway)move(weatherTime,windPower)
    for (const move of landmarks.userData.scenery) move(sceneryTime ? g.seconds : 0)
    if (landmarks.userData.arch) {
      const gate = atlas.city.nodes.gate
      const cover = clamp((gate.z - h.z - 2.65) * 1.26, 0, 1) * clamp(h.z - gate.z + 9, 0, 1)
      archMaterial.opacity = 1 - 0.84 * cover
    }
    shift = 0.54 + clamp((width / height - 2.24) * 0.53, 0, 0.55) + small * 0.79
    if(framed)shift=1.04
    if (g.closeView) shift = Math.max(shift,1.16)

    if (!inTown) frameSight(g,track,trackZ,width,height,scale,theta,shift)
    cam.position.x = track
    cam.position.z = 30 * cos(theta) + trackZ
    scene.position.y = -shift / cos(theta)
    const daylight = inside||g.deep ? 1 : 0.91 + 0.09 * Math.cos(((g.seconds - 85) * Math.PI) / 150)
    hemi.intensity = 1.79 * daylight
    hemi.color.set(inside?0xc3b6ff:g.deep ? 0xe0edff : daylight < 0.87 ? 0xb1bffb : daylight < 0.93 ? 0xffdfce : 0xe0edff)
    drawReturnPortal(!inTown && g.deep?.portal, sceneryTime)
    drawEffects(g, clock, track, trackZ,g.steady??steady.matches,low)
    relief3.center(h)
    relief3.daylight(Math.max(0,(daylight-.82)/.18))
    for(const tile of tiles.values())tile.env.userData.swing?.(sceneryTime)
    setLight(h,weatherTime,daylight,low,windPower,gait)
    accentInk(g,delta,g.steady??steady.matches,low)
    crowds.begin(actors)
    try{renderer.render(scene, cam)}finally{crowds.end()}
    window.inkStats={built,profile:low?'Low':mode===2?'High':'Standard',pixels:canvas.width+'×'+canvas.height,tiles:tiles.size,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...renderer.info.memory,programs:renderer.info.programs.length}
    ctx.clearRect(0, 0, width, height)
    if(!inside&&!low)riverBirds(ctx,g,sceneryTime,width,height,scale)
    if(!inside)marketArt(ctx,g,xy,atlas.city,sceneryTime,scale,low)
    if(!inside)accentInk.over(ctx,xy,scale)
    const sc = clamp(scale / 48, 0.56, 1.44)
    if (g.town) {
      const portal = home(g).places[4]
      const [cx, cy] = xy(portal.objectX, portal.objectZ + 0.1, 1.87)
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(scale * 1.31, scale * 1.45 * cos(theta))
      const mist = ctx.createRadialGradient(0, 0, 0.02, 0, 0, 1.59)
      for (const [t, c] of [
        [0, '#071347'],
        [0.29, '#144aba'],
        [0.49, '#13a4ec'],
        [0.615, '#a1ffff'],
        [0.67, '#15deff9a'],
        [1, '#16dbff00'],
      ])
        mist.addColorStop(t, c)
      ctx.fillStyle = mist
      ctx.fillRect(-1.6, -1.6, 3.2, 3.2)
      for (let j = 0; j < 55; j++) {
        const a = sceneryTime + j * 2.391,
          r = 0.1 + ((j * 0.237 + sceneryTime * 0.28) % 1.12)
        ctx.fillStyle = j % 3 ? '#9ffaff' : 'white'
        ctx.fillRect(r * cos(a), r * sin(a), 0.035, 0.038)
        if (j % 4 === 0 && r < 1) {
          ctx.strokeStyle = '#d5ffff9d'
          ctx.lineWidth = 0.019
          ctx.beginPath()
          ctx.arc(0, 0, r, a - 0.72, a + 0.45)
          ctx.stroke()
        }
      }
      ctx.restore()
      for (const sign of document.querySelectorAll('#townSigns button')) {
        const p = home(g).places[Number(sign.dataset.id)]
        const [x, rawY] = xy(p.signX, p.signZ, p.height + 0.32)
        const y = Math.max(Math.min(height * 0.34, width < 611 ? 185 : 143), rawY - 10)
        sign.hidden =
          !local(g).seen[p.kind] ||
          gap(h, p) > 8.15 ||
          x < 43 ||
          x > width - 43 ||
          y < 5 ||
          y > height - 50 ||
          g.town.depart != null
        if (sign.hidden) continue
        if (p.kind === 'waypoint') {
          const [wx, wy] = xy(p.objectX, p.objectZ, 1.41)
          for (let j = 0; j < 8; j++) {
            ctx.fillStyle = '#f0c8ff'
            ctx.fillRect(
              wx + scale * 0.7 * cos(sceneryTime * 1.3 + j),
              wy + scale * 0.58 * sin(sceneryTime * 1.8 + j * 4),
              sc * 3.4,
              sc * 3.4,
            )
          }
        }
        const target = sign.firstElementChild
        const [tx, ty] = xy(p.objectX ?? p.x, p.objectZ, p.objectY)
        target.style.width = Math.round(p.width * scale) + 'px'
        target.style.height = Math.round(p.height * scale) + 'px'
        target.style.left = 'calc(50% + ' + Math.round(tx - x) + 'px)'
        target.style.top = Math.round(ty - y) + 'px'
        sign.style.left = Math.round(x) + 'px'
        sign.style.top = Math.round(y) + 'px'
      }
    } else if (inside||g.deep) {
      const cave = g.deep?.kind === 'cave'
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      for (const l of landmarks.userData.glows) {
        const [x, y] = xy(l.x, l.z, l.y)
        const radius = scale * (2.24 + 0.18 * sin(sceneryTime * 4 + l.x))
        if (x < -radius || x > width + radius || y < -radius || y > height + radius) continue
        const halo = ctx.createRadialGradient(x, y, 0, x, y, radius)
        halo.addColorStop(0, cave ? '#46f8ff70' : '#ff87297e')
        halo.addColorStop(0.38, cave ? '#23d6fc26' : '#ff83192d')
        halo.addColorStop(1, '#00000000')
        ctx.fillStyle = halo
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
      }
      ctx.restore()
      const [cx, cy] = xy(h.x, h.z, 0.64)
      const shade = ctx.createRadialGradient(cx, cy, scale * 3, cx, cy, scale * 13)
      shade.addColorStop(0, '#08051d00')
      shade.addColorStop(1, '#06051bbd')
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, width, height)
    } else {
      if (!inTown) {
        const [px, py] = xy(h.x, h.z, 1)
        const mist = ctx.createRadialGradient(px, py, scale * 7, px, py, scale * 17)
        mist.addColorStop(0, '#14192a00')
        mist.addColorStop(0.7, '#171c3633')
        mist.addColorStop(1, '#15172d92')
        ctx.fillStyle = mist
        ctx.fillRect(0, 0, width, height)
      }
      for (const s of g.stops)
        if (gap(s, h) < 15 && !s.visited && memory(g).seen[s.kind]) {
          if (untamed(s.kind)) {
            const [px, py] = xy(s.x, s.z - 0.85, 2.58)
            label(nameAt(g, s.kind), px, py, 22 * sc, '#a6ffde')
          }
          if (cache(s.kind) || untamed(s.kind)) {
            const [cx, cy] = xy(s.x + 0.84, s.z - 0.82, 1.42)
            for (let j = 0; j < 5; j++) {
              const x = cx + cos(j * 2.4 + sceneryTime) * scale * 0.52,
                y = cy - sin(j * 1.34 + sceneryTime) * scale * 0.34
              const size = (4 + 3 * sin(j + sceneryTime * 3)) * sc
              ctx.fillStyle = j % 2 ? '#ffea72' : '#fffcca'
              ctx.fillRect(x - size, y - 1, size * 2, 2)
              ctx.fillRect(x - 1, y - size, 2, size * 2)
            }
          }
          if (under(s.kind) && memory(g).seen[s.kind] && g.phase !== 'door') {
            const [x, y] = xy(s.x, s.z - 1.41, 3.71)
            label(
              s.kind === 'postern' ? nameAt(g, s.kind) : s.kind === 'cave' ? 'Cave' : 'Dungeon',
              x,
              y,
              26 * sc,
              s.kind === 'cave' ? '#a7f8ff' : '#ffdb83',
            )
          }
        }
      if (!inTown && !g.trip && !g.outing && !g.enemies.length)
        for (const bank of [0, 1]) {
          const s = waystone(g.area, bank)
          if (gap(h, s) > 9) continue
          const [x, y] = xy(s.x, s.z + 2.38, 0.12)
          label(
            s.title + (memory(g).stones?.[bank] ? ' · Waypoint lit' : ' · Approach to light'),
            x,
            y,
            17 * sc,
            '#82fffb',
          )
        }
      const diversion = g.explore.goal
      if (
        diversion?.kind === 'detour' &&
        !g.explore.pin &&
        g.phase === 'walk' &&
        gap(h, diversion) < 11 &&
        gap(h, diversion) > 1.8
      ) {
        const [x, y] = xy(diversion.x, diversion.z, 0.1)
        const rad = scale * (0.7 + sin(clock * 3) * 0.08)
        for (let j = 0; j < 4; j++)
          ellipse(x, y, rad, '#8dffd5', null, 2 * sc, (j * PI) / 2 + 0.13, ((j + 1) * PI) / 2 - 0.13)
      }
      if (g.explore.pin && g.policy !== CLICK) {
        const [x, y] = xy(g.explore.pin.x, g.explore.pin.z, 0.18)
        ellipse(x, y, scale * 0.8, '#7cfaff', '#70edfd33', 2)
        label('▼', x, y - scale * (0.68 + sin(clock * 4) * 0.14), 21 * sc, '#a7ffff')
      }
    }
    const ordered = inTown ? g.town : nav(g)
    if (g.policy === CLICK && ordered.order) {
      const n = ordered,
        [x, y] = xy(n.order.x, n.order.z)
      ctx.save()
      if (!inTown && !g.manual) {
        ctx.setLineDash([6 * sc, 11 * sc])
        ellipse(x, y, scale * guardRadius, '#bcffff85', null, 1.65 * sc)
        ctx.setLineDash([])
      }
      const w = scale * (n.pin ? 0.89 : 1.06)
      ellipse(x, y, w, '#11464cbd', '#66ffee1c', 4 * sc)
      ellipse(x, y, w, '#8fffff', null, 2.3 * sc)
      for (let i = 0; i < 4; i++)
        ellipse(x, y, w + 5 * sc, '#c6fff7', null, 3 * sc, (i * PI) / 2 - 0.19, (i * PI) / 2 + 0.19)
      if (n.pin || gap(h, n.order) > 1.6)
        label('▼', x, y - scale * (0.64 + sin(clock * 5) * 0.1), 26 * sc, '#97ffff')
      ctx.restore()
    }
    if(!inside&&!g.deep&&!g.town&&!g.trip&&!g.outing&&!g.contract&&!g.enemies.length){
      const v=memory(g).outpost
      if(v){
        const [,seller,local,market]=villages[v.id]
        const guest=Couriers.visitorAt(g,v.id)
        const task=!v.active&&guest&&guest.step!=='settled'
        const target=v.active?stepOf(v):task?Couriers.visitPoint(guest):-1
        for(const [i,p] of v.points.entries()){
          if(i===3||i>2&&i!==target||gap(h,p)>13)continue
          const anchor=i<2||i===2&&task?districtVillage(surface(g),g.area)?.homes[i].resident:null
          const [sx,sy]=xy(anchor?.x??p.x,anchor?.z??p.z,2.72)
          const goal=target===i||target===3&&i===2
          const text=goal?(task?Couriers.objective(guest):jobLabel(v)):i===0?local+(v.active||v.stage===3?'':' !'):i===1?market:Couriers.watchReady(g,v)?'Refill potions':'Village pump'
          if(goal||gap(h,p)<7)label(text,sx,sy,Math.max(13,sc*16),goal?'#ffe690':i===1?'#94ffda':'#ffdec1')
          if(goal)ellipse(...xy(p.x,p.z),scale*.73,'#ffe690',null,2*sc)
        }
      }
    }
    if(entrance&&gap(h,keepDoor)<13)label('Castle of Silence',...xy(keepDoor.x,keepDoor.z,5.95),21*sc,'#ffe292')
    if(inside&&gateIndex(g)>=3&&!g.enemies.length)for(const p of counters){
      if(gap(h,p)<9) label(p.kind==='shop'?'Shop':'Forge',...xy(p.x,p.z-2.7,2.77),20*sc,'#ffe596')
    }
    if(!inside)weather(ctx,xy,g,h,scale,weatherTime,low)
    steps(ctx,xy,g,h,scale,sceneryTime,low)
    const npc = fork(at)
    const mark = contractObjective(g)
    if (mark && !inTown && gap(h, mark) < 14) {
      const [px, py] = xy(mark.x, mark.z, 0.16)
      const col =
        g.contract.id === commission
          ? factions[g.contract.townId].color
          : g.contract.id === 3
            ? '#ff9474'
            : '#ffe08b'
      const pulse = sin(clock * 3.5)
      ellipse(px, py, scale * (1.75 + 0.09 * pulse), col, col + '23', 2 * sc)
      if (gap(h, mark) > 2.35 || g.phase !== 'fight') {
        const [ax, ay] = xy(mark.x, mark.z, 2.95)
        label('◆', ax, ay + 4 * pulse, 29 * sc, col)
      }
    }
    if (!inside&&!inTown && !g.deep) {
      for (const s of g.stops) {
        if (gap(s, h) > 16) continue
        if (s.kind === 'settlement') {
          const t = onBank(g,townAt(g.area))
          const [x, y] = xy(s.x, s.z - 2.22, 4.82)
          if (g.site !== 'settlement' && memory(g).seen.settlement) label(t.name, x, y, 29 * sc, t.accent)
          if (found(g, t)) {
            const [px, py] = xy(s.x, s.z + 0.3, 0.16)
            ellipse(px, py, scale * 1.46, '#85fbff', '#87fff541', sc * 2)
          }
        }
        if (g.outing && s.kind === 'errand' + g.outing.step) {
          const [x, y] = xy(s.x + 0.69, s.z - 0.88, 2.56)
          label('◆', x, y + sin(clock * 4) * 3, 28 * sc, '#ffe477')
        }
      }
    }
    if (
      !inside && !inTown &&
      !g.contract &&
      !g.outing &&
      !g.trip &&
      !g.deep &&
      memory(g).seen.quest &&
      g.quests[at] !== 'done' &&
      g.quests[at] !== 'declined'
    ) {
      const [qx, qy] = xy(npc.x + 1.34, npc.z - 1.33, 2.54)
      label('!', qx, qy + sin(clock * 3) * 3, 43 * sc, '#ffde62')
    }
    for (const s of g.stops)
      if (
        !g.outing &&
        !inside && !g.deep &&
        memory(g).seen[s.kind] &&
        (s.kind === 'shop' || s.kind === 'forge') &&
        abs(s.x + 1.24 - track) < f / 2 - 1.2 &&
        g.site !== s.kind
      ) {
        const [x, y] = xy(s.x + 1.24, s.z - 2.65, 3.97)
        label(s.kind === 'shop' ? 'Merchant' : 'Forge', x, y, 23 * sc, '#ffe194')
      }
    if (atlas.ferry && !g.deep && !g.trip && gap(h, { x: 14, z: -12 }) < 13)
      label('Silent Ferry', ...xy(14, -12, 1.45), 25 * sc, '#a3fcff')
    if (!g.deep && !inTown && !g.trip && sighted(g) && !g.enemies.length && gap(h, landing) < 7) {
      const open = g.shore.answered && !g.shore.tally
      if (open) ellipse(...xy(berth.x, berth.z, 0.13), scale * 0.76, '#ffe09d', '#ffaf433a', 2 * sc)
      label(g.shore.lit ? 'Fen’s lanterns' : open ? 'Ferry ticket' : g.shore.tally ? 'Ferryman' : 'Old ferry landing',
        ...xy(open ? berth.x : landing.x, landing.z + 1.78, 0.16), 18 * sc, '#ffdc88')
    }
    for (const p of g.drops || []) {
      if (p.place !== dropLocation(g) || gap(p, h) > 13) continue
      const [x, y] = xy(p.x, p.z, 0.16)
      const tint = p.it.suit ? '#67ffba' : p.it.relic ? '#ffbb50' : colors[p.it.quality]
      ellipse(x, y, scale * 0.52, tint, tint + '55')
      const pic = dropArt(p.it)
      if (pic?.complete)
        ctx.drawImage(pic, x - 16 * sc, y - (34 + 4 * sin(clock * 4)) * sc, 32 * sc, 32 * sc)
    }
    if(g.trip?.defending){
      const p=signalPoint(g), [x,y]=xy(p.x,p.z,.09)
      const held=inSignal(g), tint=held?'#97ffe2':'#ffdc91'
      const r=coverRadius*scale
      ellipse(x,y,r,tint+'b0',tint+'14',1.4*sc)
      for(let j=0;j<8;j++){
        const a=PI*j/4
        ellipse(x,y,r-3*sc,tint,null,3*sc,a-.12,a+.12)
      }
    }
    if (atFord(g) && gap(h, pool) < 22) {
      const [x, y] = xy(pool.x, pool.z, 0.08)
      const lit = g.poolTime > 0
      poolArt(ctx,{kind:'water',t:g.poolTime},x,y,scale*pool.r,sin(theta),clock,sc,gap(h,pool)<6.8,g.steady??steady.matches)
    }
    const qEvent = !inside && !g.deep && !g.town && !g.trip && !g.outing && !g.contract && memory(g)?.event
    if (qEvent && !qEvent.ended && gap(h, qEvent) < 12) {
      const q = qEvent,
        [x, y] = xy(q.x, q.z)
      const radius = scale * (q.type ? 1.8 : 5)
      ellipse(x, y, radius, '#ffe889', '#ffb7321b', 2 * sc)
      for (let i = 0; i < 12; i++) {
        const a = (i * PI) / 6 + clock * 0.4
        ctx.fillStyle = i % 2 ? '#fff6ad' : '#ffc533'
        ctx.fillRect(
          x + 0.92 * radius * cos(a),
          y + 0.55 * radius * sin(a) - ((clock * 23 + i * 5) % 25),
          4 * sc,
          5 * sc,
        )
      }
      label(
        q.title +
          ' · ' +
          (q.type === 0 ? 'Hold ' + Math.min(3, Math.floor(q.time || 0)) + '/3 · ' : '') +
          Math.ceil(q.until - g.seconds) +
          's',
        x,
        y + radius * 0.6 + 15 * sc,
        17 * sc,
        '#fff699',
      )
    }
    if (g.deep)
      for (const r of g.deep.rooms) {
        if (!r.role || !g.deep.seen[r.kind] || gap(h, r) > 8 || g.enemies.length) continue
        const used = g.deep.taken[r.kind]
        if (used && r.role !== 'valve') continue
        const [x, y] = xy(r.x, r.z - 1.7, 2.9)
        label(
          (used ? '✓ ' : '') + r.title,
          x,
          y,
          17 * sc,
          used ? '#83ffbd' : r.role === 'valve' ? '#8beffd' : '#ffe298',
        )
      }
    const gate = !inTown&&g.deep?.portal
    // The title is also a map button. Yield its hit area to an exit arch
    // under it, retaining the dedicated minimap for map access.
    if(locationButton){
      let occluded=false
      if(gate&&!g.enemies.length){
        const [x,y]=xy(gate.x,gate.z,1.43)
        const box=locationButton.getBoundingClientRect(), frame=canvas.getBoundingClientRect()
        occluded=x+frame.left>=box.left-scale*1.2&&x+frame.left<=box.right+scale*1.2&&
          y+frame.top>box.top-scale*1.51&&y+frame.top<box.bottom+scale*1.51
      }
      locationButton.style.visibility=occluded?'hidden':''
    }
    if (gate && !g.enemies.length && gap(h, gate) < 9) {
      const [x, y] = xy(gate.x, gate.z, 3.26)
      label('Return portal', x, y - 8 * sc, 16 * sc, '#a2fffa', '#0a1539')
    }
    const script = g.deep?.inscription
    if (script && g.deep.seen.hall && !script.open && !g.contract) {
      const hall = g.deep.rooms[1]
      if (gap(h, hall) < 8) {
        for (const [i, u] of script.pads.entries()) {
          const [x, y] = xy(u.x, u.z, 0.14)
          const done = (script.reverse ? [...script.order].reverse() : script.order).indexOf(i) < script.pos
          const c = done ? '#88ffac' : ['#ffbe66', '#90e2ff', '#dba0ff'][i]
          ellipse(x, y, scale * 0.94, c, c + '60', 2.3 * sc)
          label(done ? '✓' : u.glyph, x, y, 16 * sc, c)
        }
        const [x, y] = xy(hall.x, hall.z - 3, 1)
        label(
          (script.reverse ? '← ' : '→ ') +
            script.order.map((i) => script.pads[i].glyph).join('  ·  ') +
            '  ' +
            script.pos +
            '/3',
          x,
          y,
          16 * sc,
          '#fff7cb',
        )
      }
    }
    for (const p of g.deep?.surfaces || []) {
      if (gap(h, p) > 10 || (p.spent && !p.t) || !terrainLine(field(g), h, p)) continue
      const [x, y] = xy(p.x, p.z, 0.07),
        r = scale * p.r,
        lit = p.t > 0,
        water = p.kind === 'water',
        forge = p.kind === 'furnace'
      poolArt(ctx,p,x,y,r,sin(theta),clock,sc,lit||gap(h,p)<6.7,g.steady??steady.matches)
      if(!low&&sceneryTime)reactionArt(ctx,p,x,y,r,sc,clock)
    }
    for (const p of g.spores || []) {
      if (gap(h, p) > 11 || !terrainLine(field(g), h, p)) continue
      const [x, y] = xy(p.x, p.z, 0.07)
      const r = scale * p.r
      ellipse(x, y, r, '#aaf678', '#6287275e', 1.5 * sc)
      fungus(ctx,p,x,y,r,sin(theta),sc,sceneryTime,low)
    }
    guardArt(ctx,g,xy,scale,sceneryTime)
    for (const p of (g.ruptures || [])) {
      const [x, y] = xy(p.x, p.z),
        r = p.r * scale
      ellipse(x, y, r, '#df98ff', '#7f32d54f', 2 * sc)
      ellipse(x, y, (r * p.t) / 1.1, '#ffd5ff', null, 2 * sc)
      label('Rupture · ' + p.t.toFixed(1) + 's', x, y - r * 0.65, 18 * sc, '#f4caff')
    }
    for (const p of [g.undertow]) {
      if (!p) continue
      const [x, y] = xy(p.x, p.z),
        r = scale * p.r
      ellipse(x, y, r, '#79ffdf', '#47d9b329', 2.3 * sc)
      ellipse(x, y, (r * p.t) / 0.8, '#ffd587', null, 2.3 * sc)
      label('Undertow · ' + p.t.toFixed(1) + 's', x, y - r * 0.63, 20 * sc, '#b0ffee')
    }
    for (const zone of [g.burning, g.emberTrail]) {
      if (!zone) continue
      const [x, y] = xy(zone.x, zone.z)
      ellipse(x, y, scale * zone.r, '#ffb467', '#ff561668', 2.5 * sc)
      for (let j = 0; j < 16; j++) {
        const a = j * 3.75,
          d = scale * (0.6 + j / 9)
        ctx.fillStyle = j % 2 ? '#ff9938' : '#ffeb54'
        ctx.fillRect(x + cos(a) * d, y + sin(a) * d * 0.6 - ((clock * 75 + j * 7) % 27), 5 * sc, 10 * sc)
      }
    }
    for (const u of g.enemies) {
      const lantern = g.enemies.find((v) => v.id === u.protectedBy)
      if (!lantern) continue
      const a = xy(lantern.x, lantern.z, 0.9),
        b = xy(u.x, u.z, 1.05)
      ctx.beginPath()
      ctx.moveTo(...a)
      ctx.lineTo(...b)
      ctx.strokeStyle = '#ae6318'
      ctx.lineWidth = sc * 7
      ctx.stroke()
      ctx.strokeStyle = '#ffef8c'
      ctx.lineWidth = sc * 3
      ctx.stroke()
      ellipse(...b, scale * 1.02, '#fff5ae', '#ffdb6233')
    }
    if (mobilityAim && !inTown) {
      const style = kit(g).step,
        a = actions[style],
        rect = xy(h.x, h.z),
        radius = a.range * scale
      ctx.save()
      ctx.setLineDash([6 * sc, 6 * sc])
      ellipse(...rect, radius, a.tint + 'b5', a.tint + '13', 1.8 * sc)
      if (mobilityAim.cursor) {
        const hit = pickOrder(g, mobilityAim.cursor)
        const p = sweep(g, h, hit.unit || hit.point, a.range)
        const v = xy(p.x, p.z),
          tint = gap(p, h) < 0.55 ? '#ff7452' : a.tint
        ctx.beginPath()
        ctx.moveTo(...rect)
        ctx.lineTo(...v)
        ctx.lineWidth = 3 * sc
        ctx.strokeStyle = tint
        ctx.stroke()
        ctx.setLineDash([])
        ellipse(...v, scale * 0.75, tint, tint + '59', 3 * sc)
        label(a.name, v[0], v[1] - scale * 0.85, 22 * sc, tint)
      }
      ctx.restore()
    }
    // Keep wind-up shapes above decorative flashes, even on a small display.
    const danger=g.fronts?.length || g.enemies.some(e=>e.wind)
    const quiet=g.steady ?? steady.matches
    let sparks=quiet?0:danger||width<740?1:g.enemies.length>=6?2:3
    for (let fx of g.fx) {
      const [x, y] = xy(fx.x, fx.z, 0.04),
        t = 1 - fx.life / fx.max
      ctx.globalAlpha = Math.min(1, (1 - t) * 2.42)
      if(fx.type==='impact'&&(fx.contact||fx.crit||fx.heavy)){
        if(x<0||x>width||y<0||y>height||sparks--<=0)continue
        if(danger)ctx.globalAlpha*=.52
      }
      if(fx.vapor&&sceneryTime&&!low)steam(ctx,x,y,scale*fx.r,t)
      if (fx.type === 'shade') {
        ctx.save()
        ctx.globalAlpha *= 0.62
        ellipse(x, y, scale * 0.63, '#9fffee', '#7bffc83a', 1.6 * sc)
        ctx.fillStyle = '#80ebdf'
        for (const [u, v, w, h] of [
          [-5, -31, 10, 9],
          [-7, -23, 14, 13],
          [-10, -21, 20, 5],
          [-6, -10, 4, 9],
          [2, -10, 4, 9],
        ]) {
          ctx.fillRect(x + u * sc, y + v * sc, w * sc, h * sc)
        }
        ctx.restore()
      }
      if (fx.type === 'trail' || fx.type === 'rope') {
        const rope = fx.type === 'rope',
          blink = fx.kind === 'blink'
        ctx.save()
        ctx.globalAlpha = Math.max(0, Math.min(1, (1 - t) * 1.6))
        const finish = rope
          ? { x: fx.to.x + (fx.end.x - fx.to.x) * t, z: fx.to.z + (fx.end.z - fx.to.z) * t }
          : fx.to
        const from = xy(fx.x, fx.z, rope ? 0.92 : 0.74),
          to = xy(finish.x, finish.z, rope ? 0.85 : 0.74)
        const dx = to[0] - from[0],
          dy = to[1] - from[1],
          len = Math.hypot(dx, dy) || 1
        const head = rope || blink ? 1 : Math.min(1, t * 1.95)
        const tail = rope || blink ? 0 : Math.max(0, (t - 0.27) * 1.38)
        const p = (f, offset) => [
          from[0] + dx * f - (offset * dy) / len,
          from[1] + dy * f + (offset * dx) / len,
        ]
        ctx.lineCap = 'round'
        if (rope || blink) {
          ctx.beginPath()
          ctx.moveTo(...from)
          ctx.lineTo(...to)
          ctx.strokeStyle = rope ? '#293248' : fx.tint + '5c'
          ctx.lineWidth = (rope ? 8 : 5) * sc
          ctx.stroke()
          ctx.setLineDash(rope ? [4 * sc, 4 * sc] : [2 * sc, 10 * sc])
          ctx.lineDashOffset = -t * 35
          ctx.lineWidth = (rope ? 4 : 3) * sc
          ctx.strokeStyle = fx.tint
          ctx.stroke()
        } else {
          ctx.beginPath()
          ctx.moveTo(...p(tail, 0))
          ctx.lineTo(...p(head, scale * 0.38))
          ctx.lineTo(...p(head, -scale * 0.38))
          ctx.closePath()
          ctx.fillStyle = fx.tint + '55'
          ctx.fill()
          for (let i = -1; i <= 1; i++) {
            ctx.beginPath()
            ctx.moveTo(...p(tail, i * scale * 0.12))
            ctx.lineTo(...p(head, i * scale * 0.32))
            ctx.strokeStyle = i ? fx.tint : '#f8fdff'
            ctx.lineWidth = (i ? 2 : 4) * sc
            ctx.stroke()
          }
        }
        ctx.restore()
      }
      if (fx.type === 'portal') {
        const [a, b] = xy(fx.x, fx.z, 1.1)
        ctx.save()
        ctx.translate(a, b)
        ctx.rotate(-0.18)
        ctx.scale(Math.max(0.05, sin(PI * t)), 1)
        ctx.beginPath()
        ctx.ellipse(0, 0, scale * 0.78, scale * 1.16, 0, 0, PI * 2)
        ctx.fillStyle = fx.tint + '66'
        ctx.fill()
        ctx.lineWidth = 5 * sc
        ctx.strokeStyle = fx.tint
        ctx.stroke()
        ctx.lineWidth = 2 * sc
        ctx.strokeStyle = '#fff5ff'
        ctx.stroke()
        ctx.restore()
      }
      if (fx.type === 'drop' && !paused) {
        const tx = xy(g.hero.x, g.hero.z, 1.25),
          coin = fx.icon === 'coin'
        const s = sc * (coin ? 26 : 38) * (1 - t ** 4)
        const px = x + (tx[0] - x) * t ** 3 + (coin ? -1 : 1) * sin(t * PI) * scale * 0.76
        const py = y + (tx[1] - y) * t ** 3 - sin(t * PI) * scale * (coin ? 1.52 : 2.34)
        if (!coin && fx.color) {
          if (!danger&&!quiet&&(fx.rarity >= 2 || fx.infused))
            spriteEffect(ctx, 'sparkle', t, px, py, (fx.jackpot ? 176 : 119) * sc)
          const strength = fx.rarity + 1
          ctx.save()
          const glow = ctx.createLinearGradient(px, py, px, py - s * (0.7 + 0.3 * strength))
          glow.addColorStop(0, fx.color + 'be')
          glow.addColorStop(1, fx.color + '00')
          ctx.fillStyle = glow
          ctx.fillRect(px - s * 0.25, py - s * 2.4, s * 0.5, s * 2.4)
          ctx.shadowBlur = 0
          ctx.shadowColor = fx.color
          for (let n = 0; !danger&&!quiet&&n < strength + 2; n++) {
            const a = n * 2.4 + t * 4
            ctx.fillStyle = fx.color
            ctx.fillRect(px + cos(a) * s * 0.73, py + sin(a) * s * 0.73, 3 * sc, 3 * sc)
          }
          ctx.restore()
          if (fx.title && t < 0.84) {
            label(fx.title, px, py - 32 * sc, 20 * sc, fx.color)
            if (fx.maker && fx.rarity >= 2) label(fx.maker, px, py - 51 * sc, 15 * sc, '#fff1ca')
          }
        }
        const img = lootImages[fx.icon]
        if (img?.complete) ctx.drawImage(img, px - s / 2, py - s / 2, s, s)
      }
      if (fx.type === 'burst' || fx.type === 'heal' || fx.type === 'slam') {
        pulse(ctx,fx,x,y,scale,sin(theta),t,quiet||danger||low)
      }
      if (fx.type === 'arrow') {
        const [tx, ty] = xy(fx.tx, fx.tz, 0.85),
          sy = y - scale
        ctx.save()
        ctx.translate(x + (tx - x) * t, sy + (ty - sy) * t - scale * 0.33 * sin(t * Math.PI))
        ctx.rotate(Math.atan2(ty - sy - scale * cos(t * Math.PI), tx - x))
        if(!quiet&&!danger&&!low){
          ctx.beginPath()
          ctx.moveTo(-scale*.15,0)
          ctx.quadraticCurveTo(-1.03*scale,-4.6*sc,-scale*1.96,sc*3)
          ctx.lineTo(-scale*.66,5*sc)
          ctx.fillStyle=fx.evil?'#ff826aac':'#8aefc99b'
          ctx.fill()
        }
        quill(ctx,fx,scale,sc)
        ctx.restore()
      }
      if (fx.type === 'bolt') {
        const [u, v] = xy(fx.tx, fx.tz, 0.86)
        const fromY = y - 0.9 * scale,
          dx = u - x,
          dy = v - fromY
        if (fx.weapon && !fx.evil && ['orb','focus','wand'].includes(fx.weapon)) {
          spellStroke(ctx,fx,x,fromY,u,v,scale,t,quiet)
          continue
        }
        const length = Math.hypot(dx, dy) || 1,
          wobble = Math.min(length * 0.115, 15 * sc)
        const shade = fx.tint || (fx.evil ? '#c945e8' : '#1897ff')
        ctx.save()
        ctx.lineJoin = 'round'
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(x, fromY)
        for (let j = 1; j < 9; j++) {
          const wave = (wobble * sin(j * 34 + floor(t * 6))) / length
          const a = x + (dx * j) / 9 - dy * wave,
            b = fromY + (dy * j) / 9 + dx * wave
          ctx.lineTo(a, b)
          if (!fx.weapon && (j === 3 || j === 6)) {
            const side = ((j === 3 ? -1 : 1) * wobble) / length
            ctx.lineTo(a + dx * 0.038 - dy * side, b + dy * 0.038 + dx * side)
            ctx.lineTo(a + dx * 0.085 - dy * side * 0.87, b + dy * 0.085 + dx * side * 0.87)
            ctx.lineTo(a + dx * 0.14 - dy * side * 1.8, b + dy * 0.14 + dx * side * 1.8)
            ctx.moveTo(a, b)
          }
        }
        ctx.lineTo(u, v)
        ctx.strokeStyle = shade + '35'
        ctx.lineWidth = 15 * sc
        ctx.stroke()
        ctx.strokeStyle = shade
        ctx.lineWidth = (fx.weapon ? 5 : 7) * sc
        ctx.stroke()
        ctx.strokeStyle = fx.evil ? '#ffd1ff' : '#e7fbff'
        ctx.lineWidth = 2.5 * sc
        ctx.stroke()
        ctx.restore()
      }
      // A body check is a collision, not a critical hit. Mark the point of
      // contact with a short fan of gold flecks along the impact normal.
      if (fx.type === 'impact' && fx.contact) {
        ctx.save()
        ctx.translate(x, y - scale * fx.height * cos(theta))
        ctx.rotate(Math.atan2(fx.dz * sin(theta), fx.dx))
        const size = scale * (fx.shoulder ? 0.63 : 1)
        const out = 1 - (1 - t) ** 3
        if (t < 0.55) {
          const tip = size * (0.5 + 0.2 * sin(t * PI)) * (1 - t / 0.55)
          ctx.beginPath()
          for (let i = 0; i < 12; i++) {
            const angle = i * PI / 6
            const r = i % 2 ? tip * 0.35 : tip
            ctx.lineTo(cos(angle) * r, sin(angle) * r)
          }
          ctx.closePath()
          ctx.lineWidth = Math.max(1, size * 0.09)
          ctx.strokeStyle = '#d06830'
          ctx.stroke()
          ctx.fillStyle = '#fffbd2'
          ctx.fill()
        }
        for (let i = 0; i < 8; i++) {
          const a = (i % 2 ? 1 : -1) * (0.45 + Math.floor(i / 2) * 0.55)
          const r = size * (0.22 + out * (i % 3 ? 1.01 : 1.29))
          const tail = r - size * (1 - t) * 0.5
          ctx.beginPath()
          ctx.moveTo(tail * cos(a), tail * sin(a))
          ctx.lineTo(r * cos(a), r * sin(a))
          ctx.lineWidth = Math.max(1, size * (1 - t) * 0.115)
          ctx.strokeStyle = i % 3 ? '#ffd364' : '#fffce1'
          ctx.stroke()
        }
        ctx.restore()
      }
      if (fx.type === 'impact' && !fx.contact && (fx.crit || fx.heavy)) {
        spriteEffect(
          ctx,
          'impact',
          t,
          x,
          y - scale * (fx.height || 1) * cos(theta),
          sc * (fx.crit ? 116 : 89),
        )
      }
    }
    ctx.globalAlpha = 1
    const firstHit = danger && warnings(ctx,g,xy,scale,sin(theta),sc,quiet)
    const crowded = current.length > 6
    const bars = []
    const named=new Set()
    const priority = u => u.kind==='hero' ? 0 : cue?.foe===u ? 1 : u.boss || u.wind ? 2 : 3
    const overlay = g.enemies.length > 1 ? current.slice().sort((a,b)=>priority(a)-priority(b)) : current
    for (const u of overlay) {
      if (u.traveler) {
        const info = memory(g).traffic
        const danger = u.merchant && info.trade === 'danger'
        const color = danger ? '#ff9e79' : u.merchant ? '#ffd674' : factions[u.guild].color
        const [vx, vy] = xy(u.x, u.z, u.merchant ? 2.45 : 2.76)
        ellipse(vx, xy(u.x, u.z)[1], 0.68 * scale, color, color + '22', 2 * sc)
        const title = u.merchant
          ? u.name +
            (danger
              ? ' · ' + Math.ceil(info.until - g.seconds) + 's'
              : info.trade === 'saved'
                ? ' · −25%'
                : ' · Trader')
          : u.title
        if (!u.merchant && info.duel === 'clash') {
          ctx.fillStyle = '#241726'
          ctx.fillRect(vx - 23 * sc, vy - 3 * sc, 46 * sc, 6 * sc)
          ctx.fillStyle = color
          ctx.fillRect(vx - 22 * sc, vy - 2 * sc, 44 * sc * Math.min(1, u.grit / 14), 4 * sc)
        }
        label(title, vx, vy - 12 * sc, 17 * sc, color)
        continue
      }
      if (u === ranger || (u === escort && escorting(g))) {
        const [x, y] = xy(u.x, u.z, 2.83)
        const color = u === ranger ? factions[u.guild].color : '#ffeab2'
        ellipse(x, xy(u.x, u.z)[1], 0.71 * scale, color, color + '22', 2 * sc)
        label(u === ranger ? factions[u.guild].patrol : 'Lio', x, y, 17 * sc, color)
        continue
      }
      if (u === escort || walkers.includes(u)) continue
      if (u !== g.hero && !g.enemies.includes(u) && (abs(u.x - track) > f * 0.5 || abs(u.z - trackZ) > 9))
        continue
      const hero = u.kind === 'hero',
        ward = g.ward,
        o = actors.get(u),
        [x, y] = xy(u.x, u.z),
        // Leave room for the crown, ears and hat without changing pick bounds.
        headroom = hero ? (u.mage ? 0.5 : 0.31) : 0,
        top = xy(u.x, u.z, (o.height + 0.21 + headroom) * u.size)[1] - scale * 0.19
      const chosen = u === cue?.foe
      const compactBar = g.enemies.length>=7 && !hero && !chosen && !u.boss && !u.namedLeader &&
        !u.wind && !u.role && !u.guardStyle && !u.pursuit && !u.hunter && u.bounty==null
      const w = (hero ? 68 : u.boss ? 114 : chosen ? 57 : compactBar ? 32 : 46) * sc
      const h = compactBar ? Math.max(5,5.8*sc) : Math.max(6, (hero || u.boss || chosen ? 9 : 7) * sc)
      const bar = !hero && g.enemies.length ? barPosition(x,top,w,h,bars,sc) : top
      if (!hero && (x < 0 || x > width)) {
        label(x < 0 ? '‹' : '›', x < 0 ? 12 : width - 12, Math.round(y - scale * 0.62), 27, '#ff8981')
        continue
      }
      if (hero) {
        ctx.fillStyle = '#ffdf69'
        ctx.strokeStyle = '#442d29'
        ctx.lineWidth = 2.5
        const v = bar - 7 * sc + sin(sceneryTime * 4) * sc * 2
        ctx.beginPath()
        ctx.moveTo(x, v)
        ctx.lineTo(x - 8 * sc, v - 10 * sc)
        ctx.lineTo(x + 8 * sc, v - 10 * sc)
        ctx.closePath()
        ctx.stroke()
        ctx.fill()
      }
      const focusText = chosen && !cue.manual && g.enemies.length>1 && !u.wind && !u.namedLeader && !u.guardStyle && !u.stun
      const alert = hero || u.wind || u.role || u.pursuit || (u.affix&&!compactBar) || chosen
      bars.push({ x, y: bar - (alert ? 7 : 0) * sc, w: w / 2 + (chosen?9:3), h: (alert ? 17 : 9) * sc })
      if (chosen && !cue.manual) autoRing(ellipse,x,y,scale*u.size*.94,sc)
      // Foot markers identify the target of a sustained attack. Retain the
      // centre of the silhouette and the warning above the health bar.
      if(!hero&&(g.hero.resonance)){
        for(const owner of party(g)){
          const w=owner.hero.resonance
          const tagged=owner.archetype==='ranger'
          if(!w||w.until<=g.seconds||w.charges<=0||!w.ids.includes(u.id)||(!tagged&&owner.archetype!=='reaver'))continue
          const radius=scale*u.size*.68
          const tint=tagged?'#ffe489':'#df9bfa'
          for(let j=0;j<4;j++){
            const a=PI*(j*.5+(tagged?0:.25))
            ellipse(x,y,radius,'#201833',null,5*sc,a-.33,a+.33)
            ellipse(x,y,radius,tint,null,2.6*sc,a-.33,a+.33)
          }
        }
      }
      if (!hero && g.manual && g.targetId === u.id) {
        const radius = scale * u.size * 0.92
        ellipse(x, y, radius, '#4c0f24', '#fa484832', 4.7 * sc)
        ellipse(x, y, radius, '#ff7954', null, 2.4 * sc)
        for (let i = 0; i < 4; i++)
          ellipse(
            x,
            y,
            radius + 5 * sc,
            '#ffeb9d',
            null,
            3.5 * sc,
            (i * PI) / 2 - 0.27,
            (i * PI) / 2 + 0.27,
          )
        if (!u.wind) label('▼', x, bar - 7 * sc, 23 * sc, '#ff7753')
      }
      const affinity = !hero && enemyElement(g, u)
      if (u.keyGuard && !u.wind && !focusText) label('Gate patrol', x, bar - 12 * sc, 16 * sc, '#ffe7b6')
      if (!compactBar && !focusText && !u.wind && !u.mods && (u.badge || u.bounty != null))
        label(
          (u.bounty != null ? '◆ ' : '') + (u.bulwark > 0 ? 'Guarded' : u.badge || 'Quarry'),
          x,
          bar - 18 * sc,
          14 * sc,
          u.bounty != null ? '#ffda7b' : u.familyRole === 'mender' ? '#94efae' : '#ffceaf',
        )
      if(u.mods && !u.wind && !compactBar){
        const open=u.openUntil>g.seconds
        if(u.mods.shell && g.enemies.includes(u) && !g.enemies.some(e=>e.wind))
          plates(ctx,x,y-scale*u.size,scale*u.size,open,clock,noFlash)
        const shell=u.mods.shell?(open?'Exposed · ': 'Echo armor · '):''
        label(shell+u.mods.style+' · '+u.mods.resist+' resist',x,bar-32*sc,15*sc,open?'#96ffdd':'#ffd092')
      }
      if (affinity) label('◆', x - w / 2 - (chosen?14:9) * sc, bar + 4 * sc, 15 * sc, elementColors[affinity])
      if (!hero) {
        const list = activeMarks(u)
        if (list.length && compactBar) {
          const start=x-(list.length-1)*3.5*sc
          for(let i=0;i<list.length;i++){
            ctx.fillStyle=marks[list[i]].color
            ctx.fillRect(start+i*7*sc-2.5*sc,bar+h+1,5*sc,3*sc)
          }
        } else if (list.length) {
          const size = Math.max(15, 21 * sc),
            row = bar + h + size * 0.55
          bars.push({ x, y: row, w: (list.length * size) / 2 + 4, h: size * 0.6 })
          list.forEach((mark, i) => {
            const p = x + (i - list.length / 2) * size,
              img = lootImages[marks[mark].shape]
            if (img?.naturalWidth) ctx.drawImage(img, p, row - size / 2, size, size)
            const count = stacks(u, mark)
            if (count > 1)
              label(String(count), p + size * 0.91, row + size * 0.38, size * 0.8, marks[mark].color)
          })
          if (u.seal)
            ellipse(
              x,
              y,
              scale * 0.94,
              marks.void.color,
              '#ae57f218',
              3 * sc,
              -PI / 2,
              -PI / 2 + (PI * 2 * u.seal.time) / 3,
            )
          if (u.chill) ellipse(x, y, scale * 0.82, marks.chill.color, '#7de6ff22', 2 * sc)
          if (stacks(u, 'venom')) ellipse(x, y, scale * 0.58, marks.venom.color, '#a1ee621d', 2 * sc)
        }
      }
      if (!compactBar && u.bleeds && Object.values(u.bleeds).some((v) => v.length))
        ellipse(x, y, scale * 0.68, '#ff627d', '#ff32511d', sc * 2)
      if (!compactBar && u.burn > 0) ellipse(x, y, scale * 0.79, '#ff9b2a', '#ff4c1077', sc * 3)
      if (!compactBar && u.slow) ellipse(x, y, scale * 0.82, '#9ef1ff', '#7de6ff22', sc * 2)
      const repeated=crowded && !u.boss && !u.namedLeader && !u.wind && !chosen && u.title && named.has(u.title)
      if(u.title)named.add(u.title)
      if (u.wind) {
        const support = supportOnly(u.wind)
        if (!crowded || support || chosen || firstHit === u.wind) {
          const name = u.wind.type || (support ? 'Support' : 'Slam')
          const cast = name + ' ' + u.wind.t.toFixed(1) + 's'
          const size = Math.max(14,(crowded?17:20)*sc)
          label(cast,x,bar-13*sc,size,support?'#adf4ba':firstHit===u.wind?'#fff1bc':'#ffb686')
          bars.push({x,y:bar-15*sc,w:ctx.measureText(cast).width/2,h:size*.6})
        }
      } else if (focusText) {
        const size = Math.max(14,17*sc)
        label(cue.text,x,bar-10*sc,size,'#ffe29b')
        bars.push({x,y:bar-12*sc,w:ctx.measureText(cue.text).width/2,h:size*.6})
      }
      else if (u.namedLeader) {
        label(u.smoke > 0 ? 'Fleeing!' : u.title + ' · ' + u.renown, x, bar - 11 * sc, 19 * sc, '#ffbaff')
        ellipse(x, y, 0.98 * scale, '#c27aff', '#ce69ff1e', 2.5 * sc)
      } else if (
        (u.boss && u.below) ||
        (u.hunter && !repeated) ||
        (u.keeper != null && !repeated) ||
        u.unbound && !repeated ||
        u.title === 'Toll collector' ||
        u.title === 'Keeper of the Toll'
      )
        label(u.title, x, bar - 10 * sc, 19 * sc, exposed(u) ? '#afffeb' : '#ff90a0')
      else if (u.pursuit) label('Outrider', x, bar - 9 * sc, 20 * sc, '#ffdf85')
      else if (u.guardStyle) {
        const linked=u.guardStyle==='escort' && g.enemies.some(e=>e.pack===u.pack && e!==u && e.hp>0)
        const stacks=u.hardened && g.seconds-u.lastHit<2.5 ? u.hardened : 0
        label(u.guardStyle==='escort' ? linked?'Shielded':'Guard down' :
          stacks?'Resists '+u.lastType+' ×'+stacks:'Mirror hide', x, bar-9*sc,17*sc,linked||stacks?'#ffce86':'#b8ffdf')
      }
      else if (u.affix && !compactBar)
        label(
          exposed(u) ? 'Exposed' : affixes[u.affix].name,
          x,
          bar - 9 * sc,
          20 * sc,
          exposed(u) ? '#a0ffd5' : affixes[u.affix].tint,
        )
      else if (u.role)
        label(
          u.stun > 0 ? 'Interrupted' : u.role === 'lantern' ? 'Lantern' : 'Burrower',
          x,
          bar - 9 * sc,
          20 * sc,
          u.role === 'lantern' ? '#ffec86' : '#ffc098',
        )
      if (!hero && has(g, 'bell') && g.lastEnemy === u.id)
        label('◆'.repeat(g.combo % 3), x, bar + 24 * sc, 17 * sc, '#b1ffb7')
      ctx.fillStyle = '#251a26'
      ctx.fillRect(x - w / 2, bar, w, h)
      if (u.affix) {
        ctx.strokeStyle = exposed(u) ? '#8ffbdc' : affixes[u.affix].tint
        ctx.lineWidth = 1.65 * sc
        ctx.strokeRect(x - w / 2 - 1, bar - 1, w + 2, h + 2)
      }
      ctx.fillStyle = '#54272c'
      ctx.fillRect(x - w / 2 + 2, bar + 2, w - 4, h - 4)
      const ww = (w - 4) * clamp(u.hp / u.max, 0, 1)
      ctx.fillStyle = hero ? '#55eb89' : u.boss || u.elite ? '#ef71ff' : '#fa5257'
      ctx.fillRect(x - w / 2 + 2, bar + 2, ww, h - 4)
      ctx.fillStyle = '#ffffff66'
      ctx.fillRect(x - w / 2 + 2, bar + 2, ww, 1)
      barInk(ctx,g,u,cue,firstHit,x,bar,w,h,sc,ward,bars,quiet,width,compactBar)
    }
    if(!paused && g.phase!=='win')drawNumbers(ctx, g.fx, xy, width, height, sc, bars,quiet)
    ctx.globalAlpha = 1
  }
  return { render, pickOrder }
}

// The creator uses the same mesh, rig and pose function as live play.
export function makeFigure(scene,owner,id=0,guild=false) {
  const u = {kind:'hero',id,archetype:owner.archetype,x:0,z:0,facing:0,flash:0,anim:0}
  const o = model(scene,'hero',1,0,owner.gear,false,false,u,lookOf(owner))
  o.preview=true
  if(guild)for(const m of o.base.children)if(m.userData.playerRing)m.visible=false
  return {
    root:o.base,
    advance(time,moving=false) {
      u.moving=moving
      pose(o,u,0.025,time,time)
    },
    release(){dispose(o.base);o.flash.dispose()},
  }
}
