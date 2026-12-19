// Two layers rendered from Sprite Fusion’s MIT effect recipes.
// Use game time, so a paused or restored fight holds the correct frame.
const sheets = {}
export function spriteEffect(ctx, type, progress, x, y, size) {
  if (!sheets[type])
    sheets[type] = ['light', 'color'].map((layer) => {
      const img = new Image()
      img.src = art['sprite_' + type + layer]
      return img
    })
  const n = type==='impact'?16:type==='sparkle'?48:type==='lightning'?24:32
  const frame = Math.min(n - 1, Math.floor(Math.max(0, progress) * n))
  ctx.save()
  ctx.imageSmoothingEnabled = false
  for (const [i, img] of sheets[type].entries()) {
    if (!img.naturalWidth) continue
    ctx.globalCompositeOperation = i ? 'source-over' : 'lighter'
    ctx.drawImage(
      img,
      (frame % 8) * 96,
      Math.floor(frame / 8) * 96,
      96,
      96,
      x - size / 2,
      y - size / 2,
      size,
      size,
    )
  }
  ctx.restore()
}
