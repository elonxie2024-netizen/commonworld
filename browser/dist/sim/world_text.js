// Reading a story: the full article behind a headline, and for the events that earn one, a ballad. Written on demand from the story, the
// facts of the world as it is (who rules, who lives there, what happened before) and a hash of the story's id, so the same story always
// reads the same, nothing extra is saved, and nothing here touches the simulation or its random numbers.
import {titleFor} from './life_trades.js';
import {money} from './units.js';
import {CHANNELS} from './world_media.js';

const hash = str => { let x = 2166136261; for (const c of String(str)) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
const an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const num = n => Number(n).toLocaleString('en-US');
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
  const disease = [...sim.sicknesses.keys()].find(k => text.includes(k)) ?? null;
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
  firm: {merchant: ['More firms mean more competition, and that is good for everybody but the old ones.'], artisan: ['A new workshop means new tools, and new wages. I will be watching both.'], any: ['It is more work for the town, and work is welcome.', 'Let us see if it lasts a few winters.']},
  premiere: {performer: ['A new piece is a good thing for all of us. It is rare that one is any good.'], any: ['I went in to be polite and came out humming.', 'The first night was full. The second will tell us more.']},
  treatise: {scholar: ['It will be argued over in every school this winter, which is the best thing that can happen to a book.'], any: ['I cannot say I understood all of it. That is probably the point.']},
  festival: {any: ['The inns were full and the streets were loud. It was a very good week.', 'Every year it is a little bigger, and every year somebody complains about it.']},
  cup: {any: ['It was a better final than the last one, and the last one was good.', 'We will be arguing about that match for a year.']},
  trial: {any: ['People queued from dawn to get into the court. Nobody was neutral.', 'The verdict is read. The talk will go on for a month.']},
  prize: {any: ['It is a fine thing to see someone from our own part of the world win it.']},
  movement: {any: ['They meet on the first of the month. It is a small group, but it is a loud one.']},
  census: {any: ['The counting was quick and honest. Nobody liked being counted.']},
  elder: {any: ['They remember things the rest of us have only been told.']},
  fashion: {any: ['It is all very well, until you see what it costs.']},
  any: {any: ['It is all anyone in town is talking about.']}
};
function voice(sim, town, kind, k) {
  const who = local(sim, town, kind, k); if (!who) return null;
  const set = QUOTES[kind] ?? QUOTES.any, list = set[who.job] ?? set[({citizen: 0})[who.job]] ?? set.any, q = list[hash(`q${k}`) % list.length];
  const said = ['said', 'told our correspondent', 'told the Courier'][hash(`s${k}`) % 3].replace('the Courier', 'us');
  const art = /^[aeiou]/i.test(who.job) ? 'an' : 'a';
  return {who, line: `“${q.replace(/[.]$/, ',')}” ${said} ${who.name}, ${art} ${who.job} in ${who.town}.`};
}

/** The nearest earlier story about the same countries or towns. */
const plain = head => head.replace(/^(Merchants brace for impact|Court insiders weigh in|Neighbouring towns organise relief|Prices move in response to outbreak|Scholars weigh the significance|Trade at risk|Rumours follow|Relief effort begins|Markets react|Scholars discuss): /, '');
function recall(world, s, names) {
  const prior = world.stories.filter(x => x.year < s.year && x.id !== s.id && x.kind === s.kind && !/^(Merchants brace|Court insiders|Neighbouring towns|Prices move|Scholars weigh)/.test(x.head) && names.some(n => `${x.head} ${x.text}`.includes(n))).sort((a, b) => b.year - a.year);
  return prior[0] ?? null;
}

const IMPACT = {
  ledger: {war: ['Insurers have raised their rates on cargo near the border, and merchants say caravans will wait for the roads to settle.', 'Grain brokers expect prices to move for several seasons, and lenders are asking for more security.'], disaster: ['Traders expect prices for timber, grain and rope to rise in the stricken area, and insurers are counting claims.'], health: ['Markets in the affected towns are half empty, and merchants are quoting higher prices for herbs, linen and lamp oil.'], politics: ['Merchants say what matters now is whether the new rulers keep the old customs and tolls.'], any: ['Traders are watching prices closely, and several have said they will wait before placing large orders.']},
  herald: {war: ['Diplomats from neighbouring countries have asked for explanations, and none has yet sent an envoy.'], disaster: ['Officials in neighbouring countries have offered help, and ministers say relief will be paid from the treasury.'], health: ['Ministers have promised more physicians and say they will consider restricting travel.'], politics: ['The change is being closely watched by neighbouring governments, several of which have sent observers.'], any: ['Officials say a full statement will follow.']},
  hearth: {war: ['In the towns, people are queuing at the notice boards for news of sons and daughters in the field.'], disaster: ['Neighbouring towns are collecting food, blankets and timber, and families are taking in those who lost their homes.'], health: ['Shops are closing early, and neighbours are leaving food at doors instead of visiting.'], politics: ['In the market squares, people say little and listen a great deal.'], any: ['Neighbours say they will see it through together.']},
  sage: {tech: ['Scholars say the method should be tested in several towns before anyone relies on it, and teachers are already preparing lessons.', 'The learned societies are expected to discuss it at their next meeting, and several workshops have asked how soon they can use it.'], war: ['Scholars note that wars of this kind have stalled research for years afterwards.'], disaster: ['Surveyors have been sent to record the damage, and engineers say better foundations could limit the next one.'], health: ['Healers are keeping careful records of who falls ill and who recovers, and scholars hope the pattern will point to a cure.'], any: ['Scholars say it is too early to draw conclusions, but they are keeping records.']},
  lantern: {any: ['Writers and players say they expect the events to find their way into songs, plays and sermons within a year.']},
  furrow: {war: ['Farmers near the front say planting has been disrupted, and many fear a thin harvest.'], disaster: ['Farmers say the damage to fields and stores will be felt at the next harvest.'], crisis: ['Granaries are being counted, and officials say rationing may follow if the weather does not turn.'], any: ['Farmers say the weather has been the main worry this season.']},
  whisper: {any: ['In the fashionable houses, little else was discussed this week, and several guests were said to have left early.']}
};
const impact = (ch, kind, k) => { const set = IMPACT[ch] ?? IMPACT.hearth, list = set[kind] ?? set.any ?? IMPACT.hearth.any; return list[hash(`i${k}`) % list.length]; };

function countryLine(f) {
  const extra = [];
  if (f.capital && f.pop) extra.push(`governed from ${f.capital}`);
  if (f.ruler && f.pop) extra.push(`led by ${f.ruler}`);
  return `${f.name}, ${an(f.gov)}${f.pop ? ` of about ${num(f.pop)} people` : ''}${extra.length ? ' ' + extra.join(' and ') : ''}`;
}

/** Everything about one story that can be read. */
export function readStory(world, sim, id) {
  const s = world.stories.find(x => x.id === Number(id)); if (!s) return null;
  const ch = CHANNELS[s.ch] ?? null, g = gather(world, sim, s), k = String(s.id), P = [], glance = [], links = [];
  const [A, B] = g.countries, T = g.town, t = s.text ?? '', ago = d => `${years(d)}`;
  let m, ballad = null;
  const rec = recall(world, s, [...g.countries.map(c => c.name), ...g.towns.slice(0, 2).map(x => x.name)]);
  const wars = world.stories.filter(x => x.kind === 'war' && x.year < s.year && A && B && `${x.head} ${x.text}`.includes(A.name) && `${x.head} ${x.text}`.includes(B.name));
  const clash = wars.length ? ` It is the ${ord(new Set(wars.map(x => x.year)).size + 1)} year in the record in which ${A.name} and ${B.name} have come to blows.` : '';
  const tell = rec ? ` The last time it made the news was ${s.year - rec.year === 1 ? 'a year' : years(s.year - rec.year)} ago: “${plain(rec.head)}”.` : '';
  let quoted = null;
  const quote = kind => { const v = voice(sim, T, kind, k); if (v) quoted = v.who; return v; };

  if ((m = t.match(/^(.+?) conquered (.+?);/)) || (m = t.match(/^(.+?) captured (.+?);/))) {
    const conquered = /conquered/.test(t), W = g.countries.find(c => c.name === m[1]) ?? A, L = g.countries.find(c => c.name === m[2]) ?? B ?? null, place = m[2];
    P.push(conquered ? `${m[1]} has absorbed ${place}, and ${place} no longer exists as a country. Its last settlements passed under ${m[1]}'s authority in year ${s.year}.` : `${m[1]} has taken ${place}, and the residents now answer to a new government.`);
    if (W) P.push(`${countryLine(W)}, now holds the land. ${W.ruler ? `${W.ruler} ${['called the outcome a settlement long overdue', 'said the new subjects would be treated as citizens, not captives', 'said only that order had been restored'][hash(`r${k}`) % 3]}.` : ''}`);
    if (L) P.push(`${L.name} was ${an(L.gov)}${L.crafts ? ` that had learned ${L.crafts} crafts and techniques` : ''}. ${conquered ? 'Its people have been given the same rights as their conquerors, officials said, though nobody has yet published the terms.' : 'Officials said the people would keep their homes and trades for now.'}${clash}`);
    const v = quote('war'); if (v) P.push(v.line);
    P.push(impact(s.ch, 'war', k) + tell);
    glance.push(['Year', s.year], ['Taken by', m[1]], [conquered ? 'Ended' : 'Captured', place]); if (W) glance.push(['Now ruled from', W.capital ?? '—'], ['People governed', num(W.pop)]);
    ballad = {kind: 'conquest', W: m[1], L: place, R: W?.rulerFirst ?? 'the ruler', T: W?.capital ?? T?.name ?? place};
  } else if ((m = t.match(/^(.+?) declared war on (.+?) over (.+)\.$/))) {
    const W = g.countries.find(c => c.name === m[1]) ?? A, L = g.countries.find(c => c.name === m[2]) ?? B;
    P.push(`${m[1]} has declared war on ${m[2]}, citing ${m[3]}. ${W?.ruler ? `${W.ruler} said the government had been left with no choice.` : ''}`);
    if (W && L) P.push(`${countryLine(W)}, goes to war with ${countryLine(L)}. ${W.pop && L.pop ? (W.pop === L.pop ? 'The two are evenly matched in numbers.' : `${W.pop > L.pop ? W.name : L.name} has the larger population, ${num(Math.max(W.pop, L.pop))} to ${num(Math.min(W.pop, L.pop))}.`) : ''}${clash}`);
    const v = quote('war'); if (v) P.push(v.line);
    P.push(impact(s.ch, 'war', k) + tell);
    P.push(['Neither side has said how long it expects the fighting to last.', 'Both governments say they are ready, and neither has said for what.', 'Mobilisation orders are expected within the month.'][hash(`o${k}`) % 3]);
    glance.push(['Year', s.year], ['Declared by', m[1]], ['Against', m[2]], ['Stated cause', m[3]]);
    ballad = {kind: 'warcry', W: m[1], L: m[2], R: W?.rulerFirst ?? 'the ruler', T: W?.capital ?? T?.name ?? m[1]};
  } else if ((m = t.match(/^A (minor|major|severe) (flood|storm|wildfire|earthquake|landslide|blizzard) struck (.+?): (\d+) deaths, (\d+) survivors(?: \(affecting (.+?)\))?(?:; (\d+) buildings lost)?\./))) {
    const [, sev, what, place, dead, surv, others, lost] = m, hit = others ? `${place}, ${others}` : place;
    P.push(`A ${sev} ${what} struck ${place} this year, killing ${num(dead)} people and leaving ${num(surv)} survivors.${others ? ` The worst-hit towns were ${others}.` : ''}${lost ? ` At least ${num(lost)} buildings were lost.` : ''}`);
    if (A) P.push(`${A.name} is ${an(A.gov)}${A.ruler ? ` led by ${A.ruler}` : ''}${A.treasury ? `, and its treasury holds about ${money(A.treasury)}` : ''}. ${A.ruler ? `${A.ruler} has promised that relief will be paid from it.` : ''}${tell}`);
    const v = quote('disaster'); if (v) P.push(v.line);
    P.push(impact(s.ch, 'disaster', k));
    glance.push(['Year', s.year], ['Kind', cap(what)], ['Severity', cap(sev)], ['Dead', num(dead)], ['Survivors', num(surv)]); if (lost) glance.push(['Buildings lost', num(lost)]);
    ballad = {kind: 'disaster', D: what, P: (others ? others.split(',')[0] : T?.name ?? place), N: num(dead), T: T?.name ?? place};
  } else if ((m = t.match(/^(An uprising|A reform movement) in (.+?) replaced the (.+?) with a (.+?)\./))) {
    const C = g.countries.find(c => c.name === m[2]) ?? A;
    P.push(`${m[2]} has replaced its ${m[3]} with ${an(m[4])}. ${m[1] === 'An uprising' ? 'The change came after an uprising in the capital.' : 'The change followed months of organised reform.'}`);
    if (C) P.push(`${countryLine(C)}.`);
    const v = quote('politics'); if (v) P.push(v.line);
    P.push(impact(s.ch, 'politics', k) + tell);
    glance.push(['Year', s.year], ['Country', m[2]], ['Before', cap(m[3])], ['Now', cap(m[4])]);
    ballad = {kind: 'revolt', P: m[2], R: C?.rulerFirst ?? 'the new ruler', T: C?.capital ?? m[2]};
  } else if ((m = t.match(/^(.+?) (seized power in a coup|seized absolute power) in (.+?)\./))) {
    const C = g.countries.find(c => c.name === m[3]) ?? A, who = m[1].replace(/ \(.*$/, '').replace(/ of .+$/, '');
    P.push(`${who} has seized ${m[2] === 'seized power in a coup' ? 'power in a coup' : 'absolute power'} in ${m[3]}.`);
    if (C) P.push(`${countryLine(C)}. ${who} has not said whether elections or councils will return.`);
    const v = quote('politics'); if (v) P.push(v.line);
    P.push(impact(s.ch, 'politics', k) + tell);
    glance.push(['Year', s.year], ['Country', m[3]], ['Now in charge', who]);
    ballad = {kind: 'revolt', P: m[3], R: who.split(' ')[0], T: C?.capital ?? m[3]};
  } else if ((m = t.match(/^(.+?) founded (.+?) with (\d+) settlers from (.+?)\./))) {
    const who = m[1].replace(/ of .+$/, '');
    P.push(`${who} has led ${num(m[3])} settlers out of ${m[4]} and founded ${m[2]}, which already calls itself a separate country.`);
    P.push(`${m[4]} has not yet said whether it will recognise the breakaway. Officials there said only that the matter was being considered.${tell}`);
    const v = quote('politics'); if (v) P.push(v.line);
    P.push(impact(s.ch, 'politics', k));
    glance.push(['Year', s.year], ['Founder', who], ['New country', m[2]], ['Settlers', num(m[3])], ['Left', m[4]]);
    ballad = {kind: 'founding', W: m[4], R: who.split(' ')[0], P: m[2]};
  } else if ((m = t.match(/^(.+?) entered a (famine|drought) episode/))) {
    const C = g.countries.find(c => c.name === m[1]) ?? A;
    P.push(`${m[1]} is in the grip of ${m[2] === 'famine' ? 'a famine' : 'a drought'}, and officials have opened the granaries.`);
    if (C) P.push(`${countryLine(C)}, is ${C.treasury ? `drawing on a treasury of about ${money(C.treasury)}` : 'short of funds'} to buy and move grain.${tell}`);
    const v = quote('crisis'); if (v) P.push(v.line);
    P.push(impact(s.ch, 'crisis', k));
    glance.push(['Year', s.year], ['Country', m[1]], ['Trouble', cap(m[2])]);
    ballad = {kind: 'famine', P: (T?.name ?? m[1]), T: T?.name ?? m[1]};
  } else if (g.disease && (m = t.match(/(?:An outbreak of (.+?) \((\w+)\) began in (.+?):|Travelers brought (.+?) from (.+?) to (.+?);|Merchants from (.+?) brought (.+?) to (.+?) in)/))) {
    const d = g.disease, sk = g.sick, place = (T?.name ?? (A?.name ?? 'the region'));
    const d0 = g.disease, inf = c => { let n = 0; if (c) for (const p of sim.people.values()) if (p.country === c.c.id && p.infection === d0) n++; return n; };
    P.push(m[4] ? `${d0} has crossed the border from ${m[5]} into ${m[6]}: a traveller carried it, and a new case was confirmed.` : m[1] ? `An outbreak of ${m[1]} (${m[2]}) has begun in ${m[3]}.` : `${d0} has reached ${m[9]} with merchants from ${m[7]}.`);
    const sick = g.countries.filter(c => c.alive).slice(0, 2).map(c => ({c, n: inf(c)})).filter(x => x.n > 0);
    if (sick.length) P.push(`Healers count ${sick.map(x => `${num(x.n)} ${x.n === 1 ? 'person' : 'people'} ill with it in ${x.c.name}`).join(' and ')} at present.`);
    if (sk) P.push(`${d} ${sk.course ? `is ${an(sk.course)} illness` : 'is a dangerous illness'}${sk.death != null ? `; roughly ${Math.max(1, Math.round(sk.death * 100))} in 100 of those who catch it die` : ''}${sk.recovery != null ? `, and about ${Math.round(sk.recovery * 100)} in 100 recover` : ''}.${tell}`);
    const v = quote('health'); if (v) P.push(v.line);
    P.push(impact(s.ch, 'health', k));
    glance.push(['Year', s.year], ['Disease', d]); if (sk?.course) glance.push(['Course', cap(sk.course)]);
    ballad = {kind: 'plague', D: d, P: place, T: place};
  } else if (s.kind === 'tech' && (m = t.match(/^(.+?) (developed|introduced) (.+?) in (.+?)(?:, bringing (.+?)\.|; (.+?) Its benefits now persist\.)$/))) {
    const who = m[1].replace(/ of .+$/, ''), what = m[3], made = m[2] === 'developed', C = g.countries.find(c => c.name === m[4]) ?? A, gain = (m[5] ?? m[6] ?? '').replace(/\.$/, '');
    P.push(made ? `${who} has published a paper on ${what}, and ${m[4]} is already putting it to use. ${gain ? `The paper says it brings ${gain}.` : ''}` : `${who} has reported on how ${what}, long known elsewhere, can be brought to ${m[4]}. ${gain ? `The report says it brings ${gain}.` : ''}`);
    if (C) P.push(`${countryLine(C)}, now counts ${num(C.crafts)} foundational ${C.crafts === 1 ? 'craft' : 'crafts'} among its learning. ${C.ruler ? `${C.ruler} has promised the work will be taught in the schools.` : ''}${tell}`);
    const v = quote('tech'); if (v) P.push(v.line);
    P.push(impact(s.ch, 'tech', k));
    P.push(['Colleagues are expected to test the claims before the next meeting of the learned societies.', 'Two other scholars have already asked for copies, and a rival school has promised a reply.', 'The paper will be copied and carried to the other towns over the coming year.'][hash(`n${k}`) % 3]);
    glance.push(['Year', s.year], [made ? 'Author' : 'Reported by', who], ['Subject', cap(what)], ['Country', m[4]]); if (C) glance.push(['Crafts known', num(C.crafts)]);
  } else if (s.kind === 'tech' && (m = t.match(/^(.+?) entered the (.+?)\.$/))) {
    const C = g.countries.find(c => c.name === m[1]) ?? A;
    P.push(`${m[1]} has entered the ${m[2]}. Scholars say the change follows from the advances of recent decades, and that the new age will not look like the last one.`);
    if (C) P.push(`${countryLine(C)}, now counts ${num(C.crafts)} foundational crafts among its learning.${tell}`);
    const v = quote('tech'); if (v) P.push(v.line);
    P.push(impact(s.ch, 'tech', k));
    glance.push(['Year', s.year], ['Country', m[1]], ['New age', cap(m[2])]);
  } else {
    // everything else (firms, premieres, treatises, festivals, trials...): the story, the person behind it, the place, and what came before
    const lead = `${s.head}${/[.!?]$/.test(s.head) ? '' : '.'}${s.sub ? ' ' + s.sub + (/[.!?]$/.test(s.sub) ? '' : '.') : ''}`;
    P.push(lead);
    if (t && !lead.includes(t) && t !== s.head) P.push(t);
    const who = s.who != null ? (sim.people.get(s.who) ?? sim.archive.get(s.who)) : null;
    if (who) {
      const nm = sim.full_name(who).split(' of ')[0], fame = who.fame ?? 0, job = titleFor(who), alive = sim.people.has(who.id);
      P.push(`${nm}, ${who.age}, is ${an(job)}${T ? ` from ${T.name}` : ''}${fame >= 60 ? ' and one of the best-known people in the land' : fame >= 30 ? ' with a growing name' : ', not yet widely known'}.${alive ? '' : ' They have since died.'}`);
      if (alive) links.push({type: 'person', id: who.id, text: nm});
    }
    const firm = s.firm != null ? world.firms?.get?.(s.firm) : null;
    if (firm) {
      const sameTown = [...world.firms.values()].filter(x => x.alive && x.town === firm.town && x.id !== firm.id).length, sameKind = [...world.firms.values()].filter(x => x.alive && x.sector === firm.sector && x.id !== firm.id).length;
      P.push(`${firm.name} starts with about ${money(firm.cap)} of capital and ${firm.staff} ${firm.staff === 1 ? 'worker' : 'workers'}. ${sameTown ? `It joins ${sameTown} other ${sameTown === 1 ? 'firm' : 'firms'} in ${firm.townName}` : `It is the only firm in ${firm.townName}`}${sameKind ? `, and ${sameKind} like it trade elsewhere in the world.` : ', and nothing like it trades anywhere else yet.'}`);
    }
    if (T) { let tp = 0; for (const p of sim.people.values()) if (p.settlement === T.id) tp++; P.push(`${T.name} is ${an(T.kind ?? 'town')} of about ${num(tp)} people${A ? ` in ${countryLine(A)}` : ''}.${tell}`); }
    else { const live = [...sim.countries.values()].filter(c => [...sim.people.values()].some(p => p.country === c.id)).length; P.push(`As of year ${s.year}, ${num(sim.people.size)} people live in ${live} ${live === 1 ? 'country' : 'countries'}, with ${num([...sim.settlements.values()].filter(x => x.abandoned == null).length)} settlements between them.`); }
    const v = quote(s.kind); if (v) P.push(v.line);
    P.push(impact(s.ch, s.kind, k));
    glance.push(['Year', s.year]); if (T) glance.push(['Place', T.name]); if (who) glance.push(['Person', sim.full_name(who).split(' of ')[0]]); if (firm) glance.push(['Firm', firm.name]);
    // a premiered ballad or epic poem: the work itself is the ballad section
    const pm = s.kind === 'premiere' ? s.head.match(/premieres “(.+?)” in (.+)$/) : null, wk = pm ? (world.works ?? []).find(x => x.title === pm[1] && x.year === s.year) : null;
    if (wk && (wk.kind === 'ballad' || wk.kind === 'epic poem')) {
      glance.push(['Form', cap(wk.kind)]);
      ballad = {kind: wk.kind === 'ballad' ? 'work' : 'epic', Q: pm[1], P: pm[2], A: (wk.byName ?? 'the singer').split(' ')[0], T: pm[2], work: true};
    }
  }

  for (const c of g.countries.slice(0, 3)) if (c.alive) links.push({type: 'country', id: c.c.id, text: c.name});
  if (T) links.push({type: 'settlement', id: T.id, text: T.name});
  if (quoted) links.push({type: 'person', id: quoted.id, text: quoted.name});
  if (s.firm != null) links.push({type: 'firm', id: s.firm, text: 'The firm'});

  const dateline = `${T?.name ?? A?.name ?? 'The capital'}, year ${s.year}`;
  return {id: s.id, title: s.head, kicker: `${ch?.name ?? 'The press'} · Year ${s.year}`, color: ch?.color ?? '#5b5bf0', dateline, byline: ['From our correspondent', 'Staff report', 'From our own reporter'][hash(`b${k}`) % 3],
    paragraphs: P.map(x => x.split(/[\t\r\n ]+/).join(' ').trim()).filter(Boolean), glance, links, ballad: ballad ? makeBallad(ballad, s, T, k) : null};
}

// ---- ballads: stanzas written by hand, with the real names dropped in where they do not carry the rhyme
const BANK = {
  conquest: {
    verses: [
      ['{L} kept its gates in the river bend,\nIts walls were grey and tall,\nBut {W} came with a winter’s patience\nAnd patience took them all.', 'They rang the bells in {L} town\nWhen the scouts rode in at dawn,\nFor the roads were black with {W} spears\nAnd the grain was nearly gone.'],
      ['{R} asked for no one’s pardon\nAnd gave no pardon back;\nThe tax-man followed the soldiers in\nWith his ledger and his sack.', 'The farmers watched from the hedgerows\nAs the colours changed on the wall;\nSame fields to plough and same debts to pay,\nBut a different flag for all.'],
      ['So tell it in {T}, and tell it plain,\nWhen the fire is burning low:\n{L} was a country once, my love,\nAnd that was long ago.', '{L} is a name on a faded map\nThat none but the old recall,\nAnd the river runs as it always ran\nPast the same old crumbling wall.']
    ],
    refrains: ['Oh, the gate stood wide and the drums beat slow,\nAnd the old flag came down;\nThere’s more than a king in a country’s name,\nThere’s the folk in every town.', 'So raise a cup to the ones who stayed,\nAnd a cup to the ones who ran,\nFor a border’s a line that a pen can draw\nAnd a pen can’t move a man.'],
    title: s => `The Fall of ${s.L}`
  },
  warcry: {
    verses: [
      ['The word went out from {T} at noon,\nBy rider and by sign:\n{W} would march on {L} soil\nAnd cross the border line.'],
      ['The smith put down his plough-share\nAnd took up spear and shield,\nAnd the miller’s sons marched out at dawn\nTo the far and frozen field.'],
      ['The council called it a quarrel just,\nThe heralds called it fate,\nBut the cost is counted by those who plough,\nAnd the harvest comes up late.']
    ],
    refrains: ['Oh, march away, march away,\nAnd mind the river’s bend;\nThey’ll tell you it’s over by harvest-time,\nBut a war has no true end.'],
    title: s => `${s.W} Goes to War`
  },
  disaster: {
    verses: [
      ['The {D} came down on {P} town\nOn a grey and ordinary day,\nAnd it took the roof and the bridge and the mill\nAnd the barley stacked in the hay.'],
      ['They dug all night with their bare hands raw\nBy the light of a lantern low,\nAnd they counted {N} who were not there\nWhen the morning came to show.'],
      ['The neighbours came with bread and rope\nAnd timber on a cart,\nAnd the town was raised again by spring\nBy stubbornness and heart.']
    ],
    refrains: ['So hold your own and hold your dead\nAnd hold the ones who stay;\nThe sky forgets what it takes from us,\nBut we remember the day.'],
    title: s => `The ${cap(s.D)} at ${s.P}`
  },
  plague: {
    verses: [
      ['{D} came by the trader’s road\nIn a wagon, with the grain,\nAnd by the time they knew its name\nIt was loose in every lane.'],
      ['The healer boiled her linen white\nAnd walked from door to door,\nAnd the shutters of the market-square\nStayed closed for evermore.'],
      ['It passed, as sickness always does,\nWhen it had had its fill,\nAnd the ones who lived went back to bread\nAnd talk of {D} still.']
    ],
    refrains: ['Wash your hands and bar the door\nAnd keep your children near;\nThe sickness knows no border-line\nAnd has no cause to fear.'],
    title: s => `The ${s.D} Song`
  },
  revolt: {
    verses: [
      ['The bell rang out in {P} square\nBefore the sun was high,\nAnd the old guard looked at the crowd and saw\nThe end of an age go by.'],
      ['{R} took the seat and said no word\nBut looked around the hall,\nAnd all the faces that had bowed\nWere not so sure at all.'],
      ['The bread was dear and the tax was dear\nAnd the justice dear as well,\nAnd the ones who made the change that day\nHad their own tales to tell.']
    ],
    refrains: ['Oh, a throne is a chair with a high-up back\nAnd a crown is a metal ring,\nBut the hand that holds them has to eat\nAnd the stomach rules the king.'],
    title: s => `The Bell in ${s.P}`
  },
  famine: {
    verses: [
      ['The rain forgot to fall on {P},\nThe wheat stood thin and grey,\nAnd the granary door was barred by spring\nAnd the cattle sold in May.'],
      ['We ate the seed corn, and the bread\nWas more of chaff than flour,\nAnd the old folk said they’d known worse years\nBut could not name the hour.'],
      ['Then the rain came back like an old friend\nWho had not meant to roam,\nAnd {P} sang in the muddy fields\nAnd the carts came rolling home.']
    ],
    refrains: ['Put by a little, put by some more,\nAnd count it twice in spring;\nThe sky is kind when it feels like it,\nBut a granary’s a sure thing.'],
    title: s => `The Dry Year at ${s.P}`
  },
  founding: {
    verses: [
      ['{R} took the cart and the family\nAnd the cold-eyed ones who’d go,\nAnd turned away from {W}’s walls\nAnd the fields they used to know.'],
      ['They planted wheat in the stony ground\nAnd built with the timber near,\nAnd named it {P} for the spring-fed stream\nAnd the hope that kept them here.'],
      ['Now the smoke goes up from {P} town\nAnd the bell rings out at nine,\nAnd the children there were born to a place\nThat was only a plan and a line.']
    ],
    refrains: ['Oh, a road is a thing you walk away on\nAnd a town is a thing you stay,\nAnd the ones who do the both of them\nAre the ones who find their way.'],
    title: s => `The Road to ${s.P}`
  },
  // a premiered work: the ballad itself, as the performer sang it
  work: {
    verses: [
      ['I met a girl at the {P} fair\nWith a ribbon in her hair,\nShe said, “I’ve sold my mother’s ring\nTo buy a seat out there.”', 'The lamps were lit in {P} hall\nAnd the fiddles tuned up slow,\nAnd a stranger stood and cleared his throat\nAnd sang of long ago.', 'Come sit beside me, {P} folk,\nAnd set your work aside;\nI’ll sing you one that’s not too sad\nAnd not too full of pride.'],
      ['The river runs to the sea, she said,\nThe sea runs to the sky,\nAnd the things we lose on the way to both\nAre the things that make us cry.', 'He ploughed the field from dawn to dusk\nAnd never asked for more\nThan a roof that kept the winter out\nAnd a latch upon the door.', 'There was a miller down the lane\nWho counted every sack,\nAnd laughed so loud when the flour was weighed\nThe dust came settling back.'],
      ['So sing it low and sing it slow\nWhen the day’s last light is gone,\nFor the tune will outlast all of us\nAnd the words will carry on.', 'And if you’re ever in {P} town\nAnd the evening air is still,\nYou’ll hear the old tune sung once more\nFrom the road below the hill.', 'They say the singer’s name is lost\nBut {A} sang it true,\nAnd the song is yours and the song is mine\nAnd it will see us through.']
    ],
    refrains: ['Oh, hey now, ho now, down the road,\nThe song is the one we know;\nA tune can cross where a man can’t go\nAnd stay when the rest must go.', 'Sing hey for the {P} lanes,\nAnd hey for the fields of grain,\nFor the time goes by like a swallow’s wing\nAnd the song comes round again.'],
    title: s => s.Q
  },
  epic: {
    verses: [
      ['Sing, muse, of the day when {P} woke\nTo a sky of iron grey,\nAnd the hero {A} laid down the plough\nAnd turned toward far away.', 'In the first age of {P}, when the hills were new\nAnd the rivers had no names,\nThere lived a people who knew the stars\nAnd the weight of the winter flames.'],
      ['Seven rivers he crossed and seven hills,\nAnd the heavens were his guide;\nHe slept on stone and he drank from rain\nAnd he carried his people’s pride.', 'Many a trial the road laid down,\nAnd many a friend it took,\nBut the singer swears that the hero never\nGave one backward look.'],
      ['And when he came to the end of the world\nHe found it was only a door,\nAnd he stepped through into the morning light\nAnd was never seen no more.', 'So {P} remembers, and {P} will tell\nThis tale to the children’s ear:\nThe road is long and the end is far,\nBut the hero’s story is here.']
    ],
    refrains: ['Sing it, muse, in the old high tongue,\nSing it to the end;\nFor a tale is the only thing we leave\nThat the years cannot amend.'],
    title: s => s.Q
  }
};

function makeBallad(b, s, T, k) {
  const bank = BANK[b.kind]; if (!bank) return null;
  const fill = line => line.replace(/\{(\w)\}/g, (_, c) => b[c] ?? '');
  const refrain = fill(bank.refrains[hash(`f${k}`) % bank.refrains.length]);
  const stanzas = bank.verses.map((opts, i) => ({verse: fill(opts[hash(`v${i}${k}`) % opts.length]).split('\n'), refrain: refrain.split('\n')}));
  if (b.work) return {title: bank.title(b), work: true, subtitle: `${b.kind === 'epic' ? 'Recited' : 'Sung'} by ${b.A} in ${b.T}, year ${s.year}`, stanzas};
  return {title: bank.title(b), subtitle: `As sung in ${b.T ?? T?.name ?? 'the taverns'}, year ${s.year + 1 + (hash(`y${k}`) % 3)}`, stanzas};
}
