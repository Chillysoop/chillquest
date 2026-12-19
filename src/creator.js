import { positions } from './equipment.js'
import * as T from 'three'
import { callings, displayName, forms, portrait } from './callings.js'
import { makeFigure } from './world.js'
import {
  lineages,
  identities,
  styles,
  palettes,
  paintNames,
  options,
  indices,
  identityOf,
  saveLook,
  avatarKey,
} from './appearance.js'
import { html } from './tactics.js'

const notes = {
  vanguard: ['Sword & armor', 'Fight up close. Learn to raise a shield or unleash a ring of fire.'],
  arcanist: ['Fire & lightning', 'Cast from a distance. Every third dart hits harder.'],
  ranger: ['Bow & traps', 'Hit two enemies with one arrow. Learn to trap them in place.'],
  reaver: ['Scythe & blood', 'Every third swing hits nearby enemies and heals you.'],
}
export const stageProgress = (step) =>
  '<span class="campaignSteps" role="img" aria-label="Step ' + step + ' of 3">' +
  [1, 2, 3].map((n) => '<i class="' + (step > n ? 'done' : step === n ? 'now' : '') + '"></i>').join('') +
  '</span>'
export const button = (key, value, content, extra = '') =>
  `<button type="button" data-menu="${key}" data-value="${value}" ${extra}>${content}</button>`
export const startKit = (kind) =>
  Array.from({ length: positions.length }, (_, slot) =>
    slot > 3
      ? { slot, empty: true }
      : {
          slot,
          id: slot + 1,
          name: 'Wanderer',
          quality: 0,
          rank: 0,
          weapon: slot === 0 ? forms[kind][0] : undefined,
        },
  )
const modelHost = (kind) => `<div class="modelSlot" data-figure="${kind}"></div>`
export function lineup(draft) {
  return `<section class="selection">
    <div class="stageHeading">${button('back', 0, 'Back', 'class="stageBack"')}${stageProgress(1)}<h2 tabindex="-1">Choose your class</h2></div>
    <div class="roster avatarStage">${callings
      .map((k) =>
        button(
          'chooseClass',
          k,
          modelHost(k) +
            '<div class="banner"><span>' +
            lineages[k] +
            '</span><strong>' +
            displayName(k) +
            '</strong><small>' +
            notes[k][0] +
            '</small></div>',
          'class="heroPick" aria-label="Choose ' + displayName(k) + '" aria-description="' + notes[k][1] + '"',
        ),
      )
      .join('')}</div>
    <div class="rosterHint">Your hero keeps this class for the entire run. You can change skills and gear as you play.</div>
  </section>`
}
export function newDesign(owner, kind) {
  return {
    kind,
    identity: identityOf(owner),
    looks: { ...owner?.appearance?.looks },
    name: owner?.heroName || 'Rowan',
    tab: 0,
    turn: -0.32,
    wear: true,
    walk: false,
    close: false,
  }
}
export function figureOwner(draft, kind, actual) {
  return {
    archetype: kind,
    heroName: draft.name,
    appearance: { identity: draft.identity, looks: draft.looks },
    gear: draft.wear
      ? actual?.gear || startKit(kind)
      : Array.from({ length: positions.length }, (_, slot) => ({ slot, empty: true })),
  }
}
const labels = {
  head: 'Head shape',
  hair: 'Hair',
  markings: 'Markings',
  accessory: 'Accessory',
  body: 'Body',
  legs: 'Legs',
  skin: 'Skin & fur',
  hairColor: 'Hair color',
  eyes: 'Eyes',
  cloth: 'Clothing',
  accent: 'Cape & trim',
}
const groups = [
  ['head', 'hair', 'markings', 'accessory'],
  ['body', 'legs', 'cloth', 'accent'],
  ['skin', 'hairColor', 'eyes'],
]
const color = (c) => '#' + c.toString(16).padStart(6, '0')
function field(k, values) {
  const n = values[k]
  if (palettes[k])
    return `<div class="palette"><div class="settingHead">${labels[k]}<span>${paintNames[k][n]}</span></div><div class="swatches">${palettes[k].map((c, i) => button('swatch', i, '', `data-key="${k}" aria-label="${labels[k]} · ${paintNames[k][i]}" title="${paintNames[k][i]}" style="--paint:${color(c)}" aria-pressed="${i === n}"`)).join('')}</div></div>`
  return `<div class="styleField"><span>${labels[k]}</span><div class="cycleLook">${button('previous', k, '‹', 'aria-label="Previous ' + labels[k] + '"')}<select aria-label="${labels[k]}" data-style="${k}">${styles[k].map((v, i) => '<option value="' + i + '" ' + (n === i ? 'selected' : '') + '>' + v + '</option>').join('')}</select>${button('next', k, '›', 'aria-label="Next ' + labels[k] + '"')}</div></div>`
}
export function tailor(d, actual) {
  const k = d.kind,
    member = figureOwner(d, k, actual),
    values = indices(k, member)
  return `<section class="tailor">
    <div class="stageHeading">${button('back', 0, actual ? 'Cancel' : 'Classes', 'class="stageBack"')}${actual ? '' : stageProgress(2)}<h2 tabindex="-1">${actual ? 'Customize ' + html(d.name) : 'Create your hero'}</h2></div>
    <div class="fitting">
     <div class="mannequin">
      <div class="figureTitle">${portrait(k, member)}<div><span>${lineages[k]}</span><strong>${displayName(k)}</strong></div></div>
      <div class="studio avatarStage ${d.close ? 'zoom' : ''}">${modelHost(k)}</div>
      <div class="spinner">${button('turn', -1, '↶', 'aria-label="Turn left"')}${button('turn', 0, 'Front')}${button('turn', 1, '↷', 'aria-label="Turn right"')}${button('zoom', 0, d.close ? 'Full view' : 'Zoom')}</div>
      <div class="dressExtras">${button('wear', 0, d.wear ? 'Hide gear' : 'Show gear', 'aria-pressed="' + d.wear + '"')}${button('walk', 0, d.walk ? 'Stand still' : 'Walk', 'aria-pressed="' + d.walk + '"')}</div>
     </div>
     <section class="lookPane">
       ${actual ? '' : '<label class="heroTitle">Hero name<input type="text" id="heroAlias" maxlength="15" autocomplete="off" value="' + html(d.name) + '" placeholder="Rowan"></label>'}
       <div class="genderRow" role="group" aria-label="Gender">${identities.map((label, i) => button('identity', i, label, 'aria-pressed="' + (d.identity === i) + '"')).join('')}</div>
       <div class="lookTabs" role="group" aria-label="Appearance">${['Features', 'Outfit', 'Colors'].map((label, i) => button('lookTab', i, label, 'aria-pressed="' + (d.tab === i) + '"')).join('')}</div>
       <div class="lookFields">${groups[d.tab].map((key) => field(key, values)).join('')}</div>
       <div class="rollRow">${button('randomLook', 0, 'Randomize')}${button('resetLook', 0, 'Match portrait')}</div>
       ${button('confirmLook', 0, actual ? 'Apply changes' : 'Choose mode', 'class="heroContinue"')}
     </section>
    </div>
   </section>`
}
export function alter(d, a, v, key) {
  const n = Number(v),
    kind = d.kind
  const before = figureOwner(d, kind)
  const look = indices(kind, before)
  if (a === 'identity') d.identity = n
  else if (a === 'lookTab') d.tab = n
  else if (a === 'zoom') d.close = !d.close
  else if (a === 'walk') d.walk = !d.walk
  else if (a === 'wear') d.wear = !d.wear
  else if (a === 'turn') d.turn = n ? d.turn + (n * Math.PI) / 4 : 0
  else if (a === 'resetLook') {
    delete d.looks[kind]
    d.turn = -0.32
    d.close = false
  } else if (a === 'randomLook') {
    const rolls = crypto.getRandomValues(new Uint32Array(Object.keys(options).length))
    d.looks[kind] = Object.fromEntries(
      Object.entries(options).map(([k, list], i) => [k, rolls[i] % list.length]),
    )
  } else if (a === 'previous' || a === 'next') {
    look[v] = (look[v] + (a === 'previous' ? -1 : 1) + styles[v].length) % styles[v].length
    d.looks[kind] = look
  } else if (a === 'style' || a === 'swatch') {
    look[key] = n
    d.looks[kind] = look
  } else return false
  return true
}

// One transparent Three.js stage for every screen. Scale models against their
// hit areas in CSS pixels so the same composition works on an ultrawide or phone.
let renderer
export function previewer() {
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 5000)
  camera.position.z = 2000
  const scene = new T.Scene()
  const actors = new Map()
  const calm = matchMedia('(prefers-reduced-motion:reduce)')
  let raf,
    drag,
    host,
    last = 0
  const release = (a) => {
    a.figure.release()
    a.group.removeFromParent()
  }
  function stop() {
    cancelAnimationFrame(raf)
    for (const a of actors.values()) release(a)
    actors.clear()
    renderer?.domElement.remove()
    host = null
  }
  function mount(root, d, actual) {
    cancelAnimationFrame(raf)
    host = root.querySelector('.avatarStage')
    if (!host) return stop()
    const full = host.classList.contains('roster')
    const slots = [...host.querySelectorAll('[data-figure]')]
    const hint = root.querySelector('.rosterHint')
    const prompt = hint?.textContent
    drag = null
    if (!full) {
      host.onpointerdown = (e) => {
        drag = [e.clientX, d.turn]
        host.setPointerCapture(e.pointerId)
      }
      host.onpointermove = (e) => {
        if (drag) d.turn = drag[1] + (e.clientX - drag[0]) * 0.016
      }
      host.onpointerup = host.onpointercancel = host.onlostpointercapture = () => (drag = null)
    }
    let begin = true
    const draw = (t) => {
      if (!host?.isConnected) return stop()
      raf = requestAnimationFrame(draw)
      if (!begin && t - last < (drag ? 14 : 33)) return
      last = t
      if (begin) {
        begin = false
        renderer ??= new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
        renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1))
        renderer.autoClear = true
        renderer.domElement.setAttribute('aria-hidden', 'true')
        host.appendChild(renderer.domElement)
        const needed = new Set(slots.map((el) => el.dataset.figure))
        for (const [k, a] of actors)
          if (!needed.has(k)) {
            release(a)
            actors.delete(k)
          }
        for (const [i, el] of slots.entries()) {
          const k = el.dataset.figure,
            owner = figureOwner(d, k, actual),
            signature = avatarKey(owner)
          let a = actors.get(k)
          if (a?.signature !== signature) {
            if (a) release(a)
            const group = new T.Group()
            scene.add(group)
            const figure = makeFigure(group, owner, i)
            a = { group, figure, signature, scale: 1 }
            actors.set(k, a)
          }
        }
      }
      const bounds = host.getBoundingClientRect(),
        w = bounds.width,
        h = bounds.height
      if (w < 2 || h < 2) return
      if (camera.right !== w || camera.top !== h) {
        renderer.setSize(w, h, false)
        Object.assign(camera, { left: 0, right: w, top: h, bottom: 0 })
        camera.updateProjectionMatrix()
      }
      const time = calm.matches && (full || !d.walk) ? 0 : t / 1000
      let description = prompt
      for (const [i, slot] of slots.entries()) {
        const a = actors.get(slot.dataset.figure)
        const rect = slot.getBoundingClientRect()
        const hot = full && slot.parentElement.matches(':hover,:focus-visible')
        if (hot) description = notes[slot.dataset.figure][1]
        const target = hot ? 1.08 : 1
        a.scale = calm.matches ? target : a.scale + (target - a.scale) * 0.2
        const scale = Math.min(rect.width / (full ? 2.86 : 2.95), rect.height / 3.21) * a.scale
        a.figure.advance(time, !full && d.walk)
        a.group.scale.setScalar(scale * (!full && d.close ? 1.62 : 1))
        a.group.rotation.set(0.095, full ? [0.46, 0.24, -0.34, -0.51][i] : d.turn, 0, 'XYZ')
        a.group.position.set(
          rect.x -
            bounds.x +
            rect.width / 2 +
            (full ? [0, 0.015, -0.061, 0.083][i] : -0.16 * Math.sin(d.turn)) * scale,
          bounds.bottom - rect.bottom + rect.height * 0.107 - (!full && d.close ? scale * 1.65 : 0),
          0,
        )
      }
      if (hint && hint.textContent !== description) hint.textContent = description
      renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(draw)
  }
  return { mount, stop }
}
