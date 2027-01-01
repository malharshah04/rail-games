import test from 'node:test'
import assert from 'node:assert/strict'
import { Network, SECTORS } from './rules.js'
const dice = list => { let i = 0; return () => list[i++ % list.length] }
const run = (n, s) => { for (let i = 0; i < s * 50; i++) n.step(.02) }

test('rail is limited and comes back when removed', () => {
  const n = new Network(0), all = n.left
  assert.equal(n.build(0, 1), 'built'); assert.equal(n.build(1, 0), 'built'); assert.equal(n.rails[0].lines, 2); assert.equal(n.build(0, 1), 'full')
  assert.ok(n.left < all); assert.equal(n.build(1, 1), 'same')
  n.build(1, 2); assert.equal(n.build(0, 2), 'short')
  n.remove(n.rails[1]); n.remove(n.rails[0]); assert.ok(Math.abs(n.left - all) < 1e-9)
})
test('a train goes the whole way and counts', () => {
  const n = new Network(0, () => 0); n.build(0, 1); run(n, 1.3); assert.equal(n.trains.length, 1); run(n, 5); assert.ok(n.delivered >= 1)
})
test('head-on on one line costs a spare, two lines are safe', () => {
  for (const lines of [1, 2]) {
    const n = new Network(0, dice([0, .99])); for (let i = 0; i < lines; i++) n.build(0, 1)
    n.sector = { ...n.sector, every: .2, goal: 99 }; run(n, 4)
    assert.equal(n.spare < 3, lines === 1)
  }
})
test('a red signal and a held planet stop trains, and they queue', () => {
  const n = new Network(0, () => 0); n.build(0, 1); n.rails[0].stop = true; n.sector = { ...n.sector, every: 1 }; run(n, 8)
  const on = n.trains.filter(t => t.rail); assert.ok(on.length >= 2); assert.ok(on.every(t => t.pos < n.rails[0].length / 2)); assert.equal(n.delivered, 0); assert.ok(Math.abs(on[0].pos - on[1].pos) >= 7)
  n.rails[0].stop = false; n.planets[0].held = true; const c = n.trains.length; run(n, 6); assert.ok(n.delivered > 0); assert.ok(n.trains.every(t => !t.rail)); assert.ok(c > 0)
})
test('winning and losing', () => {
  const n = new Network(0, () => 0); n.build(0, 1); run(n, 90); assert.equal(n.state, 'won'); assert.equal(n.delivered, SECTORS[0].goal)
  const m = new Network(0, dice([0, .99])); m.build(0, 1); m.sector = { ...m.sector, every: .5, goal: 99 }; run(m, 40); assert.equal(m.state, 'lost')
})
test('every sector can be joined up with the rail it gives, on wide and tall screens', () => {
  for (const ratio of [1.9, 1, .55]) SECTORS.forEach((s, k) => {
    const n = new Network(k, Math.random, ratio), inn = [0]; let used = 0
    while (inn.length < n.planets.length) { let b = null; for (const i of inn) for (const p of n.planets) if (!inn.includes(p.id)) { const d = n.gap(n.planets[i], p); if (!b || d < b[0]) b = [d, i, p.id] } used += b[0]; assert.equal(n.build(b[1], b[2]), 'built', `${s.name} ${ratio}`); inn.push(b[2]) }
    console.log(s.name, ratio, 'joined with', Math.round(used), 'of', s.rail)
  })
})
