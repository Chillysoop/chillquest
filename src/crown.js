// Record the crews present on this descent. A later rescue cannot rewrite an earlier visit.
export function crew(g){
  return [10,13,16].map(id=>g.taleEndings?.[id]?.answer===1)
}
export function arrivals(d){
  const [children,masons,travelers]=d.crew
  return [children && 'The children tap out a tune that lures a ghost out of the hall.',
    masons && 'Orsa’s masons plugged the oil pipes near Asterion.',
    travelers && 'Vela’s travelers led a sentry away from the mirror walk.'].filter(Boolean).join(' ') ||
    'Three empty boats rock at the landing. You’ll have to get past the sentries alone.'
}
export function counterSong(g,e){
  if(!g.cycle||g.area!==8||g.deep||e.march!==3||e.heardChoir||!g.taleEndings?.[17]?.answer)return false
  e.heardChoir=true
  e.special=3.5
  return true
}
export function reunion(g){
  const fate=g.taleEndings?.[17]
  if(!fate)return 'The Queen’s crown cracks. Nine districts find their voices.'
  const [kids,builders,voyagers]=fate.crew||[]
  return [fate.answer?'The choir holds one last note. The crown splits and every stolen voice flies home.':'Nim picks a shard from the broken crown. She hears her own voice again.',
    kids&&'Six children call for Nell.',builders&&'Three masons sing on the bridge.',voyagers&&'In Glassfall, families call their names across the pass.'].filter(Boolean).join(' ')
}

