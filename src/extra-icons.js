import {additions} from './extra-skills.js'
// Two cut-paper layers per glyph. Keep the central silhouette clear at 32 px.
const shapes={
  vanguard:[
    ['M10 3h10v15H10zM8 21l7-5 8 6-7 8zM18 27l6-6 9 9-6 6z','M34 19L57 8l-2 26Q53 58 33 57Q15 56 12 35l9-4Q28 53 42 44L40 31l10-6V19z'],
    ['M4 26L17 4l9 19L35 3l5 17L56 9l-1 26-15 18-17-4z','M6 24l22 3 12 14-7 18L9 42zm32 2 15-6 7 17-17 8z'],
    ['M7 13L32 4l25 9-3 26-22 21L10 39z','M39 8L16 35h13l-6 18 26-29H35z']
  ],
  arcanist:[
    ['M3 36L16 6l7 27-10 15zM37 27L56 5l-3 26-11 7z','M14 52l18-29 7 24-13 13zm29-8 17-11-9 22z'],
    ['M6 20Q20 4 46 9l-5-6 17 9-13 14 2-9Q26 12 6 36zM58 44Q44 60 18 55l5 6-17-9 13-14-2 9q21 5 41-19z','M21 33l12-12 11 10-12 13z'],
    ['M3 48L20 15l5 8-10 18h9l-4 7zm38-33 20 33H43l-4-7h10L36 22z','M16 55L32 7l14 48-14-9z']
  ],
  ranger:[
    ['M12 14l12 4-7 4 13 28-5-1-12-25-6 4zm40 0 5 14-6-4-12 25-5 1 13-28-7-4z','M32 3l10 17-7-3v23l7-7-10 27-10-27 7 7V17l-7 3z'],
    ['M6 41l13-7 9 6 23-8 7 9-4 10-29 5-13-6z','M44 4l-2 13 5-3-17 24 10 2-22 14 2-25 5 5 17-24-11 3z'],
    ['M3 32Q30-9 61 32 30 73 3 32M13 32Q32 56 51 32 32 8 13 32','M29 4h6v17h-6zM29 43h6v17h-6zM23 32l9-10 9 10-9 10z']
  ],
  reaver:[
    ['M2 34Q18 22 27 3L17 36l9 23zm60 0Q46 22 37 3l10 33-9 23z','M32 13Q12 48 32 52 52 48 32 13'],
    ['M7 20Q16 1 46 8L33 17l10 2-26 36-6 4 1-10 22-32Q15 13 7 20','M43 10Q72 23 46 49L27 55Q56 33 43 10'],
    ['M4 13L19 5l13 14-9 17-17-5zM60 51l-15 8-13-14 9-17 17 5z','M8 11l16 5-4 3 10 8 6-6 5 4-6 6 12 9 3-4 6 17-16-5 4-3-12-10-6 7-5-4 6-7-11-8-3 5z']
  ]
}
export const extraIcons={}
for(const [kind,rows] of Object.entries(shapes))rows.forEach(([under,top],i)=>{
 const color=additions[kind][i].color
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="1" y="1" width="62" height="62" rx="13" fill="#231d33" stroke="'+color+'" stroke-width="2"/><path fill="'+color+'" fill-rule="evenodd" d="'+under+'"/><path fill="#fff2c4" stroke="#261732" stroke-width="2" stroke-linejoin="round" d="'+top+'"/></svg>'
 extraIcons['skill_'+kind+'_'+(i+5)]='data:image/svg+xml,'+encodeURIComponent(svg)
})
