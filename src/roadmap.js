import { html } from './tactics.js'

const { version, notes, next, features, previous, schedule } = __ROADMAP__
const seenKey = 'chillquest.roadmap.seen'
const normalize = value => value.toLowerCase().replace(/[’']/g, '').trim()

export const release = 'v' + version

export function createRoadmap(parent, ico) {
  let shown = false
  const dialog = document.createElement('dialog')
  dialog.id = 'roadmap'
  dialog.setAttribute('aria-labelledby', 'roadTitle')
  parent.append(dialog)

  function open(automatic = false) {
    if (dialog.open || (automatic && shown)) return
    if (automatic) {
      for (const key of ['localStorage','sessionStorage']) {
        try {
          const store=window[key], seen=store.getItem(seenKey)
          if (!seen) store.setItem(seenKey,version)
          if (!seen || seen===version) return
          break
        } catch {}
        if(key==='sessionStorage')return
      }
    }
    shown = true
    const badge = n => '<em class="changeTag ' + n.style + '">' + html(n.tag) + '</em>'
    dialog.innerHTML = `
      <div class="roadBanner">
        <span>Chillquest · ${release}</span>
        <h2 id="roadTitle" tabindex="-1" autofocus>Roadmap</h2>
        <button type="button" class="entryBtn" aria-label="Close roadmap" data-close>×</button>
      </div>
      <div class="roadNav" role="group" aria-label="Roadmap sections">
        <button type="button" aria-controls="roadNews" aria-pressed="true">What’s new</button>
        <button type="button" aria-controls="roadList" aria-pressed="false">Features · ${features.length}</button>
      </div>
      <div id="roadNews" tabindex="0" role="region" aria-label="Updates">
        ${notes.map(n => `<article><div><h3>${html(n.title)}${badge(n)}</h3><p>${html(n.body)}</p></div></article>`).join('')}
        <aside><h3>Up next · ${html(schedule[0]?.title ?? next.title.slice(10))}</h3><p>${html(next.body)}</p>
        <details class="future" ${schedule.length<2?"hidden":""}><summary>Planned development</summary>${schedule.slice(1).map(n=>'<h3>'+html(n.title)+'</h3><p>'+html(n.body)+'</p>').join('')}</details></aside>
        ${[previous,...(previous.earlier||[])].map(r=>'<details class="lastRelease"><summary>v'+html(r.version)+' · Previous changes</summary>'+r.notes.map(n=>'<h3>'+html(n.title)+(n.tag?badge(n):'')+'</h3><p>'+html(n.body)+'</p>').join('')+'</details>').join('')}
        
      </div>
      <div id="roadList" hidden>
        <input type="search" aria-label="Search features" placeholder="Search features and patches" maxlength="80">
        <small role="status"></small>
        <div class="roadResults"></div>
      </div>
      <div class="roadActions"><button type="button" class="entryBtn primary" data-close>Back to menu</button></div>`
    const news = dialog.querySelector('#roadNews')
    const list = dialog.querySelector('#roadList')
    const results = list.querySelector('.roadResults')
    const search = list.querySelector('input')
    const nav = dialog.querySelectorAll('.roadNav button')
    const status = list.querySelector('[role=status]')
    const searchIndex = []
    function filter() {
      const term = normalize(search.value)
      const words = term.split(/\s+/)
      const tag = notes.find(n => normalize(n.tag) === term)
      let count = 0
      for (const [detail, text] of searchIndex) {
        detail.hidden = tag ? !detail.querySelector('.changeTag.' + tag.style) : !words.every(w => text.includes(w))
        if (!detail.hidden) count++
      }
      // A matching feature title outranks a passing mention in a patch.
      const rank=([node])=>!term||tag?0:Number(words.every(w=>normalize(node.querySelector('summary b').firstChild.textContent).includes(w)))
      const ranked=searchIndex.map(entry=>[entry[0],rank(entry)]).sort((a,b)=>b[1]-a[1])
      for(const [node] of ranked)results.append(node)
      status.textContent = count ? count + (count === 1 ? ' result' : ' results') + ' · Released features and patches' : 'No matches. Try “gear” or “tactics”.'
      results.scrollTop = 0
    }
    nav.forEach((button, index) => button.addEventListener('click', () => {
      if (index && !results.childElementCount) {
        const ordered = [...features].sort((a,b) => Number(!!b.changes) - Number(!!a.changes))
        results.innerHTML = ordered.map(f => `<details>
          <summary><span>${html(f.number)}</span><b>${html(f.title)}${(f.changes || []).map(badge).join('')}<small>${html(f.subtitle)}</small></b></summary>
          ${(f.changes||[]).map(n=>'<p><strong>'+html(n.title)+'</strong> '+html(n.body)+'</p>').join('')}
          ${f.paragraphs.map(s => '<p>' + html(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') + '</p>').join('')}
        </details>`).join('')
        for (const d of results.children) searchIndex.push([d, normalize([...d.querySelectorAll('summary, p')].map(x=>x.innerText || x.textContent).join(' '))])
        filter()
      }
      news.hidden = !!index
      list.hidden = !index
      nav.forEach(b => b.setAttribute('aria-pressed', String(b === button)))
    }))
    search.addEventListener('input', filter)
    search.addEventListener('keydown', e => {
      if (e.key === 'Escape' && search.value) {
        e.preventDefault()
        search.value = ''
        filter()
      }
    })
    dialog.showModal()
  }
  dialog.addEventListener('cancel', e => e.stopPropagation())
  dialog.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) dialog.close()
    else if (e.target === dialog) {
      const box = dialog.getBoundingClientRect()
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close()
    }
  })
  dialog.addEventListener('close', () => {
    try { localStorage.setItem(seenKey, version) }
    catch { try { sessionStorage.setItem(seenKey, version) } catch {} }
    if (!dialog.open) dialog.replaceChildren()
  })
  return open
}
