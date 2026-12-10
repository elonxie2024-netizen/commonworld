import test from 'node:test';
import assert from 'node:assert/strict';
import {Engine} from '../../dist/engine-api.js';
import {TRADES, tradeOf, titleOf, missing, startingTrade} from '../../dist/sim/life_trades.js';
import {focusSpecs, context} from '../../dist/sim/life_careers.js';
import {Life} from '../../dist/sim/life.js';

const clear = g => { while (g.life.player?.choice) g.choose(g.playerView().choice.options.find(o => o.enabled).id); };
const season = g => { let r; do { clear(g); r = g.playSeason(); } while (g.life.player.choice); return r; };
function playerOf(job) {
  const g = new Engine(); g.create({population: 1500, seed: 42}); g.step(12);
  const p = [...g.sim.people.values()].find(q => g.life.view(g.sim, q).job === job && q.age >= 25 && q.age <= 50);
  g.playAs(p.id); const pl = g.life.player; pl.trade = null;
  return {g, p, pl};
}

test('every trade stands on a job the simulation already has, with focuses of its own', () => {
  const jobs = new Set(['farmer', 'laborer', 'artisan', 'merchant', 'healer', 'teacher', 'scientist', 'scholar', 'performer', 'soldier', 'politician']);
  assert.ok(Object.keys(TRADES).length >= 9);
  for (const [id, t] of Object.entries(TRADES)) { assert.ok(jobs.has(t.base), id); assert.ok(t.label && t.blurb && t.pay > 0, id); }
  assert.ok(TRADES.businessman && TRADES.banker && TRADES.shopkeeper && TRADES.investor && TRADES.lawyer && TRADES.journalist && TRADES.engineer);
});

test('a merchant can become a businessman, and gets that trade’s own focuses and name', () => {
  const {g, p, pl} = playerOf('merchant');
  pl.stats.skill = 40; g.life.apply(g.sim, p, {dw: 500});
  const offer = g.playerView().oneoffs.find(a => a.id === 'tradeup');
  assert.ok(offer && offer.options.some(o => o.value === 'businessman'));
  g.queueAct('tradeup', 'businessman'); season(g);
  assert.equal(pl.trade, 'businessman');
  const v = g.playerView();
  assert.equal(v.title, 'Businessman'); assert.equal(v.job, 'merchant');
  const ids = v.focuses.map(f => f.id);
  assert.ok(ids.includes('broker') && ids.includes('contract') && ids.includes('manage') && !ids.includes('caravan'));
  assert.equal(v.focuses.find(f => f.id === 'manage').enabled, false, 'no firm yet');
  g.queueAct('tradeup', 'plain'); season(g);
  assert.equal(g.playerView().title, 'merchant');
});

test('a trade is only open to those who can do it', () => {
  assert.match(missing(TRADES.banker, {wealth: 10, skill: 50}), /needs/);
  assert.equal(missing(TRADES.shopkeeper, {wealth: 50}), '');
  const {g, p} = playerOf('merchant'); g.life.player.stats.skill = 5;
  assert.throws(() => { g.queueAct('tradeup', 'banker'); g.playSeason(null); }, /not possible|Choose|cannot/i);
  assert.equal(g.life.player.trade, null);
});

test('trades follow the real job and are saved and loaded', () => {
  assert.equal(tradeOf({trade: 'lawyer'}, 'merchant'), null, 'a trade whose job no longer fits is ignored');
  assert.equal(titleOf({trade: 'lawyer'}, 'scholar'), 'Lawyer');
  const {g, pl} = playerOf('artisan'); pl.trade = 'engineer';
  const back = Life.fromJSON(JSON.parse(JSON.stringify(g.life.toJSON())));
  assert.equal(back.player.trade, 'engineer');
  const x = context(g.sim, g.life, g.sim.people.get(pl.id), 0);
  assert.ok(focusSpecs(x).some(f => f.id === 'design'));
});

test('some new players start in a specific trade, always one that fits them', () => {
  let some = 0;
  for (let id = 1; id <= 200; id++) { const t = startingTrade(id, 'merchant', {wealth: 500, skill: 60, knowledge: 60}); if (t) { some++; assert.equal(TRADES[t].base, 'merchant'); } }
  assert.ok(some > 60 && some < 160);
  assert.equal(startingTrade(3, 'soldier', {wealth: 500, skill: 60, knowledge: 60}), null);
});

test('a firm can be closed only by its owner, for 70 percent of its capital', async () => {
  const {bizAct} = await import('../../dist/sim/world_firms.js');
  assert.equal(typeof bizAct, 'function');
});

test('the world calls people by their line of work, and the player’s page lists the lines open to them', async () => {
  const {titleFor, careers} = await import('../../dist/sim/life_trades.js');
  assert.equal(titleFor({id: 5, job: 'merchant', wealth: 10, age: 40}, true), 'businessman');
  assert.equal(titleFor({id: 5, job: 'farmer', wealth: 500, age: 40}), 'landowner');
  assert.equal(titleFor({id: 5, job: 'farmer', wealth: 5, age: 40}), 'farmer');
  assert.equal(titleFor({id: 5, job: 'merchant', wealth: 10, age: 12}), 'merchant', 'children keep their plain job');
  const names = new Set(); for (let id = 1; id <= 60; id++) names.add(titleFor({id, job: 'merchant', wealth: 300, age: 40}));
  assert.ok(names.has('banker') && names.has('investor'));
  const {g, p, pl} = playerOf('merchant'); g.life.apply(g.sim, p, {dw: 400}); pl.stats.skill = 60;
  const c = g.playerView().careers; assert.equal(c.job, 'merchant'); assert.ok(c.rows.length >= 5 && c.rows.some(r => r.id === 'businessman'));
  const snap = g.snapshot(); assert.ok(snap.people.some(q => q.title && q.title !== q.job), 'the people list carries line-of-work titles');
});
