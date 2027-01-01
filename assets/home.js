const games = [
  { name: 'Bharat Rail Simulator', sign: 'Bharat Rail', url: 'play/bharat-rail/index.html', what: 'Drive a WAP-7 or WAG-9 in 3D over six Indian routes, with air brakes, live signals and Kavach.', keys: 'Hold X to release the brake, W for power, Space to brake. Needs a keyboard.' },
  { name: 'Train Traffic Control', sign: 'Traffic Control', url: 'train%20traffic/assets/index.html', what: 'Run the signals and switches of a busy Mumbai station and get every local out on time.', keys: 'Press signals to clear them and tracks to change lines.',
    more: [['Easy', 'train%20traffic/assets/easy.html'], ['Normal', 'train%20traffic/assets/nor1.html'], ['Hard', 'train%20traffic/assets/ver57.html']] },
  { name: 'reSL', sign: 'reSL', url: 'play/resl/index.html', what: 'Lay track and send out trains from 1800 onwards in the rebuilt 1992 DOS game ShortLine.', keys: 'Space switches between building and running. Right click builds track or calls a train.' },
  { name: 'Orbital Rail', sign: 'Orbital Rail', url: 'orbital-rail/index.html', what: 'Lay rails between planets, send the freight to the right one and keep trains from meeting head-on.', keys: 'Drag between planets to lay rail, then press signals. Works on phones.' }
]
const $ = s => document.querySelector(s), svg = $('#table'), calm = matchMedia('(prefers-reduced-motion: reduce)')
const r = (x, y, w, h, f, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`, o = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`

// ---- Wooden toys beside the track, drawn standing on 0,0 -----------------

const toys = [
  // an electric engine under its wire
  r(-96, -12, 192, 12, '#f4cf9a', 4) + r(-90, -112, 8, 102, '#8a4b1f', 3) + r(82, -112, 8, 102, '#8a4b1f', 3) + r(-92, -114, 184, 5, '#2b0a05', 2) +
  `<path d="M-14-78L0-94L14-78L0-64ZM-14-110H14M0-94V-110" fill="none" stroke="#2b0a05" stroke-width="4"/>` +
  `<path d="M-72-22V-58Q-70-72-54-72H54Q70-72 72-58V-22Z" fill="#fff"/>` + r(-72, -44, 144, 14, '#e23a26') + r(-62, -64, 20, 16, '#123a63', 4) + r(42, -64, 20, 16, '#123a63', 4) + r(-30, -62, 60, 10, '#c9d3da', 2) +
  [-50, -24, 24, 50].map(x => o(x, -20, 10, '#2b0a05') + o(x, -20, 4, '#ffd23e')).join(''),
  // a signal cabin with two signals
  r(-96, -12, 192, 12, '#f4cf9a', 4) + r(-46, -60, 78, 50, '#17a7e0', 3) + r(-54, -96, 94, 38, '#fff', 3) + [-46, -22, 2, 24].map(x => r(x, -90, 14, 24, '#123a63', 2)).join('') + `<path d="M-64-94L-7-126L50-94Z" fill="#ffd23e"/>` + r(-18, -44, 22, 34, '#8a4b1f', 2) +
  r(64, -102, 6, 92, '#2b0a05') + r(54, -116, 26, 48, '#2b0a05', 8) + `<circle class="blink" cx="67" cy="-103" r="8" fill="#ff5a47"/>` + o(67, -82, 8, '#3ddc70') + r(-82, -78, 6, 68, '#2b0a05') + r(-92, -92, 26, 46, '#2b0a05', 8) + o(-79, -80, 8, '#ff5a47') + `<circle class="blink" cx="-79" cy="-59" r="8" fill="#3ddc70"/>`,
  // an old computer showing a little train
  r(-96, -12, 192, 12, '#f4cf9a', 4) + r(-74, -34, 148, 24, '#e9dfc4', 4) + r(20, -26, 42, 5, '#8c846b') + r(-62, -124, 124, 90, '#e9dfc4', 9) + r(-50, -114, 100, 68, '#10262b', 7) +
  `<svg x="-46" y="-110" width="92" height="60"><rect width="92" height="60" fill="#0b4b2c"/><g class="ride">${[0, 66, 132].map(x => `<path d="M${x} 46h66" stroke="#ffd23e" stroke-width="3" stroke-dasharray="5 6"/>`).join('')}</g><path d="M20 24h12v-8h10v8h18v16H20Z" fill="#fff"/><path d="M24 10h8v6h-8z" fill="#9ad"/><path d="M24 40h8v6h-8zM38 40h8v6h-8zM51 40h8v6h-8z" fill="#ff5a47"/></svg>` + o(48, -39, 3, '#3ddc70'),
  // a planet with a railway round it
  r(-96, -12, 192, 12, '#f4cf9a', 4) + r(-5, -40, 10, 30, '#8a4b1f') + o(0, -72, 46, '#8f5bd6') + `<g class="spin" style="transform-origin:0 -72px"><path d="M-46-72A46 46 0 0 1-8-117Q4-90-18-78T-46-72Z" fill="#b48cf0"/><circle cx="20" cy="-54" r="9" fill="#6f3fb4"/><circle cx="22" cy="-96" r="6" fill="#6f3fb4"/></g><ellipse cx="0" cy="-72" rx="78" ry="17" transform="rotate(-16 0 -72)" fill="none" stroke="#ffd23e" stroke-width="7" stroke-dasharray="122 76 130"/>` + `<g transform="translate(-52 -52) rotate(20)">${r(-16, -9, 30, 15, '#fff', 4)}${o(-8, 7, 4, '#2b0a05')}${o(7, 7, 4, '#2b0a05')}</g>`
]

// ---- The table: a loop of wooden track, wide or tall --------------------

let W, H, path, long, samples, stops, at = 0, to = 0, here = -1, held = false, speed = 0
const GAP = 74
function build() {
  const box = svg.getBoundingClientRect(), tall = box.width <= 760; W = tall ? 480 : 1280; H = W * box.height / box.width
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
  const k = at / (long || 1), m = tall ? 46 : 118, top = tall ? 168 : 176, low = H - (tall ? 46 : 50), q = tall ? 60 : 120, right = W - m
  // the top side dips under the stations, the bottom side carries them on its back
  const d = `M${W / 2} ${top}H${right - q}Q${right} ${top} ${right} ${top + q}V${low - q}Q${right} ${low} ${right - q} ${low}H${m + q}Q${m} ${low} ${m} ${low - q}V${top + q}Q${m} ${top} ${m + q} ${top}Z`
  const x1 = tall ? 118 : 262, x2 = W - x1
  const spots = [[x1, top], [x2, top], [x2, low], [x1, low]]
  svg.innerHTML = `<g id="wood" fill="none" stroke-linejoin="round"><path d="${d}" stroke="#b8260f" stroke-width="46" transform="translate(0 8)"/><path id="way" d="${d}" stroke="#f4cf9a" stroke-width="44"/><path d="${d}" stroke="#c98d48" stroke-width="27"/><path d="${d}" stroke="#f4cf9a" stroke-width="17"/><path d="${d}" stroke="#a8692a" stroke-width="44" stroke-dasharray="2.5 128"/></g>` +
    `<g id="toys">${spots.map(([x, y], i) => `<g transform="translate(${x} ${y - 27}) scale(${tall ? .8 : 1})"><g class="stop" data-i="${i}">${toys[i]}</g></g>`).join('')}</g><g id="smoke"></g><g id="train"></g>` +
    spots.map(([x, y], i) => `<g transform="translate(${x} ${y + (tall ? 0 : 0)})"><rect x="${-games[i].sign.length * 5.7 - 14}" y="18" width="${games[i].sign.length * 11.4 + 28}" height="31" rx="8" fill="#ffd23e"/><text class="sign" y="40">${games[i].sign}</text></g>`).join('')
  path = $('#way'); long = path.getTotalLength()
  samples = Array.from({ length: Math.ceil(long / 5) }, (_, i) => path.getPointAtLength(i * 5))
  stops = spots.map(([x, y]) => near(x, y)).map(v => (v + GAP * 2) % long)
  const cars = [['#17a7e0', ''], ['#ff8fc4', 'L'], ['#fff', 'I'], ['#3bb54a', 'A'], ['#ffd23e', 'R']]
  $('#train').innerHTML = cars.map(([c, t], i) => `<g class="car"><rect x="-32" y="-19" width="64" height="42" rx="9" fill="#00000030"/>${[-20, 20].map(x => `<rect x="${x - 8}" y="-25" width="16" height="50" rx="4" fill="#2b0a05"/>`).join('')}${i < 4 ? '<path d="M-32 0H-44" stroke="#c9d3da" stroke-width="7"/>' : ''}<rect x="-32" y="-20" width="64" height="40" rx="9" fill="${c}"/>${i ? `<rect x="-17" y="-17" width="34" height="34" rx="6" fill="#fff"/><text class="block" y="11" fill="${c === '#fff' ? '#e23a26' : c === '#ffd23e' ? '#e29a00' : c}">${t}</text>` : '<rect x="-26" y="-14" width="26" height="28" rx="5" fill="#0c6f9c"/><circle cx="14" cy="0" r="9" fill="#2b0a05"/><circle cx="14" cy="0" r="5" fill="#fff"/>'}</g>`).join('')
  const nav = $('#stops'); nav.innerHTML = ''
  spots.forEach(([x, y], i) => {
    const b = document.createElement('button'); b.textContent = games[i].name; b.style.cssText = `left:${x / W * 100}%;top:${(y - 70) / H * 100}%;width:${(tall ? 168 : 210) / W * 100}%;height:${(tall ? 128 : 150) / H * 100}%`
    b.onclick = () => { to = stops[i]; choose(i) }; nav.append(b)
  })
  if (here < 0) { at = to = stops[0]; choose(0) } else { at = k * long; to = stops[here]; mark() }
  place(); grab()
}
function near(x, y) { let best = 0, d = 1e9; samples.forEach((p, i) => { const e = (p.x - x) ** 2 + (p.y - y) ** 2; if (e < d) { d = e; best = i * 5 } }); return best }
const wrap = v => (v % long + long) % long, turn = (a, b) => { let d = wrap(b - a); return d > long / 2 ? d - long : d }
function place() {
  document.querySelectorAll('.car').forEach((g, i) => {
    const m = at - i * GAP, a = path.getPointAtLength(wrap(m + 19)), b = path.getPointAtLength(wrap(m - 19))
    g.setAttribute('transform', `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${Math.atan2(a.y - b.y, a.x - b.x) * 57.2958})`)
  })
}
const mark = () => document.querySelectorAll('.stop').forEach(s => s.classList.toggle('here', +s.dataset.i === here))
function choose(i) {
  if (i === here) return
  here = i; mark()
  const g = games[i]; $('#game h2').textContent = g.name; $('#game .what').textContent = g.what; $('#game .keys').textContent = g.keys
  $('#game .go').replaceChildren(...[['Play', g.url], ...(g.more || [])].map(([t, u], n) => { const a = document.createElement('a'); a.href = u; a.textContent = t; if (!n) a.className = 'play'; return a }))
}

// ---- Driving it -----------------------------------------------------------

function grab() {
  const t = $('#train'); let moved, from
  const where = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return near(p.x, p.y) }
  t.onpointerdown = e => { t.setPointerCapture(e.pointerId); held = true; moved = false; from = turn(at, where(e)); t.classList.add('held') }
  t.onpointermove = e => { if (!held) return; const d = turn(at, where(e) - from); if (Math.abs(d) > 4) moved = true; if (moved) { at = to = wrap(at + Math.max(-60, Math.min(60, d))); speed = d; place(); const i = closest(); choose(i) } }
  t.onpointerup = t.onpointercancel = () => { if (!held) return; held = false; t.classList.remove('held'); if (moved) to = stops[closest()]; else whistle() }
}
const closest = () => stops.reduce((b, s, i) => Math.abs(turn(at, s)) < Math.abs(turn(at, stops[b])) ? i : b, 0)
let ears
function whistle() {
  puff(5); ears ||= new AudioContext(); const t = ears.currentTime
  for (const [f, s, l] of [[880, 0, .18], [660, 0, .18], [880, .26, .5], [660, .26, .5]]) { const a = ears.createOscillator(), g = ears.createGain(); a.type = 'triangle'; a.frequency.value = f; g.gain.setValueAtTime(0, t + s); g.gain.linearRampToValueAtTime(.12, t + s + .03); g.gain.setValueAtTime(.12, t + s + l); g.gain.linearRampToValueAtTime(0, t + s + l + .09); a.connect(g).connect(ears.destination); a.start(t + s); a.stop(t + s + l + .1) }
}
let puffs = []
function puff(n = 1) { if (calm.matches) return; const p = path.getPointAtLength(wrap(at + 14)); while (n--) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('class', 'puff'); $('#smoke').append(c); puffs.push({ c, x: p.x, y: p.y, dx: Math.random() * 34 - 17, t: -n * 90 }) } }
let last = 0, since = 0
function frame(t) {
  const ms = Math.min(50, t - last); last = t
  if (!held) {
    const d = turn(at, to)
    if (Math.abs(d) < .6) { if (at !== to) { at = to; place() } speed = 0 } else {
      const want = Math.sign(d) * Math.min(620, Math.abs(d) * 2.6 + 24); speed += (want - speed) * Math.min(1, ms / 160)
      at = calm.matches ? to : wrap(at + speed * ms / 1000); place()
      if ((since += Math.abs(speed) * ms / 1000) > 46) { since = 0; puff() }
    }
  } else if (Math.abs(speed) > 8) { speed = 0; puff() }
  puffs = puffs.filter(p => { p.t += ms; const k = p.t / 1100; if (k >= 1) { p.c.remove(); return false } if (k > 0) { p.c.setAttribute('cx', p.x + p.dx * k); p.c.setAttribute('cy', p.y - 60 * k); p.c.setAttribute('r', 6 + 15 * k); p.c.setAttribute('opacity', .9 * (1 - k)) } return true })
  requestAnimationFrame(frame)
}
addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: 3, ArrowUp: 3 }[e.key]; if (k) { e.preventDefault(); const i = (here + k) % 4; to = stops[i]; choose(i) } })
addEventListener('resize', build); build(); requestAnimationFrame(frame)
