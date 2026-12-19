// What your choices do to the country you live in. With "People shape the world" on, a decision, a situation in your trade or a move at
// your firm changes the real country's food, stability, prosperity, learning or treasury; off, it stays your own story. Each country can
// only be moved so far in a year, so no one can play a single button into a golden age. No random numbers are drawn.
import {worldOf} from './world.js';

/** The most one year of the player's choices can move a country. */
const LIMIT = {food: 5, stability: 4, prosperity: 4, research: 3, treasury: 300};
const WORD = {food: 'food', stability: 'stability', prosperity: 'prosperity', research: 'learning', treasury: 'treasury'};
const F = food => ({food}), S = stability => ({stability}), P = prosperity => ({prosperity}), R = research => ({research}), T = treasury => ({treasury});

// key -> change, or [change if it goes well, change if it goes badly]
export const IMPACT = {
  'war/volunteer': S(0.5), 'war/supply': P(0.6), 'war/medic': S(0.8), 'war/command': S(0.8), 'war/speech': S(1.5), 'war/flee': S(-0.5), 'war/exempt': T(20),
  'plague/tend': S(0.6), 'plague/cure': {stability: 1.5, research: 0.3}, 'plague/study': R(0.8), 'plague/sell': S(-0.6), 'plague/flee': S(-0.3),
  'famine/share': {food: 1.2, stability: 0.5}, 'famine/granary': {food: 3, stability: 1}, 'famine/relief': {food: 2, stability: 1}, 'famine/hoard': S(-0.6), 'famine/speculate': {food: -1.2, stability: -1},
  'settlers/fund': P(0.6), 'tax/pay': T(25), 'tax/argue': T(15), 'tax/hide': S(-0.3), 'publicworks/give': {prosperity: 1, stability: 0.5}, 'publicworks/organise': {prosperity: 0.6, stability: 1}, 'publicworks/refuse': S(-0.3),
  'jury/serve': S(0.5), 'jury/skip': S(-0.3), 'schooling/school': R(0.4), 'schooling/work': R(-0.2), 'course/pay': R(0.3), 'course/self': R(0.2),
  // situations in a line of work
  'dry/carry': [F(0.8), F(-0.5)], 'dry/ditch': [F(1.5), S(-0.6)], 'dry/wait': [F(0.4), F(-1)], 'buyer/market': [P(0.4), P(0)], 'buyer/hold': [F(0.6), F(-0.8)],
  'overtime/gang': [S(1.2), S(-0.8)], 'overtime/work': P(0.3), 'danger/take': [P(0.5), P(-0.3)], 'commission/take': [P(0.6), P(0)], 'method/learn': [{prosperity: 0.6, research: 0.5}, P(0)],
  'cargo/buy': [P(1), P(-0.4)], 'venture/join': [P(1), P(-0.4)], 'venture/alone': [P(1.2), P(-0.5)], 'poor/free': [S(1), S(0.3)], 'poor/turn': S(-0.6), 'remedy/test': [R(1.2), R(0.3)], 'remedy/buy': [R(0.5), S(-1)],
  'pupil/talk': [R(1), R(0)], 'pupil/teach': [R(0.8), R(0)], 'syllabus/comply': R(-0.6), 'syllabus/keep': [R(0.8), S(-0.5)], 'syllabus/both': [R(0.4), S(-0.3)],
  'experiment/repeat': [R(1.5), R(0.3)], 'experiment/publish': [R(1.8), R(-0.6)], 'patron/accept': [P(0.6), P(-0.2)], 'patron/terms': [R(1), R(0)], 'manuscript/buy': [R(1.2), R(0)], 'manuscript/read': [R(0.6), R(0)], 'critique/invite': [R(0.8), R(0)],
  'order/obey': {food: -0.8, stability: -1}, 'order/plead': [S(1), S(-0.4)], 'order/refuse': [S(1.5), S(-0.6)], 'deserter/help': [S(0.3), S(-0.4)],
  'bill/back': [{stability: 1.5, prosperity: 0.8}, S(-1)], 'bill/quiet': [P(0.6), P(0)], 'ally/defend': [S(0.3), S(-1.8)], 'ally/call': S(1.2),
  'partner/buy': [P(0.6), P(-0.4)], 'partner/new': [P(0.8), P(-0.5)], 'supplier/sign': [P(0.4), P(-0.4)], 'borrower/extend': [F(0.8), P(-0.3)], 'borrower/seize': S(-0.8), 'borrower/forgive': S(0.8), 'client/take': [P(0.6), S(-0.8)],
  'price/lower': S(0.2), 'rival/service': [P(0.4), P(0)], 'tip/buy': [P(0.8), P(-0.6)], 'panic/sell': S(-0.3), 'panic/buy': [{prosperity: 0.8, stability: 0.6}, P(-0.6)],
  'storm/sail': [P(1.2), P(-1)], 'storm/wait': P(0.2), 'design/report': [P(1), S(-0.3)], 'design/fix': [P(0.8), P(-1.2)], 'design/ignore': [P(0.5), P(-2)], 'rush/rush': [{prosperity: 1.5, stability: 0.5}, P(-1)], 'rush/right': [P(1.5), P(0)],
  'leak/print': [{stability: -0.8, treasury: 80}, S(-1.2)], 'leak/check': [{stability: 0.8, treasury: 60}, S(0)], 'slant/write': S(-0.4), 'slant/fair': [S(0.6), S(0)], 'slant/quit': [S(0.6), S(0)],
  'judge/gift': S(-1), 'judge/law': [S(0.8), S(0)], 'judge/report': [S(1.5), S(-0.4)], 'rents/lower': S(1), 'rents/same': [P(0.3), F(-1)], 'rents/terms': [{stability: 0.6, food: 0.6}, S(0)],
  // what happens to your firm
  'firmstrike/meet': {stability: 0.6, prosperity: 0.3}, 'firmstrike/talk': S(0.3), 'firmstrike/refuse': S(-0.8), 'firmrival/quality': P(0.5), 'firmrival/buyout': P(0.3), 'firmorder/take': P(1), 'firmorder/rush': P(0.6),
  'firminspect/comply': S(0.3), 'firminspect/bribe': S(-0.5), 'firmsupply/pay': P(0.2), 'firmsupply/cut': {prosperity: -0.6, food: -0.4},
  // what you do with a firm
  'found': P(1.2), 'close': {prosperity: -1, stability: -0.6}, 'move/hire': P(0.6), 'move/raise': {stability: 0.6, prosperity: 0.3}, 'move/trim': {stability: -0.8, prosperity: -0.4}, 'move/invest': P(0.5), 'move/withdraw': P(-0.4),
  'move/newline': P(0.5), 'move/branch': P(1.2), 'move/stones': F(0.8), 'move/army': {food: -0.3, prosperity: 0.6}, 'move/dyes': P(0.4), 'move/abroad': P(0.8), 'move/ale': P(0.4), 'move/inns': P(0.3), 'move/tools': {prosperity: 0.6, food: 0.6},
  'move/arms': {prosperity: 0.5, stability: -0.3}, 'move/monument': S(0.8), 'move/road': P(1), 'move/caravan': P(0.8), 'move/route': P(0.8), 'move/ship': P(0.8), 'move/navy': {prosperity: 0.6, stability: 0.3}, 'move/pamphlet': S(-0.6), 'move/book': R(1),
  'move/farmloans': F(1.2), 'move/bond': T(120), 'move/steel': R(1), 'move/engines': {prosperity: 1, research: 0.5}, 'move/line': P(1.8), 'move/timetable': P(0.4)
};

/** Choices public enough for a paper to print. */
const NEWS = {'famine/granary': 'opens their stores to the hungry', 'famine/relief': 'organises famine relief', 'war/speech': 'rallies the town for the war', 'publicworks/give': 'pays for repairs in town', 'publicworks/organise': 'brings neighbours out to mend the town',
  'bill/back': 'takes a stand on a disputed bill', 'leak/check': 'exposes an official who took bribes', 'leak/print': 'prints a story that shakes the town', 'judge/report': 'accuses a judge of asking for gifts', 'order/refuse': 'refuses an order to seize a village’s grain', 'overtime/gang': 'leads a work gang to refuse extra hours'};

/** Apply one choice to a country. Returns a sentence to add to the journal, or '' when nothing in the world changed. */
export function sway(sim, life, countryId, key, ok = true, who = null) {
  const entry = IMPACT[key]; if (!entry || !life.flow) return '';
  const c = sim.countries.get(countryId), d = Array.isArray(entry) ? entry[ok === false ? 1 : 0] : entry; if (!c) return '';
  const w = worldOf(life); if (!w.swayed || w.swayed.year !== sim.year) w.swayed = {year: sim.year, by: {}};
  const used = (w.swayed.by[countryId] ??= {}), said = [];
  for (const [stat, amount] of Object.entries(d)) {
    const room = LIMIT[stat] - (used[stat] ?? 0); let step = Math.sign(amount) * Math.min(Math.abs(amount), Math.max(0, room)); if (!step) continue;
    const before = c[stat] ?? 0, after = stat === 'treasury' || stat === 'research' ? Math.max(0, before + step) : Math.max(0, Math.min(100, before + step));
    step = Math.round((after - before) * 10) / 10; if (!step) continue;
    c[stat] = after; used[stat] = (used[stat] ?? 0) + Math.abs(step); said.push(`${WORD[stat]} ${step > 0 ? '+' : ''}${step}`);
  }
  if (!said.length) return '';
  if (NEWS[key] && who && ok !== false) w.say(sim.year, 'hearth', 'news', `${sim.full_name(who).split(' of ')[0]} ${NEWS[key]}`, `${c.name} felt it: ${said.join(', ')}`, {score: 46, town: who.settlement, who: who.id});
  return ` ${c.name} felt it: ${said.join(', ')}.`;
}
