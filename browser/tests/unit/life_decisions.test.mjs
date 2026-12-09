import test from 'node:test';
import assert from 'node:assert/strict';
import {Engine} from '../../dist/engine-api.js';
import {detect, resolveChoice, KINDS} from '../../dist/sim/life_events.js';
import {CATEGORY, CATEGORIES} from '../../dist/sim/life_decisions.js';

const g = new Engine(); g.create({population: 1500, seed: 42}); g.step(15);
const p = [...g.sim.people.values()].find(q => q.age >= 30 && q.age <= 50);
const fresh = () => { g.playAs(p.id); g.life.apply(g.sim, p, {dw: 300}); return g.life.player; };

test('every pop-up belongs to a category, and the categories are named', () => {
  for (const k of KINDS) assert.ok(CATEGORIES[CATEGORY[k]], `${k} has a category`);
  const used = new Set(KINDS.map(k => CATEGORY[k]));
  for (const c of ['personal', 'career', 'money', 'family', 'community', 'world']) assert.ok(used.has(c), c);
  assert.ok(KINDS.length >= 26);
});

test('each everyday decision can come up, offers real options, and every option resolves', () => {
  for (const kind of ['illness', 'housing', 'joboffer', 'dispute', 'course', 'loan', 'tax', 'parent', 'schooling', 'jury', 'publicworks']) {
    fresh(); const ch = detect(g.sim, g.life, p, 0, kind);
    assert.ok(ch, `${kind} can be built`);
    assert.equal(ch.category, CATEGORY[kind]); assert.ok(ch.categoryLabel && ch.color);
    assert.ok(ch.options.length >= 3 && ch.title && ch.text);
    for (const o of ch.options.filter(o => o.enabled)) {
      fresh(); const c2 = detect(g.sim, g.life, p, 0, kind);
      const out = resolveChoice(g.sim, g.life, p, c2, o.id);
      assert.ok(out.text, `${kind}/${o.id} gives a journal line`);
    }
  }
});
