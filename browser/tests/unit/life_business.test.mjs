import test from 'node:test';
import assert from 'node:assert/strict';
import {Engine} from '../../dist/engine-api.js';
import {detect, resolveChoice, KINDS} from '../../dist/sim/life_events.js';
import {SCENES} from '../../dist/sim/life_scenes.js';
import {worldOf} from '../../dist/sim/world.js';
import {JOBS} from '../../dist/util.js';
import {SECTORS} from '../../dist/sim/world_firms.js';

/** Let the player's country know every craft, so any kind of firm can be opened. */
const learn = (g, p) => { const c = g.sim.countries.get(p.country); for (const sec of Object.values(SECTORS)) for (const t of sec.gate) c.technologies.add(t); };

/** A world with a rich player who owns one firm. */
function setup(seed = 42, sector = 'mill') {
  const g = new Engine(); g.create({population: 1200, seed}); g.step(8);
  const p = [...g.sim.people.values()].filter(x => x.age >= 28 && x.age <= 50).sort((a, b) => b.wealth - a.wealth)[0];
  g.playAs(p.id); g.life.apply(g.sim, p, {dw: 800 - p.wealth}); learn(g, p);
  g.business('found', sector);
  const w = worldOf(g.life), firm = [...w.firms.values()].find(f => f.owner === p.id);
  return {g, p: g.sim.people.get(p.id), w, firm};
}
/** The kinds of firm this world already knows how to run (the richest one is rich enough for all). */
const open = (() => { const g = new Engine(); g.create({population: 1200, seed: 42}); g.step(8); const p = [...g.sim.people.values()].filter(x => x.age >= 28).sort((a, b) => b.wealth - a.wealth)[0]; g.playAs(p.id); g.life.apply(g.sim, p, {dw: 2000 - p.wealth}); learn(g, p); return g.playerView().biz.sectors.filter(x => x.enabled).map(x => x.id); })();
const moves = s => s.g.playerView().biz.mine[0];
const wealth = s => s.g.life.view(s.g.sim, s.g.sim.people.get(s.p.id)).wealth;

test('an owned firm offers specific moves, general and of its own kind, and says why one is closed', () => {
  const s = setup(); const m = moves(s);
  assert.equal(m.movesLeft, 2);
  const ids = m.moves.map(x => x.id);
  for (const id of ['hire', 'raise', 'trim', 'advertise', 'invest', 'withdraw', 'newline', 'stones', 'army']) assert.ok(ids.includes(id), id);
  for (const x of m.moves) assert.ok(x.enabled || x.why, `${x.id} explains itself`);
  assert.ok(m.sellPrice > 0);
});

test('every kind of firm has two moves of its own', () => {
  assert.ok(open.length >= 2, open.join());
  for (const sector of open.slice(0, 4)) { const s = setup(42, sector); const own = moves(s).moves.filter(x => x.group !== 'People' && x.group !== 'Money' && x.group !== 'Growth'); assert.equal(own.length, 2, sector); }
});

test('moves change the firm and the owner’s purse, and a firm takes two a year', () => {
  const s = setup(); const f = s.firm, cap = f.cap, w0 = wealth(s);
  s.g.business('move', f.id, 'invest'); assert.ok(f.cap > cap && wealth(s) < w0, 'investing moves money from you to the firm');
  const crew = f.crew ?? 0; s.g.business('move', f.id, 'hire'); assert.equal(f.crew, crew + 2);
  assert.throws(() => s.g.business('move', f.id, 'advertise'), /this year/);
  const t = setup(); const before = wealth(t); t.g.business('move', t.firm.id, 'withdraw'); assert.ok(wealth(t) > before, 'withdrawing pays you');
});

test('a branch opens in the town you choose, a rival can be bought out, and a firm can be sold', () => {
  const s = setup(); s.firm.cap = 400;
  const br = moves(s).moves.find(x => x.id.startsWith('branch:')); assert.ok(br, 'a branch is offered');
  s.g.business('move', s.firm.id, br.id); assert.ok(s.firm.branches.includes(Number(br.id.split(':')[1])));
  const t = setup(); const w0 = wealth(t), price = moves(t).sellPrice;
  t.g.business('sellfirm', t.firm.id); assert.equal(t.firm.owner, null); assert.ok(t.firm.alive && wealth(t) >= w0 + price - 1, 'it carries on, and you are paid');
  assert.throws(() => t.g.business('move', t.firm.id, 'hire'), /not yours/);
});

test('every move of every kind of firm runs without breaking the numbers', () => {
  for (const sector of open) {
    const s = setup(42, sector), f = s.firm; f.cap = 400;
    const ids = moves(s).moves.filter(x => x.enabled).map(x => x.id); assert.ok(ids.length >= 9, sector);
    for (const id of ids) {
      f.cap = 400; f.rep = 30; f.mv = undefined; f.branches = []; f.crew = 0;
      const r = s.g.business('move', f.id, id);
      assert.ok(r.view.log[0].text.length > 8 && !/undefined|NaN/.test(r.view.log[0].text), `${sector}/${id}`); assert.ok(Number.isFinite(f.cap) && f.cap > 0 && f.rep >= 0 && f.rep <= 100, `${sector}/${id}`);
    }
    s.g.step(2); assert.ok(f.alive || f.why, `${sector} a couple of years later`);
  }
});

test('hiring and good moves show up in the firm’s returns, a raise stops strikes', () => {
  const s = setup(); s.g.business('move', s.firm.id, 'raise'); assert.ok(s.firm.content >= s.g.sim.year + 3);
  s.g.business('move', s.firm.id, 'hire'); assert.ok(s.firm.edge.roi > 0 && s.firm.edge.until >= s.g.sim.year + 2);
});

test('six things happen to a firm you own, each with real choices that land on the firm', () => {
  for (const kind of ['firmstrike', 'firmrival', 'firmorder', 'firminspect', 'firmoffer', 'firmsupply']) {
    assert.ok(KINDS.includes(kind), kind);
    const s = setup(); const ev = detect(s.g.sim, s.g.life, s.p, 0, kind);
    assert.ok(ev && ev.options.length >= 3 && ev.title && ev.text && ev.category, kind);
    for (const o of ev.options.filter(o => o.enabled)) {
      const t = setup(); const c = detect(t.g.sim, t.g.life, t.p, 0, kind), before = {cap: t.firm.cap, rep: t.firm.rep, owner: t.firm.owner};
      const out = resolveChoice(t.g.sim, t.g.life, t.p, c, o.id);
      assert.ok(out.text.length > 10 && !/undefined|NaN/.test(out.text), `${kind}/${o.id}`);
      assert.ok(Number.isFinite(t.firm.cap) && t.firm.cap > 0, `${kind}/${o.id} keeps the capital sane`);
    }
  }
});

test('firm events only come to someone who owns a firm', () => {
  const g = new Engine(); g.create({population: 800, seed: 3}); g.step(6);
  const p = [...g.sim.people.values()].find(x => x.age >= 30); g.playAs(p.id);
  let seen = 0; for (let season = 0; season < 4; season++) for (let y = 0; y < 30; y++) { const ev = detect(g.sim, g.life, g.sim.people.get(p.id), season); if (ev?.kind.startsWith('firm')) seen++; g.step(1); }
  assert.equal(seen, 0);
});

test('every job and line of work has situations of its own, each with three answers that resolve', () => {
  const who = new Set(SCENES.map(s => s.who));
  for (const j of JOBS.filter(j => j !== 'child' && j !== 'laborer' || j === 'laborer')) if (j !== 'child') assert.ok(who.has(j), `${j} has scenes`);
  for (const t of ['businessman', 'banker', 'shopkeeper', 'investor', 'captain', 'engineer', 'journalist', 'lawyer', 'landowner']) assert.ok(who.has(t), `${t} has scenes`);
  assert.ok(SCENES.length >= 38);
  const g = new Engine(); g.create({population: 800, seed: 9}); g.step(6);
  const p = [...g.sim.people.values()].find(x => x.age >= 30); g.playAs(p.id);
  for (const s of SCENES) {
    assert.equal(s.opts.length, 3, s.id);
    for (const c of s.opts) {
      g.life.apply(g.sim, p, {dw: 500}); g.life.player.trade = null;
      const ch = {kind: 'scene', year: g.sim.year, season: 0, data: {scene: s.id}, options: [{id: c.id, enabled: true}]};
      const out = resolveChoice(g.sim, g.life, p, ch, c.id);
      assert.ok(out.text.length > 8 && !/undefined|NaN|\[object/.test(out.text), `${s.id}/${c.id}: ${out.text}`);
    }
  }
});

test('Look for an opportunity brings a situation from your own line of work, and the season carries on after it', () => {
  const s = setup(); const g = s.g;
  assert.ok(g.playerView().oneoffs.some(o => o.id === 'seek'));
  g.queueAct('seek'); const r = g.playSeason('auto');
  const ch = g.playerView().choice; assert.ok(ch && ch.kind === 'scene' && ch.options.length === 3, 'a situation appears');
  assert.equal(g.life.player.queue, null);
  const a = g.choose(ch.options.find(o => o.enabled).id); assert.ok(a.view.log[0].text.length > 8);
  const season = g.life.player.season; g.playSeason('auto'); assert.ok(g.life.player.season > season, 'the season is then lived as usual');
});
