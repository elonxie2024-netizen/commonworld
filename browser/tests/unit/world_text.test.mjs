import test from 'node:test';
import assert from 'node:assert/strict';
import {Engine} from '../../dist/engine-api.js';
import {BALLAD_KINDS} from '../../dist/sim/world_text.js';
import {WORKS, composeWork} from '../../dist/sim/world_verse.js';
import {BASE_NOTES, TECHNIQUE_NOTES, CONTEXT_NOTES} from '../../dist/sim/world_notes.js';
import {TECH} from '../../dist/sim/technology.js';
import {FIELDS} from '../../dist/sim/discoveries.js';

const worlds = [[42, 80], [7, 70]].map(([seed, years]) => { const g = new Engine(); g.create({population: 1500, seed}); g.step(years); return g; });
const bad = /undefined|NaN|\[object|\{[A-Za-z]\}|null/;

test('every story in the world can be read, with real paragraphs and no stray template marks', () => {
  let n = 0, ballads = 0;
  for (const g of worlds) for (const s of g.snapshot().world.stories) {
    const r = g.readStory(s.id); n++;
    assert.ok(r && r.title === s.head, `story ${s.id} reads`);
    assert.ok(r.paragraphs.length >= 3, `${s.kind}: at least three paragraphs (${r.paragraphs.length})`);
    for (const p of r.paragraphs) assert.ok(p.length > 20 && !bad.test(p), `${s.kind}: clean paragraph: ${p}`);
    assert.ok(r.glance.length >= 1 && r.byline && r.dateline && r.kicker);
    for (const [k, v] of r.glance) assert.ok(!bad.test(`${k}${v}`), `${s.kind}: clean glance`);
    if (r.ballad) { ballads++; assert.equal(r.ballad.stanzas.length, 3); for (const st of r.ballad.stanzas) for (const line of [...st.verse, ...st.refrain]) assert.ok(line.length > 8 && !bad.test(line), `clean ballad line: ${line}`); assert.ok(!bad.test(r.ballad.title) && !bad.test(r.ballad.subtitle)); }
  }
  assert.ok(n > 100 && ballads > 10, `${n} stories, ${ballads} ballads`);
});

test('the same story always reads the same, and a reading changes nothing in the world', () => {
  const g = worlds[0], s = g.snapshot().world.stories.find(x => x.kind === 'war') ?? g.snapshot().world.stories[0];
  const before = JSON.stringify(g.sim.rng.getstate?.() ?? 0), a = JSON.stringify(g.readStory(s.id)), b = JSON.stringify(g.readStory(s.id));
  assert.equal(a, b); assert.equal(JSON.stringify(g.sim.rng.getstate?.() ?? 0), before, 'reading draws no random numbers');
  assert.equal(g.readStory(999999), null);
});

test('the events that earn a ballad get one, and the kinds are listed', () => {
  assert.ok(BALLAD_KINDS.includes('conquest') && BALLAD_KINDS.includes('plague'));
  const kinds = new Set(); for (const g of worlds) for (const s of g.snapshot().world.stories) { const r = g.readStory(s.id); if (r.ballad) kinds.add(s.kind); }
  assert.ok(kinds.has('war') && kinds.has('disaster') && kinds.has('health'), [...kinds].join(','));
});

test('a premiered ballad opens with the work itself, not only the news about it', () => {
  let found = 0;
  for (const g of worlds) for (const s of g.snapshot().world.stories) {
    if (s.kind !== 'premiere') continue;
    const r = g.readStory(s.id), w = g.snapshot().world.works?.find?.(x => s.head.includes(`“${x.title}”`) && x.year === s.year);
    if (w && (w.kind === 'ballad' || w.kind === 'epic poem')) { found++; assert.ok(r.ballad?.work && r.ballad.stanzas.length === 3, s.head); assert.ok(!bad.test(r.ballad.stanzas.flatMap(x => x.verse).join(' ')), s.head); assert.equal(r.ballad.title, w.title); }
  }
  assert.ok(found > 0, 'no premiered ballad found in the test worlds');
});

test('technological advances are printed as science papers in the Scientific Observer, with full articles', () => {
  let papers = 0, eras = 0;
  for (const g of worlds) for (const s of g.snapshot().world.stories) {
    if (s.kind !== 'tech') continue;
    assert.equal(s.ch, 'sage', s.head);
    const r = g.readStory(s.id); assert.ok(r.paragraphs.length >= 4 && r.glance.length >= 3, s.head);
    assert.ok(!bad.test(r.paragraphs.join(' ')), s.head);
    if (/publishes a paper|reports on bringing/.test(s.head)) papers++; else if (/enters the/.test(s.head)) eras++;
  }
  assert.ok(papers > 0, 'no science paper was printed');
  console.log('papers', papers, 'eras', eras);
});

test('a literary prize names a title that only one premiere carries, so it cannot point at the wrong author', () => {
  for (const g of worlds) {
    const st = g.snapshot().world.stories;
    for (const p of st.filter(x => x.kind === 'prize')) {
      const t = p.head.match(/“(.+?)”/)[1], prem = st.filter(x => x.kind === 'premiere' && x.head.includes(`“${t}”`) && x.year <= p.year);
      assert.ok(prem.length <= 1, `${t}: ${prem.map(x => x.head).join(' | ')}`);
      assert.ok(/Premiered in .+ in year \d+/.test(p.sub), p.sub);
    }
  }
});

test('an article is about what its headline says: the names and the quoted title turn up in the text', () => {
  for (const g of worlds) for (const s of g.snapshot().world.stories) {
    const r = g.readStory(s.id), body = r.paragraphs.join(' '), head = s.head.replace(/^[^:]+: (?=.*(declares|annexes|breaks|becomes|Major|Severe|Sick|reaches|Makinon))/, '');
    const quoted = head.match(/“(.+?)”/)?.[1];
    if (quoted) assert.ok(body.includes(quoted), `${s.head}: title missing`);
    const names = head.replace(/“.+?”/g, '').match(/[A-Z][a-z’]{2,}/g) ?? [];
    assert.ok(s.kind === 'census' || !names.length || names.some(n => body.includes(n)), `${s.head}: ${body}`);
    assert.ok(!r.paragraphs[0].startsWith(s.head + '.') || s.kind === 'news' || s.kind === 'culture', `${s.kind} only repeats its headline: ${s.head}`);
  }
});

test('every title has its own work, in verse or in prose, and different titles read differently', () => {
  const dice = (salt, list) => list[salt.length % list.length], ctx = {town: 'Aber', name: 'Ola'};
  const seen = new Set();
  for (const title of Object.keys(WORKS)) {
    for (const kind of ['ballad', 'epic poem', 'novel']) {
      const w = composeWork(title, kind, ctx, dice), lines = w.stanzas.flatMap(x => [...x.verse, ...x.refrain]);
      assert.equal(w.stanzas.length, 3, title);
      for (const line of lines) assert.ok(line.length > 8 && !bad.test(line) && !/[{}|]/.test(line), `${title}: ${line}`);
      const text = lines.join(' '); assert.ok(!seen.has(text), `${title} ${kind} repeats another work`); seen.add(text);
    }
  }
  assert.notDeepEqual(composeWork('The Long Winter by Lamplight', 'ballad', ctx, dice).stanzas[0], composeWork('The Long Winter', 'ballad', ctx, dice).stanzas[0]);
});

test('the cup teams are not all named after the same animal', () => {
  const beasts = new Set();
  for (const g of worlds) for (const s of g.snapshot().world.stories) if (s.kind === 'cup') beasts.add(s.head.match(/(\w+) win the/)[1]);
  assert.ok(beasts.size >= 3, [...beasts].join(', '));
});

test('every discovery and every kind of adaptation has notes, so any paper has an essay', () => {
  const need = [...TECH.keys()].filter(n => !BASE_NOTES.has(n));
  assert.deepEqual(need, [], 'discoveries without notes');
  for (const [, d] of FIELDS) { for (const t of d[1].split('|')) assert.equal(TECHNIQUE_NOTES.get(t)?.length, 2, t); for (const c of d[2].split('|')) assert.equal(CONTEXT_NOTES.get(c)?.length, 1, c); }
  for (const [name, n] of BASE_NOTES) assert.equal(n.length, 3, name);
});

test('a published paper or study comes with the essay itself, on its own subject', () => {
  let papers = 0; const bodies = new Set(), whole = new Set();
  for (const g of worlds) for (const s of g.snapshot().world.stories) {
    const r = g.readStory(s.id);
    if (!(s.kind === 'treatise' || (s.kind === 'tech' && /publishes a paper|reports on bringing/.test(s.head)))) continue;
    assert.ok(r.essay, s.head); papers++;
    const all = [r.essay.title, r.essay.byline, r.essay.abstract, ...r.essay.sections.flatMap(x => x.p), ...r.essay.references].join(' ');
    assert.ok(!bad.test(all) && !/[{}|]/.test(all), all);
    assert.ok(r.essay.sections.length === 6 && all.split(' ').length > 220, `${s.head}: ${all.split(' ').length} words`);
    bodies.add(r.essay.sections[1].p[0].split(". ").slice(1).join(". ")); whole.add(JSON.stringify([g.sim.geo_seed, r.essay]));
  }
  assert.ok(papers > 10 && bodies.size >= 15 && whole.size === papers, `${papers} papers, ${bodies.size} subjects, ${whole.size} different essays`);
});
