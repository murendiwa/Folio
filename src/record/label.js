/** Draws the paper label in the middle of the record. Returns a square canvas. */
export async function drawLabel({ name, side, lines }) {
  await Promise.allSettled([document.fonts.load('700 90px "Bodoni Moda"'), document.fonts.load('600 30px "Hanken Grotesk"')])
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d')
  c.fillStyle = '#ee2f1b'
  c.fillRect(0, 0, size, size)
  c.fillStyle = '#16090a'
  c.textAlign = 'center'
  c.textBaseline = 'middle'

  // the name, set around the top of the label
  c.font = '700 92px "Bodoni Moda", serif'
  const radius = 392
  const widths = [...name].map((ch) => c.measureText(ch).width + 5)
  let angle = -widths.reduce((sum, w) => sum + w, 0) / radius / 2
  ;[...name].forEach((ch, i) => {
    const half = widths[i] / radius / 2
    angle += half
    c.save()
    c.translate(size / 2, size / 2)
    c.rotate(angle)
    c.fillText(ch, 0, -radius)
    c.restore()
    angle += half
  })

  c.font = '700 150px "Bodoni Moda", serif'
  c.fillText(side, size * 0.25, size / 2)
  c.font = '600 34px "Hanken Grotesk", sans-serif'
  c.fillText('33⅓', size * 0.76, size / 2)
  lines.forEach((line, i) => c.fillText(line, size / 2, size * 0.71 + i * 48))
  return canvas
}
