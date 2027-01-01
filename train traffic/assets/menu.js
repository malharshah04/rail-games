// The strip on the menu: press the signal to stop the train, press the crossover to change its track.
const S = document.getElementById('try'), Y = [52, 138], NS = 'http://www.w3.org/2000/svg'
const band = d => `<path d="${d}" stroke="#1d2622" stroke-width="26" fill="none"/>`, slots = (d, c) => `<path class="${c || ''}" d="${d}" stroke="#6f7f73" stroke-width="7" stroke-dasharray="24 14" fill="none"/>`
const A = `M-60 ${Y[0]}H1260`, B = `M-60 ${Y[1]}H1260`, X = `M600 ${Y[0]}L760 ${Y[1]}`
S.innerHTML = band(A) + band(B) + `<g id="cross" role="button" tabindex="0" aria-label="Crossover" style="cursor:pointer">${band(X)}${slots(X, 'lamp')}<path d="M560 20H800V170H560Z" fill="transparent"/></g>` + slots(A) + slots(B) + '<g id="run"></g>' +
  `<g id="stop" role="button" tabindex="0" aria-label="Signal" style="cursor:pointer"><rect x="418" y="-14" width="92" height="40" rx="8" fill="#1d2622"/><circle id="r" cx="444" cy="6" r="13"/><circle id="g" cx="484" cy="6" r="13"/></g>`
const run = document.getElementById('run'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
let x = calm ? 380 : -40, red = false, over = false, line = 0, turned = false, last = 0, v = 0
run.innerHTML = Array.from({ length: 5 }, (_, i) => `<g><rect x="-34" y="-19" width="68" height="38" rx="5" fill="#fff" stroke="#1d2622" stroke-width="4"/><path d="M-32 9H32" stroke="#7b2d8e" stroke-width="8"/>${i ? '<path d="M-24-7H24" stroke="#1d2622" stroke-width="9" stroke-dasharray="12 6"/>' : '<path d="M29-17V17" stroke="#ffb000" stroke-width="8"/>'}</g>`).join('')
const show = () => {
  document.getElementById('r').setAttribute('fill', red ? '#ff4b3e' : '#46534b'); document.getElementById('g').setAttribute('fill', red ? '#46534b' : '#2eea74')
  const l = S.querySelector('.lamp'); l.setAttribute('stroke', over ? '#fff6b0' : '#6f7f73'); l.setAttribute('stroke-width', over ? 12 : 7)
  document.getElementById('stop').setAttribute('aria-pressed', red); document.getElementById('cross').setAttribute('aria-pressed', over)
}
const on = (id, f) => { const e = document.getElementById(id), go = () => { f(); show() }; e.onclick = go; e.onkeydown = k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); go() } } }
on('stop', () => { red = !red }); on('cross', () => { if (x < 590 || x > 1160) over = !over; else pending = !over }); let pending = null
const way = p => { if (!turned || p < 600) return [p, Y[0], 0]; const t = Math.min(1, (p - 600) / 160); return [p, Y[0] + (Y[1] - Y[0]) * t, t < 1 ? 28 : 0] }
function frame(t) {
  const s = Math.min(.05, (t - last) / 1000); last = t
  const halt = red && x < 408 && x > 300 - v * .5, want = halt ? Math.max(0, (404 - x) * 2.2) : 210
  v += Math.max(-260 * s, Math.min(150 * s, want - v)); v = halt && x > 402 ? 0 : Math.max(0, v); if (!calm) x += v * s
  if (x > 590 && x < 612 && !turned) turned = over
  if (x > 1640) { x = -40; turned = false } if (pending !== null && x < 590) { over = pending; pending = null; show() }
  ;[...run.children].forEach((g, i) => { const [a, b, c] = way(x - i * 76); g.setAttribute('transform', `translate(${a} ${b}) rotate(${c})`) })
  requestAnimationFrame(frame)
}
show(); requestAnimationFrame(frame)
