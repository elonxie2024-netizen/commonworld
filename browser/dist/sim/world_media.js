// The press and the arts. Seven made-up channels, each with its own beat, report what matters:
//   * the simulation's big events (wars, coups, plagues, discoveries), judged by news.js and given to the channel that would cover them,
//     with a second angle from another channel when the story is big enough (the Ledger worries about a war, the Whisper smells a coup);
//   * the culture the world makes for itself: premieres, festivals, a yearly cup, treatises, schools of art and thought, prizes,
//     trials, fashions, old people and decade reviews, all tied to real towns and real people.
// Nothing here draws from the simulation's random stream (it uses the same hash dice as the life layer) and nothing here changes the
// world except through life.apply(), which is a private overlay unless "People shape the world" is on.
import {unit} from './life_seasons.js';
import {classify} from '../news.js';

// The channel ids are kept in saves; their names say plainly what each one covers.
export const CHANNELS = {
  herald:  {name: 'The National Times', short: 'National Times', color: '#4338ca', slogan: 'Government, war and diplomacy since the first treaty', beat: 'Politics, war and diplomacy'},
  ledger:  {name: 'The Financial Courier', short: 'Financial Courier', color: '#b45309', slogan: 'Trade, firms and the price of everything', beat: 'Trade, firms and markets'},
  lantern: {name: 'The Review', short: 'Review', color: '#a855f7', slogan: 'Theatre, books, music and ideas', beat: 'Arts, festivals and ideas'},
  furrow:  {name: 'The Agricultural Gazette', short: 'Agricultural Gazette', color: '#15803d', slogan: 'Harvests, weather and the state of the land', beat: 'Harvests, weather and disasters'},
  sage:    {name: 'The Scientific Observer', short: 'Scientific Observer', color: '#0369a1', slogan: 'Research, medicine and public health', beat: 'Science, medicine and discovery'},
  hearth:  {name: 'The Daily Tribune', short: 'Daily Tribune', color: '#be185d', slogan: 'News from your town, every day', beat: 'Towns, families and local life'},
  whisper: {name: 'The Evening Standard', short: 'Evening Standard', color: '#64748b', slogan: 'Courts, society and the talk of the town', beat: 'Trials, scandal and fashion'}
};
const BEAT = {war: 'herald', peace: 'herald', politics: 'herald', disaster: 'furrow', crisis: 'furrow', health: 'sage', cure: 'sage', tech: 'sage', economy: 'ledger', culture: 'lantern', expansion: 'hearth', migration: 'hearth', building: 'hearth', places: 'hearth', edit: 'hearth', news: 'hearth'};

const R = (sim, ...k) => unit(sim.geo_seed ?? 0, sim.year, ...k);
const pick = (list, r) => list[Math.floor(r * list.length) % list.length];
const num = n => Math.round(n).toLocaleString('en-US');
const TITLES = ['The Miller’s Daughter', 'A Year on the River', 'The Tax Collector', 'Songs of the Harvest', 'The Long Winter', 'Letters from the Coast', 'The Merchant’s Wife', 'The Bridge Builders', 'Two Brothers', 'The Town Council', 'The Salt Road', 'The Homecoming', 'The Stonemason’s Son', 'A Visit to the Capital'];
const FEST = ['Harvest fair', 'Spring market', 'Midwinter fair', 'Founders’ Day', 'River day', 'Autumn fair', 'Midsummer fair'];
const BEAST = ['Wolves', 'Herons', 'Stags', 'Foxes', 'Bears', 'Ravens', 'Otters', 'Hawks'];
const FASHION = [['indigo cloaks', 'a new blue dye from the coast'], ['high collars', 'the court'], ['painted clogs', 'the market guild'], ['striped sashes', 'a travelling theatre company'], ['braided beards', 'a famous wrestler'], ['wide hats', 'the hot summer']];
const SCHOOLS = {
  art: ['Landscape Painters’ Circle', 'Realist Workshop', 'Mural Guild', 'Portrait Society', 'Woodcut Press Club'],
  thought: ['Natural Philosophy Society', 'Rationalist Club', 'Civic Reform League', 'Moral Philosophy Circle', 'Debating Society'],
  faith: ['Pilgrims’ Brotherhood', 'Almsgiving Society', 'Evening Prayer Movement', 'Hospitallers’ Guild'],
  music: ['Choral Society', 'Fiddlers’ Guild', 'Street Ballad Revival', 'Town Band Association']
};
const KINDS = {art: 'an art society', thought: 'a society for ideas', faith: 'a religious movement', music: 'a music society'};

/** A technological advance, as the science paper that would announce it. */
function paperOf(message, year) {
  let m;
  if ((m = message.match(/^(.+?) (developed|introduced) (.+?) in (.+?)(?:, bringing (.+?)\.|; (.+?) Its benefits now persist\.)$/))) {
    const who = m[1].replace(/ of .+$/, ''), what = m[3], where = m[4], gain = m[5] ?? m[6] ?? '', made = m[2] === 'developed';
    return {year, message, score: made ? 70 : 61,
      head: made ? `${who} publishes a paper on ${what}` : `${who} reports on bringing ${what} to ${where}`,
      sub: made ? `A new advance for ${where}${gain ? `: ${gain.replace(/\.$/, '')}` : ''}.` : `Already in use elsewhere; ${where} adopts it${gain ? `, ${gain.replace(/\.$/, '')}` : ''}.`};
  }
  if ((m = message.match(/^(.+?) entered the (.+?)\.$/))) return {year, message, score: 80, head: `${m[1]} enters the ${m[2]}`, sub: 'Scholars date the change from the discoveries of recent decades.'};
  return null;
}

/** The year's sim events that deserve the front page, each given to the channel that covers its beat (plus a second angle on the biggest). */
export function pressYear(world, sim, ctx) {
  const hist = sim.history ?? [], cats = sim.history_categories ?? [];
  if (hist.length < world.seen) world.seen = 0;
  const fresh = [], papers = [];
  for (let i = world.seen; i < hist.length; i++) {
    const [year, raw] = hist[i], message = ctx.render(raw);
    if (cats[i] === 'discovery') { const p = paperOf(message, year); if (p) papers.push({...p, i}); continue; } // every technological advance becomes a paper
    const it = classify({message, category: cats[i] || 'world'});
    if (it && it.score >= 60) fresh.push({...it, year, message, i});
  }
  world.seen = hist.length;
  // the three most important advances of the year are printed in the Scientific Observer, whatever else is happening
  papers.sort((a, b) => b.score - a.score || a.i - b.i);
  for (const p of papers.slice(0, 3)) world.say(p.year, 'sage', 'tech', p.head, p.sub, {score: p.score, text: p.message});
  fresh.sort((a, b) => b.score - a.score || a.i - b.i);
  for (const it of fresh.slice(0, 6)) {
    const kind = {WAR: 'war', PEACE: 'peace', DISASTER: 'disaster', CRISIS: 'crisis', HEALTH: 'health', CURE: 'cure', DISCOVERY: 'tech', ECONOMY: 'economy', POLITICS: 'politics', CULTURE: 'culture'}[it.tag] ?? 'news';
    const ch = BEAT[kind] ?? 'hearth', k = it.i;
    world.say(it.year, ch, kind, it.headline, it.sub, {score: it.score, text: it.message});
    // a second angle for the biggest stories
    if (kind === 'war' && it.score >= 90) world.say(it.year, 'ledger', 'war', `Merchants brace for impact: ${it.headline}`, 'Insurers raise rates and caravans wait at the border', {score: it.score - 20, text: it.message});
    else if (kind === 'politics' && it.score >= 80 && R(sim, 90, k) < 0.7) world.say(it.year, 'whisper', 'politics', `Court insiders weigh in: ${it.headline}`, 'Sources close to the court would not comment', {score: it.score - 25, text: it.message});
    else if (kind === 'disaster' && it.score >= 78) world.say(it.year, 'hearth', 'disaster', `Neighbouring towns organise relief: ${it.headline}`, 'Nearby towns are collecting food and blankets for those who lost homes', {score: it.score - 15, text: it.message});
    else if (kind === 'health' && it.score >= 80) world.say(it.year, 'ledger', 'health', `Prices move in response to outbreak: ${it.headline}`, 'Prices of herbs and linen are already rising', {score: it.score - 22, text: it.message});
    else if (kind === 'tech' && it.score >= 50 && R(sim, 91, k) < 0.5) world.say(it.year, 'lantern', 'tech', `Scholars weigh the significance: ${it.headline}`, 'A public debate is expected at the next meeting of the learned societies', {score: it.score - 10, text: it.message});
  }
}

/** A title no work in the record already carries, so a prize can only mean one premiere. */
const fresh = (world, r) => { const used = new Set(world.works.map(w => w.title)); for (let i = 0; i < TITLES.length; i++) { const t = TITLES[(Math.floor(r * TITLES.length) + i) % TITLES.length]; if (!used.has(t)) return t; }
  for (const tail of [' Revisited', ' by Lamplight', ' in Spring', ' in Autumn', ', Second Telling', ' at Dusk', ' Again']) for (let i = 0; i < TITLES.length; i++) { const t = TITLES[(Math.floor(r * TITLES.length) + i) % TITLES.length] + tail; if (!used.has(t)) return t; }
  return TITLES[Math.floor(r * TITLES.length)] + ` (${world.works.length})`; };
const folk = (sim, town, ok) => { const out = []; for (const p of sim.people.values()) if (p.settlement === town.id && p.age >= 16 && ok(p)) out.push(p); return out.sort((a, b) => a.id - b.id); };
const name = (sim, p) => sim.full_name(p).split(' of ')[0];
const has = (c, ...t) => !!c && t.some(x => c.technologies?.has?.(x));

/** What the world made this year. Returns nothing; stories land in world.stories. */
export function cultureYear(world, sim, life, towns) {
  const y = sim.year, list = [...towns.values()].filter(t => t.pop >= 30).sort((a, b) => a.s.id - b.s.id);
  if (!list.length) return;
  const at = (salt, w = t => t.pop) => { const tot = list.reduce((a, t) => a + w(t), 0); let r = R(sim, salt) * tot; for (const t of list) { r -= w(t); if (r <= 0) return t; } return list.at(-1); };
  const cn = t => sim.countries.get(t.s.country);
  const ping = (p, df) => { if (p && df) life.apply(sim, p, {df}); };

  // a premiere, when a performer lives in a town big enough to have an audience
  if (R(sim, 1) < 0.55) {
    const t = at(2), art = folk(sim, t.s, p => p.job === 'performer')[0];
    if (art && t.pop >= 40) {
      const kind = has(cn(t), 'printing') ? 'novel' : has(cn(t), 'epic poetry', 'writing') ? 'epic poem' : 'ballad', title = fresh(world, R(sim, 3));
      const mood = pick(['Reviews were mostly positive.', 'Critics were divided.', 'Opening night sold out.', 'Early audiences praised it.', 'Reviewers found it too long.'], R(sim, 5));
      world.works.unshift({id: world.nextWork++, year: y, title, kind, by: art.id, byName: name(sim, art), town: t.s.id, townName: t.s.name}); world.works.length = Math.min(world.works.length, 40);
      world.say(y, 'lantern', 'premiere', kind === 'novel' ? `${name(sim, art)} publishes the novel “${title}”` : `${name(sim, art)} premieres “${title}” in ${t.s.name}`, `A new ${kind} from ${t.s.name}. ${mood}`, {score: 66, town: t.s.id, act: 'attend', who: art.id});
      ping(art, 1.5);
    }
  }
  // a festival
  if (R(sim, 6) < 0.5) {
    const t = at(7), f = pick(FEST, R(sim, 8)), guests = Math.round(t.pop * (1.2 + R(sim, 9) * 2.5));
    world.say(y, R(sim, 10) < 0.5 ? 'hearth' : 'lantern', 'festival', `${f} in ${t.s.name} draws ${num(guests)} visitors`, pick(['Local inns reported full bookings.', 'The procession ran until evening.', 'Traders said it was their best week of the year.', 'Police reported no major incidents.'], R(sim, 11)), {score: 58, town: t.s.id, act: 'attend'});
  }
  // the cup: two towns of one country meet
  if (y % 2 === 0 && list.length >= 2 && R(sim, 12) < 0.85) {
    const a = at(13), others = list.filter(t => t !== a && t.s.country === a.s.country);
    if (others.length) {
      const b = others[Math.floor(R(sim, 14) * others.length)], aWin = R(sim, 15) < 0.5 + (a.pop - b.pop) / (4 * (a.pop + b.pop)), w = aWin ? a : b, l = aWin ? b : a;
      const team = `${w.s.name} ${pick(BEAST, unit(sim.geo_seed ?? 0, w.s.id, 77))}`, n = (world.cup.titles[w.s.id] = (world.cup.titles[w.s.id] ?? 0) + 1);
      world.cup.last = {year: y, winner: w.s.id, team, loser: l.s.name};
      world.say(y, 'hearth', 'cup', `${team} win the Inter-Town Cup`, `${n === 1 ? 'Their first title' : `Their title number ${n}`}, after beating ${l.s.name} in the final. ${pick(['Crowds filled the main street.', 'The losing side blamed the pitch.', 'Attendance was a record.'], R(sim, 16))}`, {score: 56, town: w.s.id, act: 'attend'});
    }
  }
  // a treatise from a scholar
  if (R(sim, 17) < 0.35) {
    const t = at(18), s = folk(sim, t.s, p => ['scholar', 'scientist', 'teacher'].includes(p.job))[0];
    if (s && has(cn(t), 'writing', 'paper')) {
      // more often than not, a study of something the country has actually learned
      const known = [...(cn(t)?.technologies ?? [])].sort(), topic = known.length && R(sim, 31) < 0.6 ? `${pick(known, R(sim, 32))} and its uses`
        : pick(['the tides', 'standard weights and measures', 'why crops fail', 'the movement of the stars', 'the history of debt', 'the foundations of law'], R(sim, 19));
      world.say(y, 'sage', 'treatise', `${name(sim, s)} of ${t.s.name} publishes a study of ${topic}`, pick(['The first printing sold out within weeks.', 'Colleagues disagree with its main claim.', 'It is already used in teaching.'], R(sim, 20)), {score: 60, town: t.s.id, who: s.id});
      ping(s, 1.5);
    }
  }
  // a new school of art or thought, sometimes spreading
  const live = world.movements.filter(m => !m.ended);
  if (live.length < 5 && R(sim, 21) < 0.16) {
    const t = at(22), f = folk(sim, t.s, p => ['performer', 'scholar', 'artisan', 'scientist'].includes(p.job))[0];
    if (f) {
      const kind = pick(Object.keys(KINDS), R(sim, 23)), nm = pick(SCHOOLS[kind], R(sim, 24));
      if (!world.movements.some(m => m.name === nm && !m.ended)) {
        world.movements.push({id: world.nextMove++, name: nm, kind, born: y, town: t.s.id, townName: t.s.name, country: t.s.country, founder: f.id, founderName: name(sim, f), reach: [t.s.id], ended: null});
        world.say(y, 'lantern', 'movement', `${nm} founded in ${t.s.name}`, `${KINDS[kind].charAt(0).toUpperCase()}${KINDS[kind].slice(1)}, started by ${name(sim, f)}.`, {score: 74, town: t.s.id, who: f.id});
        ping(f, 2);
      }
    }
  }
  for (const m of world.movements) {
    if (m.ended) continue;
    if (R(sim, 26, m.id) < 0.15 && m.reach.length < 6) { // it spreads
      const t = list.find(x => !m.reach.includes(x.s.id) && R(sim, 27, m.id, x.s.id) < 0.4);
      if (t) { m.reach.push(t.s.id); world.say(y, 'lantern', 'movement', `${m.name} opens a branch in ${t.s.name}`, `Now active in ${m.reach.length} towns. It began in ${m.townName}.`, {score: 54, town: t.s.id}); }
    }
    if (y - m.born >= 12 && R(sim, 28, m.id) < 0.1) { m.ended = y; world.say(y, 'lantern', 'movement', `${m.name} disbands after ${y - m.born} years`, `Its last members in ${m.townName} have stopped meeting`, {score: 50, town: m.town}); }
  }
  // a trial of the year: a rich person is accused of something
  if (R(sim, 30) < 0.22) {
    const rich = [...sim.people.values()].filter(p => p.age >= 25 && (p.wealth ?? 0) > 60).sort((a, b) => (b.wealth ?? 0) - (a.wealth ?? 0)).slice(0, 12);
    const p = rich[Math.floor(R(sim, 31) * rich.length)], t = p && towns.get(p.settlement);
    if (p && t) {
      const crime = pick(['selling grain underweight', 'bribing a judge', 'selling the same field twice', 'hiding a debt', 'insulting the town council'], R(sim, 32)), r = R(sim, 33);
      const verdict = r < 0.4 ? 'cleared of all charges' : r < 0.85 ? 'fined heavily' : 'driven out of the town';
      world.say(y, 'whisper', 'trial', `${name(sim, p)} of ${t.s.name} accused of ${crime}`, `Verdict: ${verdict}. ${pick(['The court was full.', 'The jury took one night to decide.', 'The case was followed closely in town.'], R(sim, 34))}`, {score: 62, town: t.s.id, who: p.id});
      if (r >= 0.4) life.apply(sim, p, {df: -3, dw: -Math.round((p.wealth ?? 0) * (r < 0.85 ? 0.12 : 0.25))});
    }
  }
  // fashion
  if (R(sim, 35) < 0.3) {
    const t = at(36), [what, why] = pick(FASHION, R(sim, 37));
    world.say(y, 'whisper', 'fashion', `${what.charAt(0).toUpperCase()}${what.slice(1)} become popular in ${t.s.name}`, `The trend is credited to ${why}.`, {score: 40, town: t.s.id});
  }
  // the oldest resident
  if (R(sim, 38) < 0.18) {
    const old = [...sim.people.values()].filter(p => p.age >= 80).sort((a, b) => b.age - a.age || a.id - b.id)[0];
    if (old && towns.get(old.settlement)) world.say(y, 'hearth', 'elder', `${name(sim, old)}, ${old.age}, is the oldest person in the world`, `Of ${towns.get(old.settlement).s.name}. Says the secret is ${pick(['plain bread', 'hard work', 'a long walk every morning', 'a quiet life'], R(sim, 39))}.`, {score: 48, town: old.settlement, who: old.id});
  }
  // a prize every fifth year
  if (y % 5 === 0 && R(sim, 40) < 0.9) {
    const pool = world.works.filter(w => y - w.year < 10 && sim.people.has(w.by));
    const w = pool.sort((a, b) => b.year - a.year || a.id - b.id)[Math.floor(R(sim, 41) * pool.length)];
    if (w) { world.say(y, 'lantern', 'prize', `${w.byName} wins the Literary Prize for “${w.title}”`, `Premiered in ${w.townName} in year ${w.year}. Awarded every five years; the last winner was in ${world.prizes.at(-1)?.year ?? 'the first round'}.`, {score: 78, town: w.town, who: w.by}); world.prizes.push({year: y, by: w.by, byName: w.byName, title: w.title}); ping(sim.people.get(w.by), 3); }
  }
  // a review of the decade
  if (y % 10 === 0 && y > 0) {
    const pop = [...sim.people.values()].length, then = world.census[world.census.length - 1];
    world.census.push([y, pop]);
    world.say(y, 'hearth', 'census', `Census: ${num(pop)} people in the world${then ? `, ${pop >= then[1] ? 'up' : 'down'} ${Math.abs(Math.round((pop / then[1] - 1) * 100))}% in ten years` : ''}`, `${list.length} towns of any size. ${world.firms.size ? `${[...world.firms.values()].filter(f => f.alive).length} firms trade.` : ''}`, {score: 64});
  }
}
