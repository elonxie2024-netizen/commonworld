// Reading a story: the full article behind a headline, and for the events that earn one, a ballad. Written on demand from the story, the
// facts of the world as it is (who rules, who lives there, what happened before) and a hash of the story's id, so the same story always
// reads the same, nothing extra is saved, and nothing here touches the simulation or its random numbers.
import {titleFor} from './life_trades.js';
import {CHANNELS} from './world_media.js';
import {writeArticle, personLine} from './world_prose.js';
import {composeWork, composeBallad} from './world_verse.js';
import {composeEssay, subjectOf} from './world_essay.js';

const hash = str => { let x = 2166136261; for (const c of String(str)) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
const ord = n => ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'][n] ?? `${n}th`;
const years = n => (n === 1 ? 'a year' : `${n} years`);
const esc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const BALLAD_KINDS = ['conquest', 'warcry', 'disaster', 'plague', 'revolt', 'famine', 'founding'];

/** The facts everything else is written from. */
function gather(world, sim, s) {
  const text = `${s.head} ${s.sub ?? ''} ${s.text ?? ''}`;
  const where = (list, key) => list.map(x => ({x, at: text.search(new RegExp(`(^|[^A-Za-z])${esc(x[key])}([^A-Za-z]|$)`))})).filter(r => r.at >= 0).sort((a, b) => a.at - b.at).map(r => r.x);
  const countries = where([...sim.countries.values()].filter(c => c.name), 'name').map(c => countryFacts(sim, c));
  const towns = where([...sim.settlements.values()].filter(t => t.name && t.name.length > 3), 'name');
  const disease = [...sim.sicknesses.keys()].filter(k => text.includes(k)).sort((a, b) => b.length - a.length)[0] ?? null;
  const town = towns.find(t => t.abandoned == null && sim.people.size) ?? towns[0] ?? (countries[0] ? sim.settlements.get(countries[0].c.capital) : null) ?? null;
  return {text, countries, towns, town, disease, sick: disease ? sim.sicknesses.get(disease) : null};
}

function countryFacts(sim, c) {
  const rulerP = sim.people.get(c.ruler) ?? sim.archive.get(c.ruler);
  let pop = 0; for (const p of sim.people.values()) if (p.country === c.id) pop++;
  return {c, name: c.name, gov: c.government ?? 'government', ruler: rulerP ? sim.full_name(rulerP).split(' of ')[0] : null, rulerFirst: rulerP ? sim.full_name(rulerP).split(' ')[0] : null,
    capital: sim.settlements.get(c.capital)?.name ?? null, pop, treasury: Math.round(c.treasury ?? 0), crafts: c.technologies?.size ?? 0, alive: pop > 0};
}

const JOBFOR = {war: ['soldier', 'farmer', 'merchant'], disaster: ['farmer', 'healer', 'merchant'], health: ['healer', 'merchant', 'teacher'], politics: ['merchant', 'scholar', 'soldier'], crisis: ['farmer', 'merchant'], tech: ['scholar', 'scientist', 'artisan']};
/** A real resident of the place, to quote. */
function local(sim, town, kind, k) {
  if (!town) return null;
  const folk = [...sim.people.values()].filter(p => p.settlement === town.id && p.age >= 25 && p.age <= 65).sort((a, b) => a.id - b.id);
  if (!folk.length) return null;
  const prefer = JOBFOR[kind] ?? [], match = folk.filter(p => prefer.includes(p.job)), pool = match.length ? match : folk;
  const p = pool[hash(`${k}${town.id}`) % pool.length];
  return {id: p.id, name: sim.full_name(p).split(' of ')[0], job: titleFor(p), town: town.name};
}

const QUOTES = {
  war: {soldier: ['We were told it would be quick. We were told that last time as well.', 'Orders are orders. Nobody asked what we thought of them.'], farmer: ['The harvest does not care whose flag is on the gate.', 'My sons are gone and the fields still need turning.'], merchant: ['Nobody trades in a war. They just wait for it to end.', 'The roads are shut and the prices are not.'], healer: ['We will be treating the wounded long after the treaty is signed.'], any: ['I only want to know whose law applies on Monday.', 'Everyone is quiet. That is how you can tell it is serious.']},
  disaster: {farmer: ['We have lost the stores. I do not know how we get through the winter.', 'Everything I planted is under it.'], healer: ['We are out of linen and out of hands.'], merchant: ['I would rather lose the shop than lose the neighbours.'], any: ['Everyone is looking after everyone else. It is all we can do.', 'You do not know what you own until it is gone.']},
  health: {healer: ['Keep the sick apart and keep the well washed. It is not a mystery, it is just hard work.', 'We can ease it. We cannot yet cure it.'], merchant: ['Half the market stayed home, and the other half stayed quiet.'], any: ['You hear the bells and you count the doors.', 'People are frightened, and fear spreads faster than the sickness.']},
  politics: {merchant: ['A change of rulers is fine, as long as the price of bread holds.'], soldier: ['We swore to the old order. I am waiting to hear what we swear to now.'], scholar: ['It is the third change in my lifetime and the first anyone has explained.'], any: ['People are being careful. We were told to stay calm, which makes us nervous.']},
  crisis: {farmer: ['You can ration a crop. You cannot ration a field.', 'We have seen worse years. We cannot name one.'], any: ['Everyone is counting what is left in the store.']},
  tech: {scholar: ['I read it twice. The second time I started taking notes.', 'It is the sort of paper that makes the next three papers possible.'], scientist: ['The method is sound. Whether the world is ready for it is another matter.'], artisan: ['If it works as written, it changes how we make things.'], any: ['It is early to say what it changes. It will change something.']},
  firm: {merchant: ['More firms mean more competition, and that is good for everybody but the old ones.'], artisan: ['A new workshop means new tools, and new wages. I will be watching both.'], any: ['It is more work for the town, and work is welcome.', 'Let us see if it lasts a few winters.', 'Half my street earns its bread there, so we all pay attention.', 'I buy from them. I will go on buying while the measure is fair.', 'A firm is only as good as whoever opens the door in the morning.', 'There is talk at every stall about it.']},
  premiere: {performer: ['A new piece is a good thing for all of us. It is rare that one is any good.'], any: ['I went in to be polite and came out humming.', 'The first night was full. The second will tell us more.']},
  treatise: {scholar: ['It will be argued over in every school this winter, which is the best thing that can happen to a book.'], any: ['I cannot say I understood all of it. That is probably the point.']},
  festival: {any: ['The inns were full and the streets were loud. It was a very good week.', 'Every year it is a little bigger, and every year somebody complains about it.']},
  cup: {any: ['It was a better final than the last one, and the last one was good.', 'We will be arguing about that match for a year.']},
  trial: {any: ['People queued from dawn to get into the court. Nobody was neutral.', 'The verdict is read. The talk will go on for a month.']},
  prize: {any: ['It is a fine thing to see someone from our own part of the world win it.']},
  movement: {any: ['They meet on the first of the month. It is a small group, but it is a loud one.', 'My neighbour joined and now talks of nothing else.', 'I went once out of curiosity and I have been back three times.', 'Every town needs somewhere to go of an evening.', 'I give it two winters. I have been wrong before.', 'You may not care for them, but you will have heard of them.']},
  census: {any: ['The counting was quick and honest. Nobody liked being counted.']},
  elder: {any: ['They remember things the rest of us have only been told.']},
  fashion: {any: ['It is all very well, until you see what it costs.']},
  any: {any: ['It is all anyone in town is talking about.']}
};
function voice(sim, town, kind, k) {
  const who = local(sim, town, kind, k); if (!who) return null;
  const set = QUOTES[kind] ?? QUOTES.any, list = set[who.job] ?? set[({citizen: 0})[who.job]] ?? set.any, q = list[hash(`q${k}`) % list.length];
  const art = /^[aeiou]/i.test(who.job) ? 'an' : 'a';
  return {who, line: `“${q.replace(/[.]$/, ',')}” said ${who.name}, ${art} ${who.job} in ${who.town}.`};
}

/** The nearest earlier story about the same countries or towns. */
const plain = head => head.replace(/^(Merchants brace for impact|Court insiders weigh in|Neighbouring towns organise relief|Prices move in response to outbreak|Scholars weigh the significance|Trade at risk|Rumours follow|Relief effort begins|Markets react|Scholars discuss): /, '');
function recall(world, s, names) {
  const prior = world.stories.filter(x => x.year < s.year && x.id !== s.id && x.kind === s.kind && !/^(Merchants brace|Court insiders|Neighbouring towns|Prices move|Scholars weigh)/.test(x.head) && names.some(n => `${x.head} ${x.text}`.includes(n))).sort((a, b) => b.year - a.year);
  return prior[0] ?? null;
}

/** {either|or} parts of a sentence, chosen by the same dice every time. */
function expand(text, salt) {
  let out = text, n = 0;
  for (let m; (m = out.match(/\{([^{}]*\|[^{}]*)\}/));) { const alt = m[1].split('|'); out = out.slice(0, m.index) + alt[hash(`${salt}:${n++}`) % alt.length] + out.slice(m.index + m[0].length); }
  return out;
}

/** Everything about one story that can be read. */
export function readStory(world, sim, id) {
  const s = world.stories.find(x => x.id === Number(id)); if (!s) return null;
  const ch = CHANNELS[s.ch] ?? null, g = gather(world, sim, s), k = String(s.id), P = [], glance = [], links = [];
  const [A, B] = g.countries, T = g.town;
  const rec = recall(world, s, [...g.countries.map(c => c.name), ...g.towns.slice(0, 2).map(x => x.name)]);
  const wars = world.stories.filter(x => x.kind === 'war' && x.year < s.year && A && B && `${x.head} ${x.text}`.includes(A.name) && `${x.head} ${x.text}`.includes(B.name));
  const clash = wars.length ? ` It is the ${ord(new Set(wars.map(x => x.year)).size + 1)} year in the record in which ${A.name} and ${B.name} have come to blows.` : '';
  const tell = rec ? ` The last time it made the news was ${years(s.year - rec.year)} ago: “${plain(rec.head)}”.` : '';
  let quoted = null, slot = 0, named = null;
  // what a writer works with: the facts, and ways to add a paragraph, a quote, the person behind the story or a line in the box
  const c = {s, g, world, sim, T, clash, tell,
    p: text => P.push(expand(text, `${k}/${slot++}`)),
    q: kind => { const v = voice(sim, T, kind, k); if (v) { quoted = v.who; P.push(v.line); } },
    person: () => { const p = s.who != null ? (sim.people.get(s.who) ?? sim.archive.get(s.who)) : null; if (!p || named) return; named = p; c.p(personLine(c, p)); },
    place: () => { if (!T) return; let n = 0; for (const p of sim.people.values()) if (p.settlement === T.id) n++; if (n) c.p(`${T.name} is home to about ${n.toLocaleString('en-US')} people${A ? `, in ${A.name}` : ''}.`); },
    glance: (...rows) => glance.push(...rows)};
  const extra = writeArticle(c);

  if (named && sim.people.has(named.id)) links.push({type: 'person', id: named.id, text: sim.full_name(named).split(' of ')[0]});
  for (const x of g.countries.slice(0, 3)) if (x.alive) links.push({type: 'country', id: x.c.id, text: x.name});
  if (T) links.push({type: 'settlement', id: T.id, text: T.name});
  if (quoted && quoted.id !== named?.id) links.push({type: 'person', id: quoted.id, text: quoted.name});
  if (s.firm != null) links.push({type: 'firm', id: s.firm, text: 'The firm'});

  const dateline = `${T?.name ?? A?.name ?? 'The capital'}, year ${s.year}`;
  return {id: s.id, title: s.head, kicker: `${ch?.name ?? 'The press'} · Year ${s.year}`, color: ch?.color ?? '#5b5bf0', dateline, byline: ['From our correspondent', 'Staff report', 'From our own reporter'][hash(`b${k}`) % 3],
    paragraphs: P.map(x => x.split(/[\t\r\n ]+/).join(' ').trim()).filter(Boolean), glance, links, ballad: verseFor(s, extra, k), essay: essayFor(world, sim, s, k)};
}

/** The subject of a paper or study, and who wrote it where; null for any other story. */
function paperOf(s) {
  let m;
  if (s.kind === 'tech' && (m = (s.text ?? '').match(/^(.+?) (developed|introduced) (.+?) in (.+?)(?:, bringing .+\.|; .+ Its benefits now persist\.)$/))) return {what: m[3], author: m[1].replace(/ of .+$/, ''), country: m[4], adopted: m[2] === 'introduced', year: s.year};
  if (s.kind === 'treatise' && (m = s.head.match(/^(.+?) of (.+?) publishes a study of (.+?)(?: and its uses)?$/))) return {what: m[3], author: m[1], town: m[2], year: s.year};
  return null;
}

/** The paper itself, citing the earlier papers in this world that it builds on. */
function essayFor(world, sim, s, k) {
  const paper = paperOf(s); if (!paper) return null;
  const subject = subjectOf(paper.what); if (!subject) return null;
  const home = paper.town ? sim.countries.get([...sim.settlements.values()].find(t => t.name === paper.town)?.country) : [...sim.countries.values()].find(c => c.name === paper.country);
  const earlier = [];
  for (const x of world.stories) {
    const p = x.year < s.year ? paperOf(x) : null; if (!p || earlier.some(e => e.what === p.what)) continue;
    if (subject.needs.includes(p.what) || (subject.use && p.what !== paper.what && (p.what.startsWith(`${subject.idea} for `) || p.what.endsWith(` for ${subject.use}`)))) earlier.push({what: p.what, who: p.author, year: p.year});
  }
  const ruler = home && (sim.people.get(home.ruler) ?? sim.archive.get(home.ruler));
  return composeEssay({...paper, country: paper.country ?? home?.name ?? paper.town, ruler: ruler ? sim.full_name(ruler).split(' of ')[0] : null, crafts: home?.technologies?.size ?? 0, earlier: earlier.slice(-3)},
    (salt, list) => list[hash(`${salt}|${k}`) % list.length]);
}

/** The work a premiere put before the public, or the ballad an event inspired. */
function verseFor(s, extra, k) {
  if (!extra) return null;
  const dice = (salt, list) => list[hash(`${salt}|${k}`) % list.length] ?? list[0];
  if (extra.work) {
    const {title, kind, by, town} = extra.work, w = composeWork(title, kind, {town, name: by.split(' ')[0]}, dice);
    return {title, work: true, form: w.form, subtitle: `${kind === 'novel' ? 'From the novel' : kind === 'ballad' ? 'As sung' : 'As recited'} by ${by}, ${town}, year ${s.year}`, stanzas: w.stanzas};
  }
  const made = composeBallad(extra, dice);
  return made ? {title: made.title, subtitle: `As sung in ${extra.T ?? 'the taverns'}, year ${s.year + 1 + (hash(`y${k}`) % 3)}`, stanzas: made.stanzas} : null;
}
