export function paint(canvas) {
  const c = canvas.getContext('2d')
  function rect(x, y, w, h, col) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  let seed = 21
  function rnd() {
    return (seed = (seed * 16807) % 2147483647) / 2147483647
  }
  let grad = c.createLinearGradient(0, 0, 0, 49)
  ;['#332872', '#7143bc', '#de609f', '#ffac74'].forEach((v, i) =>
    grad.addColorStop(i / 3, v),
  )
  rect(0, 0, 400, 68, grad)
  for (let i = 0; i < 83; i++) {
    let x = ~~(rnd() * 400),
      y = ~~(rnd() * 28)
    rect(x, y, 1, 1, '#ffd9ca')
    if (i % 12 == 0) {
      rect(x - 1, y, 3, 1, 'white')
      rect(x, y - 1, 1, 3, 'white')
    }
  }
  for (let y = -15; y <= 15; y++) {
    let w = Math.round(Math.sqrt(235 - y * y))
    if (y < 4 || y % 4)
      rect(298 - w, 28 + y, w * 2, 1, y < 1 ? '#fff3ae' : '#ffca84')
  }
  for (let i = 0; i < 35; i++)
    rect(
      ~~(rnd() * 400),
      18 + ~~(rnd() * 21),
      4 + ~~(rnd() * 26),
      1,
      '#ffb19e88',
    )
  for (let k = 0; k < 2; k++)
    for (let x = 0; x < 400; x++) {
      let y = Math.round(
        42 +
          5 * k -
          (1 - Math.cos((x - 298) * 0.125 + k * 0.4)) * 7 -
          3 * Math.sin(x * 0.27) -
          rnd() * 2,
      )
      rect(x, y, 1, 52 - y, k ? '#523082' : '#9651a2')
    }
  rect(0, 48, 400, 20, '#744193')
  for (let i = 0; i < 430; i++) {
    let x = ~~(rnd() * 400),
      y = ~~(rnd() * 20)
    rect(
      x,
      48 + y,
      ~~(rnd() * 12) + 1,
      1,
      Math.abs(x - 293) < 18 - rnd() * 10
        ? '#ffac86'
        : i % 2
          ? '#a25ba8'
          : '#573690',
    )
  }
  for (let x = 0; x < 400; x++) {
    let y = Math.floor(70 - Math.abs(x - 295) * 0.28 + Math.sin(x * 0.17) * 2)
    rect(x, y, 1, 68, '#191636')
    if (rnd() < 0.19 && y < 66) {
      let h = 6 + ~~(rnd() * 19)
      for (let j = 0; j < h; j++) {
        let w = ~~(j / 4)
        rect(x - w, y - h + j, w * 2 + 1, 1, '#191636')
      }
    }
  }
}
