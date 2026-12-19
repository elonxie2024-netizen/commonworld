import test from 'node:test';
import assert from 'node:assert/strict';
import {Engine} from '../../dist/engine-api.js';
import {detect, resolveChoice, KINDS} from '../../dist/sim/life_events.js';
import {IMPACT, sway} from '../../dist/sim/life_impact.js';
import {SCENES} from '../../dist/sim/life_scenes.js';

function setup(flow) {
  const g = new Engine(); g.create({population: 1200, seed: 42}); g.command(`life flow ${flow ? 'on' : 'off'}`); g.step(8);
  const p = [...g.sim.people.values()].filter(x => x.age >= 28 && x.age <= 50).sort((a, b) => b.wealth - a.wealth)[0];
  g.playAs(p.id); g.life.apply(g.sim, p, {dw: 600}); const person = g.sim.people.get(p.id);
  const c = g.sim.countries.get(person.country); c.stability = 50; c.prosperity = 50; c.food = 50;
  return {g, p: person, c, get: () => g.sim.countries.get(c.id)};
}
const stats = c => [c.food, c.stability, c.prosperity, c.research, c.treasury].join();

test('every impact names a real choice, situation or firm move', () => {
  const scene = new Set(SCENES.flatMap(s => s.opts.map(o => `${s.id}/${o.id}`)));
  for (const key of Object.keys(IMPACT)) { const [k] = key.split('/'); assert.ok(scene.has(key) || KINDS.includes(k) || ['found', 'close', 'move'].includes(k), key); }
});

test('with the switch on a firm changes the country, and with it off it does not', () => {
  const on = setup(true), off = setup(false), before = stats(off.get());
  const r = on.g.business('found', 'mill'); assert.ok(on.get().prosperity > 50, 'founding a firm lifts prosperity'); assert.match(r.view.log[0].text, /felt it: prosperity \+/);
  const q = off.g.business('found', 'mill'); assert.equal(stats(off.get()), before); assert.doesNotMatch(q.view.log[0].text, /felt it/);
});

test('situations and pop-ups move the country too, and the journal says how', () => {
  const s = setup(true); const ch = {kind: 'scene', year: s.g.sim.year, season: 0, data: {scene: 'ally'}, options: [{id: 'call', enabled: true}]};
  const out = resolveChoice(s.g.sim, s.g.life, s.p, ch, 'call');
  assert.equal(s.get().stability, 51.2); assert.match(out.text, /felt it: stability \+1.2/);
});

test('one year of choices can only move a country so far', () => {
  const s = setup(true);
  for (let i = 0; i < 20; i++) sway(s.g.sim, s.g.life, s.c.id, 'famine/granary', true, s.p);
  assert.equal(s.get().food, 55); assert.equal(s.get().stability, 54);
  const copy = new Engine(); copy.importSave(s.g.exportSave()); sway(copy.sim, copy.life, s.c.id, 'famine/granary', true, null);
  assert.equal(copy.sim.countries.get(s.c.id).food, 55, 'the limit survives a save');
});

test('a public deed is reported in the papers', () => {
  const s = setup(true); sway(s.g.sim, s.g.life, s.c.id, 'famine/granary', true, s.p);
  assert.ok(s.g.snapshot().world.stories.some(x => /opens their stores/.test(x.head)));
});
