// Compile the player-facing parts only. Exclude internal checks and reference notes.
const fs = require('node:fs')
module.exports = function readRoadmap() {
  const { version } = require('../package.json')
  const [lead, plan, planned] = fs.readFileSync('ROADMAP.md', 'utf8').replaceAll('\r', '').split(/^## /m)
  const [, summary, ...entries] = lead.trim().split(/\n\n+/)
  const notes = entries.map(line => {
    const match = line.match(/^\*\*(.+?)\*\* (.+)$/)
    if (!match) throw Error('Expected **Heading** followed by a short update in ROADMAP.md')
    return { title: match[1], body: match[2] }
  })
  const next = notes.pop()
  if (!notes.length || !next?.title.startsWith('Up next')) throw Error('Update the release notes and Up next in ROADMAP.md')
  const concrete=require('./release-rule.cjs')
  next.body=concrete(next.title.slice(10),next.body)
  concrete('Release overview',summary.replace(/^\*\*.*?\*\* /,''))
  const previous=require('./previous-release.json')
  for(const e of [previous,...(previous.earlier||[])].flatMap(r=>r.notes))concrete(e.title,e.body)
  const features = plan.split(/^### /m).slice(1).map((entry, index) => {
    const [name, label, ...paragraphs] = entry.trim().split(/\n\n+/)
    const [number, title] = name.split(' · ')
    if (+number !== index + 1 || !title || !label?.startsWith('**Live') || !paragraphs.length)
      throw Error('Check roadmap entry ' + name)
    concrete(title+' · '+label,paragraphs.join(' '))
    return { number, title, subtitle: label.replace(/^\*\*Live · |\*\*$/g, ''), paragraphs }
  })
  if (!features.length || !summary.startsWith('**' + features.length + ' features · v' + version + '.**'))
    throw Error('Update ROADMAP.md for v' + version + ' and ' + features.length + ' playable features')
  const changes = notes.map(entry => {
    const [tag, ref, title] = entry.title.split(' · ')
    const feature = features.find(f => +f.number === Number(ref))
    const style = { 'New feature': 'new', 'Updated feature': 'updated', 'Bug fix': 'fix' }[tag]
    if (!title || !feature || !style) throw Error('Missing change type or feature number in ' + entry.title)
    const change = { tag, style, title, body: concrete(title,entry.body) }
    feature.changes ??= []
    feature.changes.push(change)
    return change
  })
  const schedule=(planned||'').trim().split(/\n\n+/).slice(1).map(line=>{
    const match=line.match(/^\*\*(v[\d.]+ · [^*]+)\*\* (.+)$/)
    if(!match)throw Error('Expected a planned version and goal')
    return { title:match[1],body:concrete(match[1],match[2]) }
  })
  return { version, notes: changes, next, features, previous, schedule }
}
