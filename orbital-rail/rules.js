// Orbital Rail without the picture: planets, rails, signals and trains.
// Positions run from 0 to 100 across and 0 to 100 down. Rail is counted in the same units.

export const SECTORS = [
  { name: 'First orbit', goal: 8, every: 4.6, speed: 15, rail: 180, at: [[16, 58], [52, 20], [84, 70]] },
  { name: 'The belt', goal: 12, every: 4.0, speed: 16, rail: 215, at: [[14, 30], [56, 16], [86, 54], [34, 80]] },
  { name: 'Two moons', goal: 15, every: 3.6, speed: 17, rail: 235, at: [[12, 60], [38, 20], [64, 78], [88, 28]] },
  { name: 'Ringside', goal: 18, every: 3.2, speed: 18, rail: 290, at: [[12, 52], [36, 16], [70, 20], [88, 66], [40, 84]] },
  { name: 'Far side', goal: 22, every: 2.8, speed: 19, rail: 310, at: [[10, 24], [46, 48], [88, 22], [82, 80], [18, 82]] },
  { name: 'Deep space', goal: 28, every: 2.5, speed: 20, rail: 380, at: [[10, 46], [34, 14], [68, 14], [90, 48], [66, 84], [26, 82]] }
]
export const NAMES = ['Tamatar', 'Haldi', 'Gulabi', 'Aasman', 'Doodh', 'Nimbu']
const LEN = 5.2, GAP = 7.2, SIDE = 1.5

export class Network {
  constructor(sector, random = Math.random, ratio = 1) {
    const s = SECTORS[sector]
    this.sector = s; this.random = random; this.ratio = ratio       // ratio: how wide the map is for its height
    this.planets = s.at.map(([x, y], i) => ({ id: i, x, y, held: false, name: NAMES[i], got: 0 }))
    this.rails = []; this.trains = []; this.time = 0; this.next = 1.2; this.delivered = 0; this.spare = 3; this.crashes = []; this.state = 'playing'; this.made = 0
  }
  // Distances look the same on a wide screen and a tall one.
  gap(a, b) { const k = Math.sqrt(this.ratio); return Math.hypot((a.x - b.x) * k, (a.y - b.y) / k) }
  get left() { return this.sector.rail - this.rails.reduce((n, r) => n + r.length * r.lines, 0) }
  between(a, b) { return this.rails.find(r => (r.a === a && r.b === b) || (r.a === b && r.b === a)) }
  // Draws a rail, or a second one beside it. Says why when it can't.
  build(a, b) {
    if (a === b) return 'same'
    const r = this.between(a, b), length = r ? r.length : this.gap(this.planets[a], this.planets[b])
    if (r && r.lines === 2) return 'full'
    if (length > this.left + 1e-9) return 'short'
    if (r) r.lines = 2; else this.rails.push({ a, b, length, lines: 1, stop: false })
    return 'built'
  }
  remove(r) {
    if (this.trains.some(t => t.rail === r)) return false
    this.rails.splice(this.rails.indexOf(r), 1); return true
  }
  route(from, to) {
    const cost = { [from]: 0 }, before = {}, open = new Set([from])
    while (open.size) {
      const at = [...open].reduce((p, q) => cost[p] <= cost[q] ? p : q); open.delete(at); if (at === to) break
      for (const r of this.rails) {
        const on = r.a === at ? r.b : r.b === at ? r.a : null; if (on === null) continue
        const c = cost[at] + r.length; if (!(on in cost) || c < cost[on]) { cost[on] = c; before[on] = at; open.add(on) }
      }
    }
    if (!(to in cost)) return null
    const path = [to]; while (path[0] !== from) path.unshift(before[path[0]])
    return path
  }
  send() {
    const reach = []
    for (const p of this.planets) for (const q of this.planets) if (p !== q && this.route(p.id, q.id)) reach.push([p.id, q.id])
    if (!reach.length || this.trains.length > 14) return
    const [from, to] = reach[Math.floor(this.random() * reach.length)]
    this.trains.push({ id: ++this.made, at: from, to, rail: null, go: true, pos: 0, wait: 0, still: false })
  }
  // Where a train is: along its rail from a to b, on the left line when there are two.
  spot(t) {
    if (!t.rail) { const p = this.planets[t.at]; return { x: p.x, y: p.y, turn: 0 } }
    const a = this.planets[t.rail.a], b = this.planets[t.rail.b], k = t.pos / t.rail.length
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, side: t.rail.lines === 2 ? (t.go ? 1 : -1) * SIDE : 0 }
  }
  step(dt) {
    if (this.state !== 'playing') return
    this.time += dt; this.next -= dt
    if (this.next <= 0) { this.send(); this.next += this.sector.every }
    const sp = this.sector.speed
    for (const t of this.trains) {
      if (!t.rail) {
        if (t.at === t.to) { t.done = true; this.delivered++; this.planets[t.at].got = this.time; continue }
        t.still = true
        if (this.planets[t.at].held) continue
        const path = this.route(t.at, t.to); if (!path) continue
        const r = this.between(path[0], path[1]), go = r.a === t.at, start = go ? 0 : r.length
        if (this.trains.some(o => o.rail === r && o.go === go && Math.abs(o.pos - start) < GAP)) continue
        t.rail = r; t.go = go; t.pos = start; t.still = false; continue
      }
      const r = t.rail, far = t.go ? t.pos : r.length - t.pos, mid = r.length / 2
      let free = Infinity
      if (r.stop && far < mid - 1) free = mid - 3.4 - far
      for (const o of this.trains) if (o !== t && o.rail === r && o.go === t.go) { const f = (t.go ? o.pos : r.length - o.pos) - far; if (f > 0 || (f === 0 && o.id < t.id)) free = Math.min(free, f - GAP) }
      const move = Math.max(0, Math.min(sp * dt, free)); t.still = move < 1e-6
      t.pos += t.go ? move : -move
      if (far + move >= r.length) { t.at = t.go ? r.b : r.a; t.rail = null }
    }
    // Two trains nose to nose on a single line.
    for (const t of this.trains) for (const o of this.trains) if (t.id < o.id && !t.done && !o.done && t.rail && t.rail === o.rail && t.go !== o.go && t.rail.lines === 1 && Math.abs(t.pos - o.pos) < LEN) {
      t.done = o.done = true; this.spare--; this.crashes.push({ ...this.spot({ ...t, pos: (t.pos + o.pos) / 2 }), time: this.time })
    }
    this.trains = this.trains.filter(t => !t.done)
    if (this.spare <= 0) this.state = 'lost'; else if (this.delivered >= this.sector.goal) this.state = 'won'
  }
  // Two trains that will meet, so the picture can warn.
  danger() {
    const out = []
    for (const t of this.trains) for (const o of this.trains) if (t.id < o.id && t.rail && t.rail === o.rail && t.go !== o.go && t.rail.lines === 1 && (t.go ? o.pos > t.pos : o.pos < t.pos)) out.push({ ...this.spot({ ...t, pos: (t.pos + o.pos) / 2 }), far: Math.abs(t.pos - o.pos) })
    return out
  }
}
