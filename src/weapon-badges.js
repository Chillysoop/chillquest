import { gearStyle } from './avatar-gear.js'
import { forms } from './callings.js'

// Five inks per silhouette, from shadow to the inset stone. Inventory and
// dropped items use the same stencil and metal swatches as the worn piece.
const stencil = {
  blade: [
    'M28 49V11L32 3L36 11V49Z',
    'M26 39V13L32 3V40Z',
    'M32 3L39 13 35 39H32Z',
    'M19 35L32 39L45 35L42 42H34V56H37V60H27V56H30V42H22Z',
    'M28 40L32 36L36 40L32 44Z',
  ],
  gale: [
    'M29 40L33 2L35 40Z',
    'M29 40L32 11V42Z',
    'M33 2L35 41L32 42Z',
    'M21 35Q31 43 44 33Q45 52 34 56V60H28V55H31V43Q23 43 21 35M35 42V52Q41 47 41 39Z',
    'M28 41L32 38L36 41L32 45Z',
  ],
  axe: [
    'M28 7H35V59H28Z',
    'M14 3Q21 14 36 10L44 6L51 18L35 21Q19 22 12 34Q5 17 14 3',
    'M14 3Q10 19 16 30L12 34Q5 17 14 3M45 9L51 18L46 19Z',
    'M28 5H35V26H28ZM27 53H36V59H27Z',
    'M27 15L32 9L37 15L32 21Z',
  ],
  maul: [
    'M28 9H36V60H28Z',
    'M10 10L19 5H46L54 10V24L44 28H21L10 23Z',
    'M10 10L19 5H46L54 10H43L32 14L21 10ZM10 11H16V24L10 22Z',
    'M24 5H40V27L32 33L24 27ZM26 53H38V60H26Z',
    'M25 16L32 8L39 16L32 25Z',
  ],
  focus: [
    'M29 10H35V61H29Z',
    'M14 6L24 16L32 24L40 16L50 6L46 24L32 32L18 24Z',
    'M14 6L19 22L32 28L32 32L18 24ZM50 6L46 24L43 21Z',
    'M27 28H37L35 38H29ZM27 56H37L32 62Z',
    'M32 2L40 14L32 23L24 14Z',
  ],
  wand: [
    'M27 59L30 16H36L34 59Z',
    'M28 20Q12 14 16 3L27 12L32 17L47 6Q48 18 36 23L32 33Z',
    'M16 3L32 17L23 14ZM47 6L40 16L35 18Z',
    'M26 26L38 21L35 30L29 35ZM25 53H36L32 61Z',
    'M32 1L37 9L32 16L27 9Z',
  ],
  orb: [
    'M32 7A24 24 0 1 0 32 55A24 24 0 1 0 32 7',
    'M32 10A21 21 0 1 0 32 52A21 21 0 1 0 32 10',
    'M16 30Q15 13 33 13L26 17L21 27Z',
    'M4 25Q8 58 57 24L61 19Q55 43 17 46Q4 45 4 25M32 3L38 9L32 14L26 9Z',
    'M32 14L36 25L46 30L36 34L32 44L27 34L18 30L27 25Z',
  ],
  longbow: [
    'M10 9L54 32L10 55L49 32ZM8 30H52V34H8Z',
    'M9 5Q48 4 47 32Q48 59 9 59L15 53Q38 52 38 32Q38 12 15 11Z',
    'M9 5Q49 3 47 32L43 26Q41 10 14 8Z',
    'M36 23H48V41H36ZM3 32L15 25L13 32L15 39Z',
    'M38 32L43 26L48 32L43 38Z',
  ],
  shortbow: [
    'M11 14L55 32L11 50L49 32ZM10 30H54V34H10Z',
    'M7 10L24 9L39 21L47 32L39 43L24 55L7 54L23 47L35 32L23 17Z',
    'M7 10L24 9L39 21L26 15Z',
    'M37 22L47 27V37L37 42ZM3 32L16 25V39Z',
    'M38 32L42 27L47 32L42 37Z',
  ],
  arbalest: [
    'M27 15H37L35 59L24 61L29 41ZM5 25L32 46L59 25L32 42Z',
    'M3 29Q8 9 32 11Q55 9 61 29L46 21L32 25L18 21Z',
    'M3 29Q8 9 32 11Q55 9 61 29Q46 15 32 17Q14 15 3 29',
    'M29 39V14L24 17L32 2L40 17L35 14V39ZM23 54H37V60H23Z',
    'M26 25L32 18L38 25L32 32Z',
  ],
  sickle: [
    'M27 29L36 27L37 60H27Z',
    'M28 39Q1 13 30 4Q55 0 55 27Q40 1 27 19Q22 27 37 32Z',
    'M28 39Q1 13 30 4Q14 18 28 31Z',
    'M24 33H40V40H24ZM25 54H39L32 62Z',
    'M28 36L32 30L36 36L32 42Z',
  ],
  hook: [
    'M27 34H35V59H27Z',
    'M37 40L17 29L20 7L46 4L52 22L34 27L41 17L30 16L28 24L42 32Z',
    'M17 29L20 7L46 4L25 12L22 29Z',
    'M23 35H40V42H23ZM24 52H38V59H24Z',
    'M26 38L32 32L38 38L32 44Z',
  ],
  reaper: [
    'M20 5H26L32 59L25 61Z',
    'M8 12Q47 -8 58 33Q41 16 20 20L9 24Z',
    'M8 12Q47 -8 58 33Q43 8 10 16Z',
    'M17 5H27L29 24H18ZM22 53H33L29 62Z',
    'M16 14L23 7L30 14L23 21Z',
  ],
}
export function weaponBadge(it) {
  if (it?.slot !== 0 || it.empty || !Object.hasOwn(stencil, it.weapon)) return ''
  const kind = Object.keys(forms).find((k) => forms[k].includes(it.weapon))
  const { base, metal, edge, trim, gem } = gearStyle(it, kind)
  const colors = [base, metal, edge, trim, gem].map((n) => '#' + n.toString(16).padStart(6, '0'))
  const turn = kind === 'ranger' && it.weapon !== 'arbalest' ? -32 : it.weapon === 'orb' ? 0 : 35
  const paths = stencil[it.weapon].map((d, i) => '<path fill="' + colors[i] + '" d="' + d + '"/>').join('')
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 64 64"><g transform="rotate(' +
    turn +
    ' 32 32)" stroke-linejoin="round"><g stroke="#17182b" stroke-width="3.5">' +
    paths +
    '</g>' +
    paths +
    '</g></svg>'
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}
