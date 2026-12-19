import {news,sendNews} from './road-rivals.js'
import { packCapacity } from './equipment.js'
import { likeness } from './river-book.js'
// Conversations belong to this campaign. Counters and conversations both
// require the actual person to be in reach, even when opened from the journal.
import { here } from './road.js'
import { remember } from './homecoming.js'
import { decision } from './decisions.js'
import { setOut, requestTown, walkToCounter } from './town.js'
import { CLICK } from './scout.js'
import * as G from './game.js'

export const neighbors = [
  {
    person: 'Nell',
    role: 'Ferrymaster',
    at: 'localJob',
    stop: 5,
    keepsake: ['Homeward Wick', 9, 'hp', 12],
    stories: [
      [
        'My sister Ada wrote this from the missing ferry. Pip, our postrunner, went after her and never came back. His boss Mira is searching by the ford. Will you help her find him?',
        ['I’ll find Pip. Keep a light on for him.', 'I will. Find Mira at the ford. She can show you where Pip went missing.', 2],
        ['How do I find Mira?', 'Follow the road to the ford. Mira’s the woman with the mailbag.', 1],
        ['I’ll search on my own.', 'Then I’ll leave the ferry lantern burning. You can see it from the woods.', 0],
      ],
      [
        'The little lamp burns blue when the ferry drifts past. Would you sit a watch with me?',
        [
          'Tell me about the ferry.',
          'My father cut every plank. I still know the sound of his boots on them.',
          2,
        ],
        ['I’ll take the first watch.', 'I’d forgotten how quiet a bed can be.', 1],
        ['Blue means a curse.', 'Or some copper in the oil. Let’s wait and see.', 0],
      ],
      [
        'This is the last wick my father twisted. It’ll burn for years. Where shall I put it?',
        ['On the prettiest boat.', 'The one with the gilded rail? It never leaves the dock.', 0],
        ['Up high, where a lost boat can see it.', 'Take it with you. I’ve got a spare for the ferry.', 2],
        ['Here, by your chair.', 'So I can keep watch a little longer.', 1],
      ],
    ],
  },
  {
    person: 'Tess',
    role: 'Willow Market',
    at: 'shop',
    stop: 0,
    keepsake: ['The Honest Scale', 7, 'speed', 5],
    stories: [
      [
        'Trade you a secret for a story. How did you come by that first bit of kit?',
        ['Won it fair and square.', 'That’s what the last three told me. Same sword, too.', 0],
        ['Someone took a chance on me.', 'Mine was a baker who let me pay on Fridays.', 2],
        ['I’d rather hear your story.', 'I opened this stall with two buttons and a borrowed cart.', 1],
      ],
      [
        'That baker still owes me for a whole bag of salt. How do you collect from a friend?',
        ['Ask for a loaf each week.', 'I’ll take the one with the burnt crust.', 2],
        ['Send a bill.', 'He uses them to light the oven.', 0],
        ['Ask if he needs help.', 'He has been closing early lately.', 1],
      ],
      [
        'A child paid for a roll with a button today. I put it on my good coat.',
        ['How much is the coat worth?', 'A whole bakery, at least.', 1],
        ['Lend the child your cart.', 'Now there’s a thought. Time to pass it on.', 2],
        ['You were robbed.', 'That depends on what a button buys.', 0],
      ],
    ],
  },
  {
    person: 'Bram',
    role: 'Smith',
    at: 'forge',
    stop: 2,
    keepsake: ['Cinderproof Grips', 6, 'fireRes', 12],
    stories: [
      [
        'Heard that flat note? My hammer’s gone sour. It used to sing in tune with Nell’s bell.',
        ['Buy a new hammer.', 'And start the argument all over again?', 0],
        ['Let me hold the iron.', 'Steady hands. I can work with that.', 1],
        ['What note was the bell?', 'A low G. The windows rattled all the way to the mill.', 2],
      ],
      [
        'Made a dozen little bells. Which one would you hang on the ferry?',
        ['The cheapest.', 'That would be this one. It whistles in the rain.', 0],
        ['The one you hear in fog.', 'Aye, sound matters when you can’t see the shore.', 2],
        ['Let Nell decide.', 'Fair enough. It’s her deck.', 1],
      ],
      [
        'The bell works. I can finally get some sleep. Except now I miss the noise.',
        ['Teach someone the tune.', 'I’ve a young apprentice with a good ear.', 2],
        ['I’ll bring more iron.', 'Wear gloves this time, eh?', 1],
        ['Enjoy the quiet.', 'Tried that. Terrible business.', 0],
      ],
    ],
  },
  {
    person: 'Rue',
    role: 'Apothecary',
    at: 'brew',
    stop: 1,
    keepsake: ['River Mint Band', 2, 'leech', 1],
    stories: [
      [
        'I leave broth on my step each morning. By dusk even the bowl’s gone.',
        ['Leave two spoons.', 'Hah! I’ll need a bigger bowl.', 2],
        ['Hide behind the door.', 'I did. Fell asleep standing up.', 1],
        ['Stop making broth.', 'What would the hungry do then?', 0],
      ],
      [
        'Found my bowls in the willow. A very small person has made a staircase.',
        ['Check it for loose steps.', 'Good thing you said that. The blue one’s cracked.', 2],
        ['Take back the bowls.', 'I’ve already written them off.', 0],
        ['Where does it lead?', 'A tiny door behind the tallest branch.', 1],
      ],
      [
        'A basket of mint at my door. And a note that says, “Thank you for the stairs.”',
        ['Sell the mint.', 'No, this batch stays here.', 0],
        ['Make tea for the village.', 'Bring a cup. Or a bowl, if you can find one.', 2],
        ['Plant a sprig.', 'Near the willow, I think.', 1],
      ],
    ],
  },
]
const ties = (g) => g.settlements.hearthmere
const friendship = (g, n) => ties(g).friends?.[n.at] || { replies: [], trust: 0 }
function chapter(g, n) {
  const f = friendship(g, n)
  const i = f.replies.length
  const v = ties(g)
  if (i === 3) return 'done'
  if (!i) return 'ready'
  if (f.visit === v.visits) return 'Come back after your next trip.'
  const rescued = g.quests[0] === 'done' || g.pipLetter || g.firstJourney?.pip
  if (i === 1 && !(g.level >= 2 || rescued || v.jobs.includes('done'))) return 'Come back at level 2.'
  if (i === 2 && !(g.level >= 5 || g.high > 0 || v.jobs[0] === 'done' || g.cycle))
    return 'Finish The Silent Ferry or reach level 5.'
  return 'ready'
}
const bond = (f) =>
  f.trust >= 4 ? 'Close friend' : f.trust >= 2 ? 'Friend' : f.replies.length ? 'Acquaintance' : 'New face'
const response = (f, n) => (f.replies.length ? n.stories[f.replies.length - 1][1 + f.replies.at(-1)][1] : '')
const nearby = (g, n) => g.town?.id === 'hearthmere' && g.town.depart == null && here(g, n.at)
const playerButtons = (choices, act, id = 0) =>
  choices
    .map(
      ([line], i) =>
        '<button class="btn" data-act="' + act + '" data-id="' + (id + i) + '">' + line + '</button>',
    )
    .join('')
function grant(g, n, f) {
  const [name, slot, key, value] = n.keepsake
  const it = G.item(g, slot, 2, G.gearTier(g, g.high, 1))
  Object.assign(it, { name, origin: 'Gift from ' + n.person + ' · Hearthmere', locked: true, requires: null })
  it.stats[key] = (it.stats[key] || 0) + value
  f.gift = it.id
  G.stash(g, it)
  remember(g, 'find', 'gift-' + it.id, 'A gift from ' + n.person, 'item', { id: it.id, name, weight: 8 })
  G.log(g, G.icons[slot], n.person + ' gave you ' + name + ' · Locked', '#ffdc8a')
}
export function talk(g, code) {
  const n = neighbors[Math.floor(code / 10)],
    i = code % 10
  if (!n || !Number.isInteger(i) || i < 0 || i >= 3 || !nearby(g, n) || chapter(g, n) !== 'ready')
    return false
  const v = ties(g)
  const f = friendship(g, n)
  const answer = n.stories[f.replies.length][i + 1]
  f.trust += answer[2]
  f.replies.push(i)
  f.visit = v.visits
  ;(v.friends ??= {})[n.at] = f
  G.log(g, 'leaf', n.person + ' · “' + answer[1] + '”', '#a3efd3')
  if (f.replies.length === 3 && f.trust >= 4 && !f.gift) grant(g, n, f)
  return true
}
export function answerOpening(g, code) {
  if (g.town?.prologue !== 'talk' || !talk(g, code)) return false
  if (g.voyage) g.voyage.solo = code === 2
  return setOut(g, code !== 2)
}
export function openingScene(g) {
  const t = g.town
  if (!t?.prologue) return ''
  const n = neighbors[0]
  if (t.prologue === 'talk') {
    const [line, ...choices] = n.stories[0]
    return (
      '<div class="roadcard plate offer firstLight questPaper"><div class="letterHeading">' + likeness(n.person) + '<div><div class="eyebrow">Hearthmere ferry</div><h3>Nell</h3></div></div><p>“' +
      line +
      '”</p><div class="replies">' +
      playerButtons(choices, 'hearthAnswer') +
      '</div></div>'
    )
  }
  const reply = response(friendship(g, n), n)
  return (
    '<div class="plate hearthCaption"><b>' +
    (t.prologue === 'gate' ? 'Hearthmere' : 'Nell · Ferrymaster') +
    '</b><span>' +
    (t.prologue === 'gate'
      ? 'The north ferry vanished three nights ago. This morning a letter floated upstream.'
      : reply
        ? '“' + reply + '”'
        : '“Find Mira by the ford. A postrunner’s gone missing.”') +
    '</span></div>'
  )
}
export function greeting(g, n, f) {
  if (n.at==='localJob' && !g.cycle && g.voyage?.seen===3) return 'Ada still wakes me at dawn. She wants someone to watch her sail past the dock, just once.'
  if (n.at==='localJob' && g.cycle) return 'Ada’s safe. She says to follow the blue lights through the fen.'
  if (n.at==='localJob' && g.voyage?.seen===1) return g.voyage.signal ? 'I ring the bell three times every hour. No answer yet.' : 'I flash the lamp three times every hour. No answer yet.'
  if (n.at==='localJob' && g.voyage?.signal!=null) return g.voyage.signal
    ? 'Three strokes. I can hear the answer under the water.'
    : 'Three flashes. I saw Ada answer at the bend.'
  if (n.at === 'localJob' && (g.quests[0] === 'done' || g.firstJourney?.pip))
    return 'Pip’s been using my lamp to read his letters.'
  if (n.at === 'localJob' && g.quests[0] === 'declined')
    return 'Mira’s still at the ford. She hasn’t given up.'
  if (n.at === 'shop' && g.bag.length === packCapacity)
    return 'Set your pack down. I can hear the buckles begging for mercy.'
  if (n.at === 'forge' && ties(g).jobs[0] === 'done') return 'Hear the ferry? That’s my favorite sound.'
  if (n.at === 'brew' && ties(g).jobs[1] === 'done')
    return 'Fen told me the willow is home to a whole family.'
  if (f.replies.length === 1) {
    const memories = {
      localJob: [
        'The little lamp is still burning, just as you asked.',
        'I’ve drawn your route on the ferry board for the others.',
        'Did you see my lantern from the woods?',
      ],
      shop: [
        'That sword story’s making the rounds again.',
        'You reminded me to check in on the baker.',
        'I found the old cart. Turns out it was holding up the roof.',
      ],
      forge: [
        'I did try a new hammer. Worse than the old one.',
        'I could use those steady hands again.',
        'Found a tuning fork in G. Care to hear it?',
      ],
      brew: [
        'Both spoons disappeared. Now I’m intrigued.',
        'This time I kept watch with a pot of strong tea.',
        'I tried skipping a day. Someone knocked politely at midnight.',
      ],
    }
    return memories[n.at][f.replies[0]]
  }
  return response(f, n)
}
export function relay(g,id) {
  const n=neighbors.find(n=>n.at===(id<2?'shop':'forge'))
  if(!nearby(g,n)||g.town.prologue||!sendNews(g,id))return false
  const f=friendship(g,n)
  f.trust++
  if(f.replies.length===3&&f.trust>=4&&!f.gift)grant(g,n,f)
  G.log(g,'leaf',n.person+' · '+news(g,n.at).reply,'#a3efd3')
  return true
}
function followUp(g,key){
  const n=news(g,key)
  if(!n)return ''
  if(n.answer!=null)return '<p class="reply">“'+n.reply+'”</p>'
  return '<details><summary>News of '+(n.id?'Torr':'Sela')+'</summary><p>“'+n.prompt+'”</p><div class="replies">'+
    playerButtons(n.options.map(o=>[o]),'relay',2*n.id)+'</div></details>'
}
export function neighborAt(g, key) {
  const index = neighbors.findIndex((n) => n.at === key)
  const n = neighbors[index]
  if (!n || !nearby(g, n) || g.town.prologue) return ''
  const f = friendship(g, n),
    state = chapter(g, n)
  const next = state === 'ready'
  const said = f.visit === ties(g).visits ? response(f, n) : greeting(g, n, f)
  const present = f.gift ? '<p class="gift">◆ ' + n.keepsake[0] + ' · Personal gift</p>' : ''
  const small = next ? '' : state === 'done' ? '' : state
  return (
    '<section class="hearthTalk"><div class="hearthRow"><b>' +
    likeness(n.person) + n.person +
    ' · ' +
    n.role +
    '</b><span>' +
    bond(f) +
    '</span></div>' +
    (said ? '<p>“' + said + '”</p>' : '') +
    present + followUp(g,key) +
    (next
      ? '<details><summary>Talk to ' +
        n.person +
        '</summary><p>“' +
        (n.at==='localJob' && (g.cycle || g.voyage?.seen===3) && f.replies.length<2 ? 'Ada’s back at the wheel. Would you sit a watch with me tonight?' : n.stories[f.replies.length][0]) +
        '”</p><div class="replies">' +
        playerButtons(n.stories[f.replies.length].slice(1), 'hearthTalk', index * 10) +
        '</div></details>'
      : '<small>' + small + '</small>') +
    '</section>'
  )
}
export function hearthJournal(g, btn) {
  if (!ties(g).unlocked) return ''
  const inside = g.town?.id === 'hearthmere'
  const free = !g.contract && !g.pendingTown && !decision(g) && g.town?.depart == null && (inside || !g.town)
  return (
    '<section class="hearthContacts"><div class="subhead">Hearthmere <span>Friends by the river</span></div>' +
    neighbors
      .map((n, i) => {
        const f = friendship(g, n),
          state = chapter(g, n)
        return (
          '<div class="hearthRow"><div><b>' +
          n.person +
          ' · ' +
          n.role +
          '</b><small>' +
          bond(f) +
          (news(g,n.at)?.options && news(g,n.at).answer==null?' · Rival news':'') +
          (state === 'done' ? '' : state === 'ready' ? ' · New conversation' : ' · ' + state) +
          '</small></div>' +
          (free ? btn('visitFriend', inside ? 'Walk over' : 'Visit', i, 'mini') : '') +
          '</div>'
        )
      })
      .join('') +
    '</section>'
  )
}
export function visitFriend(g, i) {
  const n = neighbors[i]
  if (!n || g.contract || g.pendingTown || decision(g) || !ties(g).unlocked || g.town?.depart != null)
    return false
  if (!g.town && !requestTown(g, null, 'hearthmere')) return false
  if (g.pendingTown) {
    g.pendingCounter = n.at
    return true
  }
  if (g.town?.id !== 'hearthmere') return false
  return walkToCounter(g, n.at)
}
export function playTip(g) {
  if (
    !g.firstLight?.departed ||
    g.firstLight.quiet ||
    g.idle ||
    g.town ||
    g.cycle ||
    (g.level > 4 && g.firstLight.bram !== 'ready') ||
    decision(g) ||
    !['walk', 'fight'].includes(g.phase)
  )
    return
  const seen = g.firstLight.tips
  const first = g.firstLight.compared ? -1 : g.bag.findIndex(it=>it.origin==='First find')
  const tips = [
    [
      'bram', g.firstLight.bram === 'ready' && g.phase === 'walk' && !g.trip && !g.deep && !g.contract && !g.outing && !g.pendingTown,
      'Bram’s offer', 'Your first upgrade in Hearthmere is free.', 'visitFriend', 'Visit Bram', 2,
    ],
    [
      'signet', first>=0 && g.phase==='walk',
      g.bag[first]?.name, 'Compare both ring slots. Check what you gain and what you give up.', 'bag', 'Compare', first,
    ],
    [
      'orders',
      g.policy === CLICK && (!g.kills || (g.kills===(g.firstLight.entryKills??1) && g.firstLight.introduced)),
      'The south road',
      g.manual
        ? 'Right-click or tap to move. Select an enemy to repeat basic attacks in range. Use your skills when you choose.'
        : 'Right-click or tap the ground to set a guard position. Change travel modes below the minimap.',
      'tourStart',
      'Controls',
    ],
    [
      'guard',
      g.phase === 'fight' && !g.manual && !g.kills && g.level===1,
      'Hold the line',
      'Your hero fights automatically. Pick who to target in Tactics.',
      'tactics',
      'Tactics',
    ],
    [
      'loot',
      g.bag.length >= 8 && g.phase === 'walk' && g.level<=4,
      'Pack for the road',
      'Star gear you want to keep. Sell the rest at Tess’s stall.',
      'bag',
      'Inventory',
    ],
    [
      'map',
      g.level >= 2 && g.phase === 'walk' && !g.trip && !g.deep && !g.explore.pin && !g.contract && g.policy!==CLICK && !g.firstLight.pinUsed && g.level<=4,
      'Choose a destination',
      'Open the map and pin a spot to send your hero there.',
      'map',
      'World map',
    ],
    [
      'hearth',
      g.level >= 3 && g.phase === 'walk' && !g.trip && !g.deep && !g.firstLight.bram && g.level<=4,
      'Come back for supper',
      'Nell’s back at the ferry. Drop in when you’re in town.',
      'quests',
      'Quests',
    ],
    [
      'road',
      g.policy !== CLICK && (!g.kills || (g.kills===(g.firstLight.entryKills??1) && g.firstLight.introduced)) && g.phase === 'walk',
      g.explore.pin ? 'The south road' : 'Beyond the gate',
      g.explore.pin?.label === 'Mira · Find Pip'
        ? 'Nell marked Mira’s ford. Clear the pin to wander instead.'
        : 'Your hero will explore. Pin a spot on the map to steer.',
      'map',
      'Map',
    ],
  ]
  // Let a hint finish. If its action stops making sense, give the field
  // some breathing room before offering another one.
  if(g.firstLight.introduced && g.phase==='fight')return
  const active = tips.find(([key,ok])=>ok && seen[key]!=null && seen[key]+8>g.seconds)
  if (active) return active
  const latest = Math.max(-Infinity, ...Object.values(seen))
  const tip = tips.find(([key,ok])=>ok && seen[key]==null)
  if (!tip || (latest+20>g.seconds && !['bram','signet'].includes(tip[0]))) return
  seen[tip[0]]=g.seconds
  return tip
}
