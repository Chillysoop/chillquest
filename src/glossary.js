// The first spelling appears in the book. The others are words a player
// might see on a card or type into search. No encounter or item spoilers.
// prettier-ignore
const topics = {
  Stats: [
    ['Attack|Attack power|Base attack|ATK', 'The starting number for damage. With 20 Attack, a skill that deals 150% starts at 30 damage.'],
    ['Attack interval', 'Seconds between basic attacks. A shorter interval means more hits.'],
    ['Armor|Armour|DEF', 'Reduces the damage you take from each hit. Each extra point helps a little less than the last.'],
    ['Armor reduction', 'The share of incoming damage your armor stops. At 20%, a hit worth 50 loses 10 damage.'],
    ['Basic attack|Basic attacks|Basic hit|Basic hits', 'Your first skill. Your hero keeps it equipped, even when you change the rest of the skill bar.'],
    ['Cooldown|Cooldowns|CD', 'The wait before you can use a skill again. The number on its icon counts down in seconds.'],
    ['Cooldown recovery', 'Speeds up the timer on your three extra skills. At +25%, a 5-second cooldown takes 4 seconds.'],
    ['Crit chance|Crit|Critical chance|Critical strike chance|Critical hit chance', 'How often a hit can deal critical damage. At 20%, expect about one in five hits over time.'],
    ['Crit damage|Critical damage|Bonus crit damage', 'A critical hit normally deals twice the damage. +30% crit damage raises that to 2.3 times.'],
    ['Critical hit|Crits|Critical hits|Critical strike', 'A particularly hard hit. Look for yellow damage numbers. A critical hit can also shatter a Chilled enemy.'],
    ['Direct hit|Direct hits|Direct damage|Direct kill', 'Damage from a strike or spell as it lands. Poison, burning ground and other lingering effects count separately.'],
    ['Damage over time|DoT|Tick|Ticks', 'Damage that repeats after the first hit. Each repeat is a tick.'],
    ['Fire and storm skills|Fire & storm skills|Fire & storm skill damage|Spell power', 'Boosts damage from your fire and lightning skills. Basic attacks use their own bonuses.'],
    ['Haste|Attack speed|Strike speed', 'Makes basic attacks faster. Use cooldown recovery to cast other skills more often.'],
    ['Base attack rate|Attack rate|Weapon speed', 'How fast a weapon swings or fires. At 80%, it lands four hits in the time a 100% weapon lands five.'],
    ['Health|HP|Max HP|Max health|Maximum health|Health points', 'The red bar shows your current health. Your hero falls when it reaches zero.'],
    ['Life steal|Leech|Life leech', 'Dealing damage restores some health, up to 10% of your maximum health each second.'],
    ['Reach|Melee range', 'How close your hero must get to land a basic attack. A longer reach lets you keep more distance.'],
    ['Resistance|Resistances|Fire resist|Frost resist|Storm resist|Fire resistance|Frost resistance|Storm resistance', 'Reduces damage from that element. Each resistance tops out at 75%.'],
    ['Ward|Wards|Shield|Shields|Shielded', 'A temporary shield. It takes damage before your health does and disappears when it breaks or runs out of time.'],
    ['Ward strength|Shield strength', 'Increases how much damage a ward can absorb.'],
    ['XP|Experience|Experience points', 'Earn experience in battle and on quests. Fill the bar beneath your health to gain a level.'],
  ],
  Skills: [
    ['Skill point|Skill points', 'Spend one in Skills to learn an ability or improve one you know. Training also adds base attack and health.'],
    ['Skill wish list', 'Pick up to three skills for automatic training to learn first. Save the list with your tactics preset.'],
    ['Skill tree|Skill trees|Branch|Branches', 'Learn a skill, choose a branch, then take one of its two upgrades. You can refund it to try another route.'],
    ['Skill rank|Skill ranks', 'Once you finish a branch, spend up to five more points to strengthen that skill.'],
    ['Passive point|Passive points|Passive talent|Passive talents|Passives', 'A lasting bonus that needs no button or skill slot. You earn a separate point every two levels.'],
    ['Class mastery|Class masteries|Mastery|Masteries|Mastery school', 'At level 5, pick one of two paths for your class. Each gives up one strength for another. You can switch between fights.'],
    ['Capstone|Capstones', 'At level 9, pick one of two extra powers for your class mastery. Switching schools clears the choice.'],
    ['Trait|Traits', 'A choice between two bonuses at certain levels. Check the tradeoff before picking one.'],
    ['Rune|Runes|Skill rune|Skill runes', 'An extra effect you can learn for a skill. For example, a rune can make each basic hit poison its target.'],
    ['Refund tree|Refund|Refunds', 'Undo the points spent on a skill so you can spend them elsewhere. You lose its upgrades too.'],
    ['Loadout|Loadouts', 'A saved combination of gear, skills and tactics. Keep the items you want to wear again.'],
    ['Synergies|Synergy', 'Combinations that make your skills and gear work together. Try putting poison on a foe before hitting it with fire.'],
    ['Specialization|Specializations|Specialized reaction', 'Choose how a skill or reaction works. One version might hit a single foe harder while another hits a group.'],
  ],
  Effects: [
    ['Mark|Marks|Marked|Ailment|Ailments', 'A temporary effect on an enemy. Bleed, Venom, Chilled and Void can each set up a reaction.'],
    ['Stack|Stacks|Stacking', 'Several copies of the same effect at once. Two doses of poison deal twice the damage of one.'],
    ['Bleed|Bleeding|Bleed damage|Cuts', 'A cut hurts once a second for 3 seconds. Each hero can keep up to three cuts on one enemy.'],
    ['Venom|Venom damage|Poison|Poisoned|Poisons|Venom doses', 'Poison hurts once a second for 4 seconds. Each hero can keep up to three doses on one enemy.'],
    ['Void|Void seal|Void seals|Void damage', 'A seal that bursts after 3 seconds. A direct fire or storm hit can set it off sooner.'],
    ['Chilled|Chills', 'Slows an enemy’s movement and attacks for 3 seconds. A fire spell or critical hit can shatter it.'],
    ['Fire|Fire damage|Fire spell|Fire spells', 'Strong against storm foes. A fire skill can ignite oil or set off poison on an enemy.'],
    ['Frost|Frost damage', 'Strong against fire foes. A frost damage bonus and the Chilled status are separate.'],
    ['Storm|Storm damage|Lightning|Lightning damage', 'Strong against frost foes. A storm skill can charge water or trigger a reaction on a bleeding enemy.'],
    ['Elemental damage|Elemental bonuses|Elements', 'Fire beats storm, storm beats frost, and frost beats fire. Matching bonuses also add damage to basic hits.'],
    ['Reaction|Reactions', 'An extra effect when attacks combine. For example, hit a poisoned foe with a fire skill to cause an explosion.'],
    ['Flashover', 'A fire hit burns away poison to cause an explosion. More doses make a bigger hit.'],
    ['Red lightning', 'A storm hit spends the enemy’s cuts to shock it and a nearby foe.'],
    ['Shatter|Shattering', 'A fire spell or critical hit shatters a Chilled enemy and deals extra frost damage.'],
    ['Collapse', 'A fire or storm hit sets off a Void seal. Other marks on that enemy make the blast stronger.'],
    ['Fever', 'Bleed and Venom both deal more damage while they overlap on the same enemy.'],
    ['Oil|Burning oil', 'A fire attack can set a slick alight. Burning oil hurts anyone standing in it, including your hero.'],
    ['Water|Charged water', 'Lightning can charge a pool. Move out of the sparks or push enemies into them. Both sides can get hurt.'],
    ['Stun|Stuns|Stunned', 'Stops an enemy from moving or attacking for a short time. Try pushing it into a wall.'],
    ['Area of effect|AoE|Blast radius', 'An attack that can hit several targets in a space. Its radius measures from the center to the edge.'],
  ],
  Tactics: [
    ['Highest threat', 'An Auto targeting option. Heroes weigh incoming attacks, enemy support, distance and whether they can finish a target.'],
    ['Chill mode', 'Your hero travels and fights. You choose skills, equipment and quests. Change these defaults in Settings.'],
    ['Idle mode|Idle', 'Your hero handles skills, gear and trade at the speed you select in the upper right. Lock items you want to keep.'],
    ['Active mode', 'You control movement and combat. Right-click the ground to move, left-click a target and press 1 to attack.'],
    ['Auto combat|Auto cast', 'Your hero chooses targets and uses skills according to your tactics. You can give movement orders separately.'],
    ['Manual combat|Manual', 'Basic attacks repeat against the selected enemy in range. You control movement, dodges and skills. Clear the target to stop.'],
    ['Battle stance|Stance|Stances', 'How much risk your hero takes in battle. It affects attack speed, positioning and how hard incoming hits land.'],
    ['Aggressive', 'Attack faster and take more damage. Useful if you can finish a fight quickly.'],
    ['Balanced', 'Attack at normal speed and take less damage from hits. A good start when facing a new enemy.'],
    ['Evasive', 'Attack more slowly and leave more room to dodge. Useful against attacks with a long warning.'],
    ['Target priority|Priority target', 'How Auto picks a foe. Healers first, for example, can stop a group from recovering.'],
    ['Crowd control', 'Moves that stop, slow or displace enemies. Try using Push to interrupt an attack or slow enemies with frost.'],
    ['Matching terrain', 'Wait until your target stands in oil for a fire skill or in water for a storm skill.'],
    ['Incoming heavy hit|Heavy hit', 'An enemy is winding up a dangerous attack. Use this rule to save a shield for the warning.'],
    ['Preset|Presets|Tactics preset', 'A saved plan for combat. You can give your hero a different plan for a crowd or a boss.'],
    ['Combat sequence|Sequence|Sequences', 'A list of moves to try in order. Run it at the start of a fight or repeat it.'],
    ['Reaction ready', 'Wait until the target carries a mark that this skill can use. For fire, that can mean waiting for Venom.'],
    ['Specialized reaction ready', 'Wait for a mark that can trigger a reaction you chose a specialization for.'],
    ['Combat weight|Gear weight', 'Only your weapon, chest armor and boots count. Light (0–5) gets Dash and Blink back sooner. Heavy (7–9) shoves harder and resists knockback. Medium (6) is neutral. Travel speed stays the same.'],
    ['Body collision|Body collisions', 'A foe knocked into another can send it skidding. Light enemies slide farther. A shield bearer or a boss can stop the chain.'],
    ['Mobility|Movement skill', 'At level 2, choose Dash or Blink for movement and Push or Pull to control enemies.'],
    ['Footwork|Strafing', 'How your hero moves between attacks, such as circling a group or holding ground.'],
    ['Kite|Kiting', 'Attack while backing away so a close-range enemy has to chase you.'],
    ['Dash', 'Rush through enemies to make them bleed. In heavy gear, you also bump ordinary foes aside.'],
    ['Blink', 'Teleport a short distance and chill enemies near the spot you left.'],
    ['Push|Knockback', 'Drive foes back. A wall stuns them. A body collision can send a second foe sliding.'],
    ['Pull', 'Drag one enemy into reach and interrupt its attack. Guardians resist being moved.'],
    ['Interrupt|Interrupts|Interrupting', 'Stop an enemy before it finishes an attack. Push or Pull can break a cast.'],
    ['Elite|Elites|Elite enemies', 'A stronger foe with a special move or defense. Look above its health bar for a weakness.'],
    ['Guardian|Guardians', 'A powerful enemy guarding the route. Push and Pull have little effect, so keep a movement skill ready to dodge.'],
    ['Battle plans', 'Preparation for a rematch. Against that patrol, you deal 30% more damage and take 25% less.'],
    ['Outrider|Outriders', 'A scout a guardian can send after you retreat. Defeat the scout to take the patrol’s battle plans.'],
    ['Exposed|Expose|Exposed elites', 'An enemy’s defense is open. Hit it now for extra damage.'],
    ['Nemesis|Nemeses', 'A rival captain who can escape and return prepared for the damage you used before.'],
    ['Lantern bearer|Lantern bearers', 'A support enemy that protects its allies. Stun it or defeat it to remove that protection.'],
    ['Mender|Menders|Healers', 'An enemy that heals others. Target it early if the group keeps recovering.'],
    ['Potion threshold|Potion below|Auto potion', 'The health level at which your hero drinks a potion automatically, if one is available.'],
  ],
  Loot: [
    ['Rarity|Rare|Epic|Mythic|Fine|Common', 'An item’s quality. Rarer gear can carry more bonuses, but check how they fit your build.'],
    ['Item tier|Tier', 'The starting strength of an item. Higher tiers can have stronger stats at the same rarity.'],
    ['Gear score|Score', 'A rough estimate of an item’s value to your hero. Check special effects before replacing a favorite.'],
    ['Roll|Rolls|Stat roll', 'The number an item gets for a bonus. Two similar rings can have different values.'],
    ['Greater roll|Greater rolls', 'A bonus above the usual maximum for that item. Look for a star beside its value.'],
    ['Affix|Affixes|Prefix|Suffix', 'A bonus that comes with an item’s name. A prefix comes before the base name, a suffix after it.'],
    ['Legendary power|Legendary|Relic power|Relic powers|Relic|Relics', 'A named effect on a special item. It can change what a skill does or how your hero fights.'],
    ['Maker|Makers|Tidewheel|Embersteel|Nightglass', 'The workshop that made the item. Tidewheel builds charges, Embersteel adds a fire hit and Nightglass recovers quickly.'],
    ['Trigger|Relay|Spindle|Prism|Fang|Lodestone', 'This part decides which hits can activate an item’s bonus. Check the line beneath the maker for the exact condition.'],
    ['Charge', 'Each qualifying hit fills the counter. When it fills, the bonus activates and the counter resets.'],
    ['Equipment set|Equipment sets|Set bonus|Set bonuses|Set pieces', 'Wear two or four different pieces from the same set for extra bonuses. Matching rings count once.'],
    ['Infusion|Infusions|Ember|Rime|Tempest|Briar|Eclipse|Thorn', 'An effect that goes off every fifth basic attack, or every third on some Mythics. Copies of the same infusion trigger only once per swing.'],
    ['Smart Loot', 'New gear fits your class. Its bonuses can support skills you haven’t learned or equipped.'],
    ['Loot hunt|Loot hunts|Hunt points', 'At level 4, pick a gear slot for your class. Every 20 points earns a matching Rare or better. If Idle chooses a slot after all slots are filled, only elites, bosses and outriders grant points.'],
    ['Loot pin|Loot pins|Pin effect', 'Mark gear you want to keep. Matching items stay visible even with filters and are safe from automatic sales.'],
    ['Loot filter|Loot filters', 'Hides items and alerts that do not match your rules. Your hero still picks everything up.'],
    ['Held loot|Overflow|Held items', 'Extra finds wait here when your backpack is full. Make room to move them into your pack.'],
    ['Town chest|Town vault|Stash', 'All towns in this campaign share your stored items. Keep spare equipment here for a different build. Items stay in this campaign.'],
    ['Locked item|Locked items|Lock items', 'Star equipment to protect it from selling, crafting and automatic swaps. Unlock it before making changes.'],
    ['Power inactive|Dormant', 'This effect needs a skill or another bonus you lack. The rest of the item still works.'],
    ['Signature gear|Signature pieces|Signature item', 'Special equipment tied to a boss. Its power stays with the item.'],
  ],
  Forge: [
    ['Upgrade|Upgrades', 'Pay gold and crystals to improve an item’s main stats safely. An item can reach rank 5.'],
    ['Reforge|Reforging|Reforged|Replace bonus', 'Swap one bonus for another. Once you choose the prefix or suffix, future changes stay on that side.'],
    ['Temper|Tempering|Temper rank', 'Risk materials for a stronger bonus. A failed attempt can cost a temper rank. Check the preview before spending.'],
    ['Salvage|Salvaging', 'Break an item down for crystals. Salvaging certain legendary items also teaches you a recipe.'],
    ['Component|Components|Socket|Socketed', 'Fit a component into worn gear for a stat bonus. A forge can recover it so you can use it again.'],
    ['Imprint|Imprinting|Imprinted', 'Replace the suffix on eligible Rare gear with a relic power you learned. The gear must fit the same slot.'],
    ['Transfer roll|Roll transfer', 'Move one strong bonus onto an equipped relic. The donor item is destroyed, so check the preview first.'],
    ['Armor fit|Armor fitting', 'At a forge, change the weight of your equipped chest piece or boots for free. The change stays with that item. Its stats stay the same.'],
    ['Runesmith|Inscription|Inscriptions|Star ore', 'Spend star ore at a forge to carve a stat bonus or special effect into gear.'],
    ['Crystals|Crystal', 'A crafting material used at forges. Salvage unwanted equipment for more.'],
  ],
  Travel: [
    ['Wander|Wandering', 'Follow clues and sometimes leave the road. Choose a preference to influence what catches your hero’s eye.'],
    ['Direct travel|Direct route|Direct', 'Stay near the main road and favor travelers and signs. A map pin can override this route.'],
    ['Curious', 'When wandering, your hero tries unfamiliar paths and learns which ones lead to discoveries.'],
    ['Prospector', 'When wandering, look for treasure in clearings and along faint paths.'],
    ['Delver', 'When wandering, check side paths and head for caves and dungeons once you spot them.'],
    ['Cautious', 'When wandering, stay closer to the road and look for towns.'],
    ['Explore all', 'Return to untried paths and check side branches. Secrets far from the trail can still go unseen.'],
    ['Click to move', 'Send your hero to a spot and hold it. With Auto on, the hero fights nearby enemies and returns to the spot.'],
    ['Map pin|Map pins', 'A destination you mark on the map. After arrival your hero resumes exploring unless Click to move is on.'],
    ['Detour|Detours', 'A short trip away from the current route, for example to help a caravan. Your hero resumes the route afterward.'],
    ['Waypoint|Waypoints', 'A travel point in town. It can take you to other towns and road stones that you have discovered.'],
    ['Road stone|Road stones', 'A wilderness landmark. Walk up to light it and unlock a travel destination from town.'],
    ['Town portal', 'A shortcut to a town you have discovered. You can request one during a fight and travel once the fight ends.'],
    ['Return portal', 'In town, this takes you back to the trail. In a dungeon, defeating the boss opens a way to the entrance or a town.'],
    ['Retreat|Retreating|Regroup', 'Your hero backs away from a dangerous fight. Rest, upgrade or try a different route before returning.'],
    ['World seed|Seed', 'A number that recreates the same landscape in a new campaign. Loot can still differ.'],
    ['Standing|Reputation', 'How much a faction trusts you. Helping its people can open up new jobs and rewards.'],
    ['Contract|Contracts', 'An optional job with a goal and a reward. Check Quests to see what remains.'],
    ['Bounty|Bounties', 'A reward for hunting a particular enemy. Follow the lead in Quests to track it down.'],
    ['Vault|Vaults', 'A treasure room on a dungeon floor. Beating the boss lets you leave, but the vault may still be worth finding.'],
  ],
}

const terms = [],
  names = new Map()
for (const [topic, rows] of Object.entries(topics)) {
  for (const [words, meaning] of rows) {
    const [name, ...also] = words.split('|')
    const term = {
      id: terms.length,
      name,
      topic,
      meaning,
      words: words.toLowerCase(),
      text: meaning.toLowerCase(),
    }
    terms.push(term)
    for (const word of [name, ...also]) names.set(word.toLowerCase(), term)
  }
}
const alternatives = [...names.keys()].sort((a, b) => b.length - a.length).join('|')
const phrase = new RegExp('\\b(?:' + alternatives + ')\\b', 'gi')
const book =
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M2 5Q7 3 12 6Q17 3 22 5V19Q17 17 12 20Q7 17 2 19ZM12 6V20"/><path d="M5 9L9 10M5 12L9 13M15 10L19 9M15 13L19 12"/></svg>'
let library,
  popup,
  anchor,
  pinned,
  installed = false,
  nearby = [],
  filter
const target = (el) => el?.closest?.('.cqWord')
const panel = () => document.querySelector('#veil:not([hidden]) #panel')
export const glossaryOpen = () => !!library?.open

export function hideHint() {
  if (!anchor) return
  anchor.removeAttribute('aria-describedby')
  anchor.removeAttribute('data-show')
  anchor = null
  pinned = false
  popup.hidden = true
}

function hint(el, sticky = false) {
  if (!el || glossaryOpen() || el.closest('[inert]')) return
  const term = terms[el.dataset.term]
  if (!term) return
  if (anchor === el && pinned && !sticky) return
  hideHint()
  anchor = el
  pinned = sticky
  el.setAttribute('aria-describedby', 'cqDefinition')
  el.setAttribute('data-show', '')
  popup.firstElementChild.textContent = term.name
  popup.lastElementChild.textContent = term.meaning
  popup.hidden = false
  const box = el.getBoundingClientRect()
  const w = popup.offsetWidth,
    h = popup.offsetHeight
  const above = box.top - h - 9
  popup.style.left = Math.max(9, Math.min(innerWidth - w - 9, box.left + (box.width - w) / 2)) + 'px'
  popup.style.top = Math.max(9, Math.min(innerHeight - h - 9, above >= 9 ? above : box.bottom + 9)) + 'px'
}

function toggleHint(el) {
  if (anchor === el && pinned) hideHint()
  else hint(el, true)
}

// Annotate prose only. Existing HTML, pictures, labels and form state stay
// intact. Disabled skill descriptions can show hints without becoming controls.
const ignore = [
  'option,select,input,textarea,script,style,svg,canvas,kbd,summary,h3,[hidden],[contenteditable]',
  '.cqWord,.chip,.controlNote,.topline,.history,.rollHead strong,.itemrow strong,.capcard b',
  '.hearthTalk,.hearthRow,.firstLight,.hearthContacts,.heroHeading,.slotName,.itemOrigin,.overview strong',
  '.rollLine > span,.ruleLine > div,.compare,.trophyOrigin',
].join(',')
const copy = [
  'p,small,.subhead,.footline,.footnote,.detail,.soft,.gift,.roadcard',
  '.numberRow,.statline,.runeStats,.rollLine,.additions,.beyond,.pairStats,.gearInfo,.itemrow,.infusionLine',
  '.runePower,.training,.overview,.powerLink,.runeRow,.buildChain',
  '.moveNote,.motionHeader,.strideChoice,.reactCard,.hazard,.trait,.weightSummary,.weightSwap,.pieceWeight,.weightForge',
].join(',')
const passiveDescriptions = '.treeNode:disabled > span,.capcard:disabled,.runeCard:disabled .runeName small'
function meaningful(word, line, at, parent) {
  if (
    word === 'chill' &&
    /\bchill(?: mode| ·| preset|$)/i.test(line.trim()) &&
    !parent.closest('.runePower,.runeRow,.gearInfo,.infusionLine,.runeStats,.reactCard')
  )
    return false
  if (word === 'standing' && /standing (?:in|on|stones|order)/i.test(line)) return false
  if (word === 'direct' && !/^Direct(?:$|\s+(?:favors|before|mode|for)\b|\s*[·,])/u.test(line.slice(at)))
    return false
  if (
    ['ember', 'rime', 'tempest', 'briar', 'eclipse', 'thorn'].includes(word) &&
    !parent.closest('.infusionLine,.worldFinds,.lootLead')
  )
    return false
  if (
    ['fang', 'relay', 'spindle', 'prism', 'lodestone', 'charge', 'trigger'].includes(word) &&
    !parent.closest('.giftLine,.itemtext')
  )
    return false
  if (word === 'upgrade' && !parent.closest('.smithSteps,.smithPreview,.detail')) return false
  if (word === 'mark' && /mark (?:your|a |the |this |it )/i.test(line)) return false
  if (word === 'branch' && /road|trail/i.test(line)) return false
  if (word === 'attack' && !/^attack$/i.test(line.trim()) && !/[%\d+]\s*$/i.test(line.slice(0, at)))
    return false
  if ((word === 'hp' || word === 'xp' || word === 'cd') && line.slice(at, at + 2) !== word.toUpperCase())
    return false
  return true
}
function annotate(root, seen = new Set()) {
  if (!root) return
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const changes = []
  while (walker.nextNode()) {
    const node = walker.currentNode
    const parent = node.parentElement
    const line = node.nodeValue
    if (!line.trim() || parent.closest(ignore)) continue
    const passive = !!parent.closest(passiveDescriptions)
    if (!passive && (parent.closest('button,[role=button],label,a,[data-act]') || !parent.closest(copy)))
      continue
    const fragment = document.createDocumentFragment()
    const used = new Set()
    let end = 0
    for (const match of line.matchAll(phrase)) {
      const key = match[0].toLowerCase()
      const term = names.get(key)
      if (used.has(term) || !meaningful(key, line, match.index, parent)) continue
      const always = parent.closest(
        '.statline,.numberRow,.rollLine,.runeStats,.treeNode,.gearInfo,.infusionLine',
      )
      if (!always && seen.has(term)) continue
      const word = document.createElement('abbr')
      word.className = 'cqWord'
      word.textContent = match[0]
      word.dataset.term = term.id
      if (!passive) {
        word.tabIndex = 0
        word.setAttribute('role', 'button')
        word.setAttribute('aria-label', match[0] + ' definition')
      }
      fragment.append(line.slice(end, match.index), word)
      used.add(term)
      if (!passive) seen.add(term)
      end = match.index + match[0].length
      if (used.size === 2 && !parent.closest('.additions,.itemtext,.moveNote')) break
    }
    if (!end) continue
    fragment.append(line.slice(end))
    // Keep a direct text node a single layout item inside grid and flex rows.
    const run = document.createElement('cq-phrase')
    run.append(fragment)
    changes.push([node, run])
    if (changes.length >= 52) break
  }
  for (const [node, run] of changes) node.replaceWith(run)
}

function visibleTerms() {
  const hits = new Set()
  const root = panel() || document.querySelector('#overlay')
  if (!root) return []
  const add = (line) => {
    for (const m of line.matchAll(phrase)) {
      const key = m[0].toLowerCase()
      if (meaningful(key, line, m.index, root)) hits.add(names.get(key))
    }
  }
  for (const word of root.querySelectorAll('.cqWord')) {
    if (!word.closest('[hidden],details:not([open])') && word.getClientRects().length)
      hits.add(terms[word.dataset.term])
  }
  // Include selected rules and action labels in the book without intercepting
  // the original click or inserting interactive elements into controls.
  for (const item of root.querySelectorAll(
    'button,select,label,.topline > div:first-child,.notice,.zone,.name',
  )) {
    if (item.closest('[hidden],details:not([open]),.cqBookButton') || !item.getClientRects().length) continue
    if (item.matches('select')) add(item.selectedOptions[0]?.textContent || '')
    else if (item.matches('label')) {
      for (const part of item.childNodes) if (part.nodeType === 3) add(part.textContent)
    } else add(item.textContent)
  }
  if (!panel()) {
    add('HP XP Map pin Battle stance Potion threshold')
    add(root.querySelector('#combat[aria-checked=true]') ? 'Manual combat' : 'Auto combat')
  }
  return [...hits]
}

function buildDialog() {
  const dialog = document.createElement('dialog')
  dialog.id = 'cqGlossary'
  dialog.setAttribute('aria-labelledby', 'cqGlossaryTitle')
  dialog.innerHTML =
    '<div class="cqTitle">' +
    book +
    '<h2 id="cqGlossaryTitle">Glossary</h2><button class="cqClose" type="button" aria-label="Close glossary">×</button></div>' +
    '<div class="cqTools"><label class="cqSearch"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="10" cy="10" r="6.5"/><path d="M15 15 21 21"/></svg><input type="search" aria-label="Search all terms" placeholder="Search all terms" spellcheck="false" autocomplete="off" maxlength="80" autofocus></label>' +
    '<div class="cqTabs" role="group" aria-label="Filter definitions"></div></div>' +
    '<div id="cqRows" tabindex="0" aria-label="Definitions"></div><div class="cqEnd"><span role="status"></span><span>Hover or tap dotted words for a definition.</span></div>'
  document.body.append(dialog)
  dialog.querySelector('.cqClose').onclick = () => dialog.close()
  const input = dialog.querySelector('input')
  input.oninput = () => {
    filter = 'All'
    showResults()
  }
  dialog.querySelector('.cqTabs').addEventListener('click', (e) => {
    if (!e.target.dataset.topic) return
    filter = e.target.dataset.topic
    input.value = ''
    showResults()
  })
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const b = dialog.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close()
  }
  return dialog
}

function showResults() {
  const q = library.querySelector('input').value.toLowerCase().trim()
  for (const b of library.querySelectorAll('.cqTabs button'))
    b.setAttribute('aria-pressed', String(b.dataset.topic === filter))
  const scoring = (t) => (!q ? 0 : t.words.split('|').includes(q) ? 0 : t.words.includes(q) ? 1 : 2)
  const list = (filter === 'On screen' ? nearby : terms)
    .filter(
      (t) =>
        (filter === 'All' || filter === 'On screen' || filter === t.topic) &&
        (!q || q.split(/\s+/).every((word) => t.words.includes(word) || t.text.includes(word))),
    )
    .sort((a, b) => scoring(a) - scoring(b) || a.name.localeCompare(b.name))
  const rows = library.querySelector('#cqRows')
  // Results only use fixed, authored text. Search input never goes into HTML.
  rows.innerHTML = list.length
    ? '<dl>' +
      list.map((t) => '<div><dt>' + t.name + '</dt><dd>' + t.meaning + '</dd></div>').join('') +
      '</dl>'
    : '<div class="cqEmpty">No matches. Try a shorter word.</div>'
  rows.scrollTop = 0
  library.querySelector('[role=status]').textContent = list.length + (list.length === 1 ? ' term' : ' terms')
}

export function showGlossary() {
  if (glossaryOpen() || document.querySelector('#opening[open]')) return
  hideHint()
  document.getElementById('tip')?.classList.remove('show')
  library ??= buildDialog()
  nearby = visibleTerms()
  const tabs = [...(nearby.length ? ['On screen'] : []), 'All', ...Object.keys(topics)]
  filter = tabs[0]
  library.querySelector('.cqTabs').innerHTML = tabs
    .map((t) => '<button type="button" data-topic="' + t + '">' + t + '</button>')
    .join('')
  const input = library.querySelector('input')
  input.value = ''
  // Avoid popping up a software keyboard until a touch player taps Search.
  const touch = matchMedia('(pointer: coarse)').matches
  input.autofocus = !touch
  showResults()
  library.showModal()
  if (!touch) input.focus()
}

function install() {
  document.addEventListener('click',e=>{if(anchor && !anchor.contains(e.target))hideHint()},true)
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&anchor){hideHint();e.preventDefault();e.stopImmediatePropagation()}
  },true)
  if (installed) return
  installed = true
  popup = document.createElement('div')
  popup.id = 'cqDefinition'
  popup.setAttribute('role', 'tooltip')
  popup.hidden = true
  popup.innerHTML = '<strong></strong><div></div>'
  document.body.append(popup)
  document.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType === 'touch' || pinned) return
      const el = target(e.target)
      if (el && el !== anchor) hint(el)
    },
    true,
  )
  document.addEventListener(
    'pointerout',
    (e) => {
      if (!anchor || pinned || e.pointerType === 'touch') return
      if (target(e.target) === anchor && target(e.relatedTarget) !== anchor) hideHint()
    },
    true,
  )
  document.addEventListener('focusin', (e) => {
    const el = target(e.target)
    if (el && el.tabIndex === 0 && !pinned) hint(el)
  })
  document.addEventListener('focusout', (e) => {
    if (anchor && target(e.target) === anchor) hideHint()
  })
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (anchor && target(e.target) !== anchor) hideHint()
      const el = target(e.target)
      if (el && el.tabIndex < 0 && e.pointerType === 'touch') toggleHint(el)
    },
    true,
  )
  document.addEventListener(
    'click',
    (e) => {
      const el = target(e.target)
      if (el && el.tabIndex === 0) toggleHint(el)
    },
    true,
  )
  document.addEventListener(
    'keydown',
    (e) => {
      if (glossaryOpen()) {
        e.stopPropagation()
        if (e.key === 'Escape') {
          e.preventDefault()
          library.close()
        }
        return
      }
      if (document.querySelector('#opening[open]')) return
      const el = target(e.target)
      if (e.key === 'Escape' && anchor && (pinned || el)) {
        e.preventDefault()
        e.stopPropagation()
        hideHint()
        return
      }
      if (el && el.tabIndex === 0 && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        e.stopPropagation()
        if (!e.repeat) toggleHint(el)
        return
      }
      if (e.key === 'Escape') hideHint()
      if (
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.repeat ||
        e.key.toLowerCase() !== 'g' ||
        e.target.closest?.('input,select,textarea,[contenteditable]')
      )
        return
      e.preventDefault()
      e.stopPropagation()
      showGlossary()
    },
    true,
  )
  document.addEventListener('scroll', hideHint, true)
  window.addEventListener('resize', hideHint)
  window.addEventListener('blur', hideHint)
  const veil = document.getElementById('veil')
  if (veil) new MutationObserver(hideHint).observe(veil, { attributes: true, attributeFilter: ['hidden'] })
  for (const id of ['status', 'tour']) {
    const box = document.getElementById(id)
    if (!box) continue
    new MutationObserver(() => {
      if (anchor && !anchor.isConnected) hideHint()
      if (box.hidden || (!box.classList.contains('waiting') && id === 'status')) return
      if (id === 'tour') annotate(box.querySelector('p'))
      else annotate(box)
    }).observe(box, { childList: true })
  }
}

export function addGlossary(el) {
  install()
  if (!el) return
  hideHint()
  const close = el.querySelector('.topline .dismiss')
  if (close && !el.querySelector('.cqBookButton,[data-act=glossary]')) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'cqBookButton'
    button.setAttribute('aria-label', 'Glossary')
    button.setAttribute('aria-haspopup', 'dialog')
    button.title = 'Glossary · G'
    button.innerHTML = book + '<span>Glossary</span>'
    button.addEventListener('click', showGlossary)
    close.before(button)
  }
  annotate(el.querySelector('.inner'))
}
