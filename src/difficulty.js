// Save IDs are stable. Row 2 is the old Eclipse multiplier, needed to
// rescale previously scouted enemies without resetting their injuries.
export const MEDIUM=0, HARD=1, EASY=3
export const tiers = [
  ['Medium', 1, 1, 1],
  ['Hard', 1.94, 1.58, 1.55],
  ['Eclipse', 1.94, 1.58, 2.3],
  ['Easy', .64, .5, 1],
]
export const playable=[EASY,MEDIUM,HARD]

export const guidance = {
  [EASY]:'Gain up to 30% more attack and health as you level, plus extra armor.',
  [MEDIUM]:'Keep your gear and skills up to date. Adjust tactics when a fight gets tough.',
  [HARD]:'Combine skills, forge upgrades and tune your tactics. Break guards by varying damage types.',
}
export const lockIcon='<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.3" d="M5 9V7a5 5 0 0 1 10 0v2"/><path fill="currentColor" fill-rule="evenodd" d="M3 8h14v10H3zM9 11h2v4H9z"/></svg>'
function shield(i){
  const marks=Array.from({length:playable.indexOf(i)+1},(_,j)=>'<path d="M6 '+(6+4*j)+'l4 2.2 4-2.2" stroke="currentColor" fill="none" stroke-width="1.7"/>').join('')
  return '<svg aria-hidden="true" viewBox="0 0 20 22" width="19" height="21"><path d="M2 4L10 1l8 3-1 10-7 7-7-7z" fill="#181526" stroke="currentColor" stroke-width="1.5"/>'+marks+'</svg>'
}
// Hardcore is a new-campaign rule. Its combat tier remains Hard everywhere.
export const HARDCORE=4
export const ended=g=>!!g?.hardcore && g.phase==='dead'
export const tierName=g=>g.hardcore?'Hardcore':tiers[g.difficulty||0][0]
export const hardRun=g=>!g.hardcore && g.difficulty===HARD && g.hardEligible!==false
export const unlockHint='Finish a campaign on Hard from start to finish to unlock Hardcore.'
export const oneLife='Hard combat. One life. Defeat ends the run, even in Idle. No difficulty changes, copies or backups.'
export function startingTier(selected,unlocked=false){
  return `<div class="startingTier"><b>Difficulty</b>
    <div class="challengeChoices" role="group" aria-label="Campaign difficulty">
      ${playable.map(i=>`<button type="button" data-menu="difficulty" data-value="${i}" aria-pressed="${selected===i}" aria-describedby="tierHelp">${shield(i)}${tiers[i][0]}</button>`).join('')}
      ${unlocked?'<button type="button" data-menu="difficulty" data-value="4" aria-pressed="'+(selected===HARDCORE)+'" aria-describedby="tierHelp"><span aria-hidden="true">☠</span> Hardcore</button>':'<button type="button" data-menu="hardcoreLocked" class="tierLocked" aria-label="Hardcore locked" title="'+unlockHint+'">'+lockIcon+'Hardcore</button>'}
    </div>
    <small id="tierHelp" aria-live="polite">${selected===HARDCORE?oneLife:guidance[selected]}${!unlocked?'<br>'+unlockHint:''}</small></div>`
}

export const easyBoost=g=>Math.min(30,Math.max(0,g.level-1)*3)
export const ascentCount=g=>[0,1,1,2,1,2,2,3][g.ascension||0]||0
