import { Network, SECTORS } from './rules.js'
const $ = id => document.getElementById(id), canvas = $('space'), c = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)')
const INK = '#07291f', CREAM = '#ffeec2', COLORS = [['#ff5a3c', '#c93418'], ['#ffc62b', '#e39a00'], ['#ff9fd0', '#e0609f'], ['#7cccff', '#2f92d8'], ['#fffaf0', '#c9bfa6'], ['#b9e23f', '#7ba50f']]
let W, H, U, ratio, box, net, sector = 0, on = false, demo = true, taking = false, from = null, finger = null, moved = false, sparks = [], far = 0
let best = 0; try { best = Math.min(SECTORS.length - 1, +localStorage.orbital || 0) } catch {}

// ---- Size ---------------------------------------------------------------

function size() {
  const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0)
  const tall = W < 700, x = W * .07 + 20, y = demo ? 40 : tall ? 120 : 88, low = demo ? 40 : tall ? 120 : 92
  box = [x, y, W - 2 * x, H - y - low]; if (demo && !tall) box = [W * .55, 50, W * .38, H - 110]; if (demo && tall) box = [34, 44, W - 68, H * .2]
  const r = box[2] / box[3]; U = Math.sqrt(box[2] * box[3]) / 100
  if (net && Math.abs(r - ratio) > .01) { net.ratio = r; for (const q of net.rails) { const k = net.gap(net.planets[q.a], net.planets[q.b]) / q.length; q.length *= k; for (const t of net.trains) if (t.rail === q) t.pos *= k } }
  ratio = r
}
const px = p => [box[0] + p.x / 100 * box[2], box[1] + p.y / 100 * box[3]], R = () => Math.max(25, Math.min(U * 7.2, 58))
addEventListener('resize', size)

// ---- Drawing ------------------------------------------------------------

const stars = Array.from({ length: 90 }, (_, i) => [(i * .61803) % 1, (i * .7548) % 1, 1 + i % 4, i % 9])
const disc = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
// Each planet has its own pattern, so colour is never the only clue. The same pattern is on the cargo.
function pattern(i, r, t) {
  const [, d] = COLORS[i]; c.fillStyle = c.strokeStyle = d; c.lineCap = 'butt'
  if (i === 0) for (const [x, y, q] of [[-.45, -.3, .24], [.38, .1, .3], [-.2, .55, .17], [.3, -.6, .14]]) { c.beginPath(); c.arc(x * r, y * r, q * r, 0, 7); c.fill() }
  if (i === 1) for (const y of [-.6, -.1, .4]) c.fillRect(-r, y * r, 2 * r, r * .24)
  if (i === 2) { c.beginPath(); c.arc(r * .55, 0, r * 1.05, 0, 7); c.fill() }
  if (i === 3) { c.lineWidth = r * .2; for (const q of [.3, .72]) { c.beginPath(); c.arc(0, 0, q * r, 0, 7); c.stroke() } }
  if (i === 4) { c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, -r); c.lineTo(-r, r); c.fill() }
  if (i === 5) { c.lineWidth = r * .22; for (const x of [-.9, -.2, .5]) { c.beginPath(); c.moveTo(x * r, -r); c.lineTo((x + .5) * r, 0); c.lineTo(x * r, r); c.stroke() } }
}
function rail(x1, y1, x2, y2, a = 1, color = CREAM) {
  const l = Math.hypot(x2 - x1, y2 - y1); c.save(); c.globalAlpha = a; c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1)); c.fillStyle = color
  const w = U * .62; for (let x = 4; x < l; x += Math.max(9, U * 1.55)) c.fillRect(x, -w * 1.75, Math.max(3, U * .42), w * 3.5)
  c.fillStyle = INK; c.fillRect(0, -w - 2, l, 2); c.fillRect(0, w - 2, l, 2); c.fillStyle = color; c.fillRect(0, -w - 1.5, l, 2.6); c.fillRect(0, w - 1.1, l, 2.6); c.restore()
}
const side = (a, b, n) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * n * U, (b[0] - a[0]) / l * n * U] }
function draw(t) {
  c.fillStyle = '#0b4034'; c.fillRect(0, 0, W, H)
  for (const [x, y, s, k] of stars) { const X = x * W, Y = y * H, q = s * (calm.matches ? 1 : .75 + .35 * Math.sin(t / 700 + k)); c.fillStyle = k === 3 ? '#ffc62b' : '#3c7a66'; c.fillRect(X - q * 1.8, Y - .8, q * 3.6, 1.6); c.fillRect(X - .8, Y - q * 1.8, 1.6, q * 3.6) }
  for (const r of net.rails) {
    const a = px(net.planets[r.a]), b = px(net.planets[r.b]), glow = taking && finger && hitRail(finger) === r
    for (const n of r.lines === 2 ? [-1.5, 1.5] : [0]) { const [x, y] = side(a, b, n); rail(a[0] + x, a[1] + y, b[0] + x, b[1] + y, 1, glow ? '#ff5a3c' : CREAM) }
  }
  if (from !== null && finger && moved) {
    const a = px(net.planets[from]), p = hitPlanet(finger), b = p === null || p === from ? finger : px(net.planets[p]), known = p !== null && net.between(from, p), need = p !== null && p !== from ? (known ? known.length : net.gap(net.planets[from], net.planets[p])) : Math.hypot(b[0] - a[0], b[1] - a[1]) / U
    rail(a[0], a[1], b[0], b[1], .75, need > net.left ? '#ff5a3c' : '#ffc62b')
  }
  for (const d of net.danger()) { const [x, y] = px(d), k = Math.max(0, 1 - d.far / 60); if (k > .15) { c.strokeStyle = '#ff5a3c'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, U * 2.3 + (calm.matches ? 0 : Math.sin(t / 90) * U * .5), 0, 7); c.stroke(); c.fillStyle = '#ff5a3c'; c.font = `800 ${U * 3}px Albert`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', x, y + 1) } }
  for (const r of net.rails) {
    const a = px(net.planets[r.a]), b = px(net.planets[r.b]), [sx, sy] = side(a, b, r.lines === 2 ? 4.3 : 3), x = (a[0] + b[0]) / 2 + sx, y = (a[1] + b[1]) / 2 + sy, q = Math.max(8, U * 1.15)
    r.lamp = [x, y]; c.fillStyle = INK; c.beginPath(); c.roundRect(x - q * 2.1, y - q * 1.25, q * 4.2, q * 2.5, q); c.fill()
    disc(x - q * .95, y, q * .78, r.stop ? '#ff5a3c' : '#1f4f41'); disc(x + q * .95, y, q * .78, r.stop ? '#1f4f41' : '#7dff8a')
  }
  for (const tr of net.trains) if (tr.rail) train(tr, t)
  for (const p of net.planets) planet(p, t)
  sparks = sparks.filter(s => { s.t += .016; if (s.t > .9) return false; c.globalAlpha = 1 - s.t / .9; disc(s.x + s.dx * s.t, s.y + s.dy * s.t, s.r, s.f); c.globalAlpha = 1; return true })
}
function planet(p, t) {
  const [x, y] = px(p), since = net.time - p.got, pop = p.got && since < .35 && !calm.matches ? 1 + .14 * Math.sin(since / .35 * Math.PI) : 1, r = R() * pop, waiting = net.trains.filter(q => !q.rail && q.at === p.id)
  c.save(); c.translate(x, y); disc(0, 0, r + 5, '#0b4034'); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); c.fillStyle = COLORS[p.id][0]; c.fillRect(-r, -r, 2 * r, 2 * r); c.rotate(-.35); pattern(p.id, r); c.restore()
  if (p.id === 3) { c.strokeStyle = CREAM; c.lineWidth = Math.max(3, U * .5); c.beginPath(); c.ellipse(x, y, r * 1.5, r * .36, -.3, .35, 2.8); c.stroke() }
  if (from === p.id || p.held) { c.strokeStyle = p.held ? '#ff5a3c' : '#ffc62b'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r + 7, 0, 7); c.stroke() }
  if (p.held) { c.fillStyle = '#ff5a3c'; c.beginPath(); c.roundRect(x - r * .62, y - r * .25, r * 1.24, r * .5, 5); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - r * .42, y - 2.5, r * .84, 5) }
  if (!demo) { c.font = `800 ${Math.max(14, U * 2)}px Albert`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = CREAM; c.fillText(p.name, x, y + r + Math.max(20, U * 3)) }
  waiting.forEach((q, i) => { const X = x + r * .95 + i * 15, Y = y - r * .75; c.save(); c.translate(X, Y); cargo(q.to, 8.5); c.restore() })
}
function cargo(i, r) { c.fillStyle = INK; c.fillRect(-r - 2, -r - 2, 2 * r + 4, 2 * r + 4); c.save(); c.beginPath(); c.rect(-r, -r, 2 * r, 2 * r); c.clip(); c.fillStyle = COLORS[i][0]; c.fillRect(-r, -r, 2 * r, 2 * r); pattern(i, r); c.restore() }
function train(tr, t) {
  const a = px(net.planets[tr.rail.a]), b = px(net.planets[tr.rail.b]), s = net.spot(tr), [X, Y] = px(s), [ox, oy] = s.side ? side(a, b, s.side) : [0, 0], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + (tr.go ? 0 : Math.PI), q = Math.max(1, U / 7.4)
  c.save(); c.translate(X + ox, Y + oy); c.rotate(ang)
  c.fillStyle = INK; c.fillRect(-30 * q, -2 * q, 34 * q, 4 * q)
  c.save(); c.translate(-20 * q, 0); c.rotate(-ang); c.rotate(ang); cargo(tr.to, 10 * q); c.restore()
  c.fillStyle = INK; c.beginPath(); c.roundRect(-5 * q, -11 * q, 30 * q, 22 * q, 6 * q); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-3 * q, -9 * q, 26 * q, 18 * q, 5 * q); c.fill(); c.fillStyle = '#123'; c.fillRect(12 * q, -7 * q, 5 * q, 14 * q); disc(3 * q, 0, 4 * q, '#ff5a3c')
  c.restore()
}

// ---- Touch, mouse and keys --------------------------------------------------

const spot = e => [e.clientX, e.clientY], close = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const hitPlanet = p => { const q = net.planets.find(k => close(px(k), p) < R() + 12); return q ? q.id : null }
function hitRail(p) { let b = null, d = 20; for (const r of net.rails) { const [x1, y1] = px(net.planets[r.a]), [x2, y2] = px(net.planets[r.b]), l = (x2 - x1) ** 2 + (y2 - y1) ** 2, k = Math.max(0, Math.min(1, ((p[0] - x1) * (x2 - x1) + (p[1] - y1) * (y2 - y1)) / l)), e = close(p, [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k]); if (e < d) { d = e; b = r } } return b }
const hitLamp = p => net.rails.find(r => r.lamp && close(r.lamp, p) < 26)
let down = null
canvas.addEventListener('pointerdown', e => { if (demo || net.state !== 'playing') return; canvas.setPointerCapture(e.pointerId); finger = down = spot(e); moved = false; const s = hitLamp(finger); from = s || taking ? null : hitPlanet(finger) })
canvas.addEventListener('pointermove', e => { if (demo) return; finger = spot(e); if (down && close(finger, down) > 14) moved = true; canvas.style.cursor = taking ? 'crosshair' : hitLamp(finger) || hitPlanet(finger) !== null ? 'pointer' : '' })
canvas.addEventListener('pointerup', e => {
  if (!down) return; const p = spot(e); down = null
  if (moved && from !== null) { const to = hitPlanet(p); if (to !== null && to !== from) lay(from, to) }
  else if (!moved) { const s = hitLamp(p), r = hitRail(p), q = hitPlanet(p); if (taking) { if (r) lift(r) } else if (s) flip(s); else if (q !== null) hold(q) }
  from = null; if (e.pointerType !== 'mouse') finger = null
})
canvas.addEventListener('pointercancel', () => { down = from = finger = null })
function lay(a, b) { const r = net.build(a, b); tone(r === 'built' ? 330 : 120); say(r === 'built' ? (net.between(a, b).lines === 2 ? 'Second line laid' : '') : r === 'full' ? 'Two lines is the most' : r === 'short' ? 'Not enough rail left' : '') }
function lift(r) { if (net.remove(r)) tone(220); else say('A train is on it') }
function flip(r) { r.stop = !r.stop; tone(r.stop ? 200 : 420); say(r.stop ? 'Signal red' : 'Signal green', true) }
function hold(i) { const p = net.planets[i]; p.held = !p.held; tone(p.held ? 200 : 420); say(p.held ? `${p.name} holds its trains` : `${p.name} is open`) }
let first = null, holding = false
addEventListener('keydown', e => {
  if (demo || !$('end').hidden) return
  const n = /^Digit([1-6])$/.exec(e.code)
  if (e.code === 'Space' && !e.target.closest('button')) { e.preventDefault(); $('go').click() }
  else if (e.key.toLowerCase() === 'h') { holding = true; say('Hold which planet?') }
  else if (n && +n[1] <= net.planets.length) {
    const i = n[1] - 1; if (holding) { holding = false; hold(i) } else if (first === null) { first = from = i } else { const r = net.between(first, i); if (e.shiftKey) { if (r) flip(r) } else if (first !== i) lay(first, i); first = from = null }
  } else if (e.key === 'Escape') first = from = null
})

// ---- Sound, messages and screens ------------------------------------------------

let ears = null, quiet
function tone(f, l = .09, type = 'triangle') { if (!ears) return; const o = ears.createOscillator(), g = ears.createGain(), t = ears.currentTime; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + l); o.connect(g).connect(ears.destination); o.start(); o.stop(t + l) }
$('sound').onclick = e => { const s = !ears; if (s) ears = new AudioContext(); else { ears.close(); ears = null } e.target.textContent = s ? 'Sound on' : 'Sound off'; e.target.setAttribute('aria-pressed', s); tone(440) }
function say(t, soft) { if (!t || soft && !document.activeElement.matches('canvas:focus-visible')) return; $('say').textContent = t; $('say').classList.add('on'); clearTimeout(quiet); quiet = setTimeout(() => $('say').classList.remove('on'), 1700) }
const engine = '<svg viewBox="0 0 42 24"><rect x="2" y="3" width="36" height="17" rx="6" fill="#fff"/><rect x="25" y="6" width="7" height="8" fill="#123"/><circle cx="12" cy="20" r="4" fill="#ff5a3c"/><circle cx="29" cy="20" r="4" fill="#ff5a3c"/></svg>'
$('spare').innerHTML = engine.repeat(3)
let shown = ''
function counts() {
  const k = [sector, net.delivered, net.spare, net.left.toFixed(1)].join(); if (k === shown) return; shown = k
  $('name').textContent = net.sector.name; $('count').textContent = `${net.delivered} of ${net.sector.goal}`; $('rail').querySelector('u').style.width = net.left / net.sector.rail * 100 + '%'; $('rail').classList.toggle('low', net.left < 30)
  ;[...$('spare').children].forEach((s, i) => s.classList.toggle('gone', i >= net.spare)); $('spare').setAttribute('aria-label', `${net.spare} trains to spare`)
}
const going = v => { on = v; $('go').textContent = v ? 'Pause' : net.time ? 'Go on' : 'Send trains' }
function play(i) {
  sector = i; demo = false; size(); net = new Network(i, Math.random, ratio); going(false); take(false); sparks = []
  for (const k of ['front', 'end']) $(k).hidden = true; for (const k of ['top', 'bottom']) $(k).hidden = false
  counts(); canvas.focus({ preventScroll: true }); say('Lay some rail, then send the trains')
}
const take = v => { taking = v; $('take').setAttribute('aria-pressed', v); if (v) say('Press the rail to take up') }
$('go').onclick = () => { if (!net.rails.length) return say('Lay some rail first'); going(!on) }
$('take').onclick = () => take(!taking); $('again').onclick = () => play(sector)
function front() {
  demo = true; on = true; for (const k of ['top', 'bottom', 'end']) $(k).hidden = true; $('front').hidden = false
  size(); net = new Network(3, Math.random, ratio); net.sector = { ...net.sector, goal: 1e9, rail: 1e9, every: 1.6, speed: 12 }; for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 4]]) { net.build(a, b); net.build(a, b) }
  $('sectors').replaceChildren(...SECTORS.map((s, i) => { const b = document.createElement('button'); b.textContent = s.name; b.disabled = i > best; if (i === best) b.className = 'big'; if (b.disabled) b.title = 'Finish the sector before it first'; b.onclick = () => play(i); return b }))
}
$('map').onclick = front
function finish() {
  const won = net.state === 'won', lastOne = sector === SECTORS.length - 1; on = false
  if (won && sector + 1 > best && !lastOne) { best = sector + 1; try { localStorage.orbital = best } catch {} }
  $('end').className = won ? '' : 'lost'; $('verdict').textContent = won ? lastOne ? 'All home!' : 'Delivered!' : 'Off the rails'
  $('tally').textContent = `${net.delivered} of ${net.sector.goal} trains home in ${Math.floor(net.time / 60)}:${String(Math.floor(net.time % 60)).padStart(2, '0')}${won ? `, ${net.spare} to spare` : ''}`
  $('onward').textContent = won && !lastOne ? SECTORS[sector + 1].name : 'Play again'; $('onward').onclick = () => play(won && !lastOne ? sector + 1 : sector)
  setTimeout(() => { $('end').hidden = false; $('onward').focus() }, won ? 500 : 1100)
}

// ---- Go ------------------------------------------------------------------------

let last = 0
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000); last = t
  if (on && net.state === 'playing' && !(demo && calm.matches)) {
    const d = net.delivered, k = net.crashes.length; net.step(dt)
    if (net.delivered > d && !demo) { tone(660, .12); setTimeout(() => tone(880, .16), 90) }
    if (net.crashes.length > k) { const [x, y] = px(net.crashes.at(-1)); for (let i = 0; i < 26; i++) { const a = Math.random() * 7, v = 60 + Math.random() * 190; sparks.push({ x, y, dx: Math.cos(a) * v, dy: Math.sin(a) * v, r: 3 + Math.random() * 7, t: 0, f: ['#ff5a3c', '#ffc62b', '#fff'][i % 3] }) } tone(70, .5, 'sawtooth'); say(net.spare ? 'Crash!' : 'That was the last one') }
    if (net.state !== 'playing') finish()
  }
  if (!demo) counts(); draw(t); requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange', () => { if (document.hidden && on && !demo) going(false) })
front(); requestAnimationFrame(frame)
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js')
