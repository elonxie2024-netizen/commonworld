// What the owner of a firm can do with it, beyond choosing a general direction: take on or let go of workers, pay more, advertise,
// put money in or take it out, open a branch in a town of their choice, launch a new line, buy a rival, and the moves that belong to
// each kind of business (a brewery brews a new ale, a shipyard bids for a navy contract...). Each move costs the firm or the owner
// something, changes the firm a little (its capital, name, workforce, or its returns for the next few years) and sometimes fails.
// A firm can take two moves a year. Everything here lives in the World's own overlay and uses the same hash dice as the rest.
import {unit} from './life_seasons.js';
import {money, plural} from './units.js';
import {SECTORS, log, clamp, worth} from './world_firms.js';

export const MOVES_A_YEAR = 2;
const pick = (list, r) => list[Math.floor(r * list.length) % list.length];

/** A better (or worse) run for the next few years: added to the firm's yearly return while it lasts. */
export function addEdge(f, y, roi, years) {
  const live = f.edge && f.edge.until >= y ? f.edge : null;
  f.edge = {roi: clamp((live?.roi ?? 0) + roi, -0.08, 0.08), until: Math.max(live?.until ?? 0, y + years)};
}
/** What a move does to the firm: its capital (as a share of itself), its reputation, its workforce and its edge. */
function hit(f, y, o) {
  if (o.cap) f.cap = Math.max(1, f.cap * (1 + o.cap));
  if (o.rep) f.rep = clamp(f.rep + o.rep, 0, 100);
  if (o.crew) f.crew = (f.crew ?? 0) + o.crew;
  if (o.edge) addEdge(f, y, o.edge[0], o.edge[1]);
  if (o.content) f.content = y + o.content;
}
const staffOf = f => f.staff + 0;

// ---- the moves any firm can make. cost is paid from the firm's capital unless `own`, when the owner pays.
const GENERIC = [
  {id: 'hire', group: 'People', label: 'Hire two more workers', info: (f, c) => `Costs the firm about ${money(Math.max(3, f.cap * 0.04))}. More output, and a bigger wage bill.`, cost: f => Math.max(3, f.cap * 0.04),
    need: f => (f.crew ?? 0) >= 12 ? 'The town has no more spare hands.' : '',
    run: (f, c) => { hit(f, c.y, {crew: 2, edge: [0.015, 2]}); return `You took on two more workers at ${f.name}.`; }},
  {id: 'raise', group: 'People', label: 'Pay everyone more', info: f => `Costs the firm about ${money(f.cap * 0.05)}. Happier staff and a better name, and no strikes for three years.`, cost: f => f.cap * 0.05, need: () => '',
    run: (f, c) => { hit(f, c.y, {rep: 4, content: 3}); return `You raised wages at ${f.name}. Word got round the town, and nobody is talking of a strike.`; }},
  {id: 'trim', group: 'People', label: 'Let two workers go', info: () => 'Saves money this year, at a cost to the firm’s name.', cost: () => 0, need: f => staffOf(f) < 5 ? 'It is already too small to cut.' : '',
    run: (f, c) => { hit(f, c.y, {crew: -2, rep: -5, edge: [0.02, 1]}); return `You let two workers go at ${f.name}. The books look better, and the town noticed.`; }},
  {id: 'advertise', group: 'Money', label: 'Advertise', info: f => `Costs the firm about ${money(Math.max(2, f.cap * 0.03))}. A better name, and a few more customers.`, cost: f => Math.max(2, f.cap * 0.03), need: () => '',
    run: (f, c) => { const big = c.u(1) < 0.3; hit(f, c.y, {rep: big ? 8 : 5, edge: [0.01, 1]}); return big ? `Your campaign for ${f.name} caught on and people are talking about it.` : `You put ${f.name} in front of the town, and trade picked up a little.`; }},
  {id: 'invest', group: 'Money', label: 'Put in some of your own money', own: true, info: (f, c) => `Puts ${money(Math.max(5, Math.min(c.v.wealth * 0.25, 120)))} of yours into the firm’s capital.`, cost: (f, c) => Math.max(5, Math.min(c.v.wealth * 0.25, 120)),
    need: (f, c) => c.v.wealth < 8 ? 'You have too little to put in.' : '',
    run: (f, c, amt) => { f.cap += amt; addEdge(f, c.y, 0.005, 2); return `You put ${money(amt)} of your own money into ${f.name}.`; }},
  {id: 'withdraw', group: 'Money', label: 'Take money out of the firm', info: f => `Takes about ${money(f.cap * 0.15)} out for yourself. The firm is left with less to work with.`, cost: () => 0,
    need: f => f.cap < 25 ? 'There is too little in it to take anything.' : '',
    run: (f, c) => { const amt = Math.round(f.cap * 0.15 * 10) / 10; f.cap -= amt; c.pay = -amt; return `You took ${money(amt)} out of ${f.name} for yourself.`; }},
  {id: 'newline', group: 'Growth', label: 'Launch a new line of goods', info: f => `Costs the firm about ${money(Math.max(4, f.cap * 0.08))}. It may take off, or it may flop.`, cost: f => Math.max(4, f.cap * 0.08), need: () => '',
    run: (f, c) => { const ok = c.u(2) < clamp(0.52 + (f.rep - 30) / 250, 0.25, 0.8); if (ok) { hit(f, c.y, {edge: [0.04, 3], rep: 3}); return `Your new line at ${f.name} sold well, and the whole town is buying it.`; } hit(f, c.y, {rep: -2, cap: -0.04}); return `Your new line at ${f.name} did not catch on and the stock was sold off at a loss.`; }}
];

// ---- the moves of each kind of business: {id, label, info, cost (share of capital), chance, win/lose: {text, cap, rep, crew, edge: [roi, years]}}
const SPECIAL = {
  mill: [{id: 'stones', label: 'Fit new millstones', info: 'A dependable improvement.', cost: 0.1, chance: 0.88, win: {text: 'The new stones grind finer and faster. Bakers are queueing.', edge: [0.03, 3], rep: 2}, lose: {text: 'The new stones cracked in their first month and had to be replaced.', cap: -0.05}},
    {id: 'army', label: 'Bid to supply the army’s flour', info: 'Large orders, if you win the contract.', cost: 0.06, chance: 0.5, win: {text: 'You won the army’s flour contract. The mill runs night and day.', cap: 0.14, rep: 2, edge: [0.02, 2]}, lose: {text: 'The contract went to a rival, and you were left with sacks nobody wanted.', cap: -0.06}}],
  weaver: [{id: 'dyes', label: 'Buy new dyes', info: 'Colour sells.', cost: 0.09, chance: 0.75, win: {text: 'Your new colours are the fashion of the season.', edge: [0.035, 3], rep: 3}, lose: {text: 'The dyes ran in the first wash, and customers brought their cloth back.', rep: -3, cap: -0.04}},
    {id: 'abroad', label: 'Sell cloth abroad', info: 'Bigger markets, bigger risk.', cost: 0.12, chance: 0.55, win: {text: 'A merchant took your whole stock to a foreign market and came back with silver.', cap: 0.16, rep: 2}, lose: {text: 'The cargo was held at the border and half of it spoiled.', cap: -0.09}}],
  brewery: [{id: 'ale', label: 'Brew a new ale', info: 'Your name on a new barrel.', cost: 0.07, chance: 0.7, win: {text: 'Your new ale was a hit, and the inns are asking for more.', edge: [0.03, 3], rep: 5}, lose: {text: 'The new ale was thin and sour. The barrels went to the pigs.', cap: -0.04, rep: -2}},
    {id: 'inns', label: 'Sign a deal with the inns', info: 'Steady custom for a lower price.', cost: 0.05, chance: 0.8, win: {text: 'Every inn in town now pours your ale.', edge: [0.025, 3]}, lose: {text: 'The inns beat you down on price until it barely paid.', cap: -0.02}}],
  forge: [{id: 'tools', label: 'Make better tools', info: 'Farmers and builders will pay for it.', cost: 0.1, chance: 0.8, win: {text: 'Your new tools are sharper and last longer. Orders have doubled.', edge: [0.03, 3], rep: 3}, lose: {text: 'The new tools bent in use, and you refunded the first customers.', cap: -0.05, rep: -2}},
    {id: 'arms', label: 'Take an arms contract', info: 'Pays best in wartime. People talk.', cost: 0.1, chance: 0.6, win: {text: 'You armed the garrison, and the treasury paid well.', cap: 0.18, rep: -2}, lose: {text: 'The garrison paid late and the finished swords sat in your yard.', cap: -0.08}}],
  quarry: [{id: 'monument', label: 'Cut stone for a monument', info: 'A showpiece, if you can deliver.', cost: 0.1, chance: 0.65, win: {text: 'The monument was raised in your stone, and the town came to see it.', cap: 0.12, rep: 5}, lose: {text: 'A block cracked on the cart, and the monument was late and cost more than it paid.', cap: -0.07, rep: -2}},
    {id: 'road', label: 'Bid on road building', info: 'Years of steady orders.', cost: 0.06, chance: 0.6, win: {text: 'You won the road contract. Carts of stone leave every morning.', edge: [0.03, 4]}, lose: {text: 'Another quarry undercut you and you lost the bid.', cap: -0.03}}],
  trader: [{id: 'caravan', label: 'Send a caravan', info: 'Rich returns, or a lost cargo.', cost: 0.14, chance: 0.6, win: {text: 'The caravan came home laden, and your goods sold at twice their price.', cap: 0.2, rep: 2}, lose: {text: 'Bandits took the caravan on the third day.', cap: -0.12}},
    {id: 'route', label: 'Open a new trade route', info: 'It takes years to pay back.', cost: 0.1, chance: 0.65, win: {text: 'The new route is busy, and other towns want what you carry.', edge: [0.035, 4], rep: 2}, lose: {text: 'The new route proved dangerous and slow, and you gave it up.', cap: -0.06}}],
  shipyard: [{id: 'ship', label: 'Build a ship on spec', info: 'Find a buyer afterwards.', cost: 0.18, chance: 0.6, win: {text: 'A captain bought the new ship the day it was launched.', cap: 0.25, rep: 4}, lose: {text: 'Nobody wanted the ship, and you sold her at a loss.', cap: -0.12}},
    {id: 'navy', label: 'Bid for a navy contract', info: 'Big, if you win.', cost: 0.1, chance: 0.45, win: {text: 'The admiralty gave you its order, and the yard is full for years.', edge: [0.04, 4], rep: 4}, lose: {text: 'The navy chose another yard.', cap: -0.05}}],
  press: [{id: 'pamphlet', label: 'Print a pamphlet', info: 'Cheap to do. It may stir trouble.', cost: 0.04, chance: 0.7, win: {text: 'Your pamphlet sold out in a day and was argued over in every shop.', cap: 0.08, rep: 4}, lose: {text: 'The pamphlet angered someone powerful, and a magistrate came to inspect your press.', cap: -0.03, rep: -5}},
    {id: 'book', label: 'Print a book', info: 'Slow work, a long reward.', cost: 0.12, chance: 0.65, win: {text: 'The book found its readers, and booksellers in other towns ordered it.', edge: [0.03, 4], rep: 5}, lose: {text: 'The book sold few copies, and the type had to be broken up.', cap: -0.07}}],
  bank: [{id: 'farmloans', label: 'Lend to the farmers', info: 'Safe in a good year.', cost: 0.1, chance: 0.75, win: {text: 'The harvest was good and the farmers paid back with interest.', cap: 0.1, rep: 2}, lose: {text: 'The harvest failed and a third of your loans could not be repaid.', cap: -0.09}},
    {id: 'bond', label: 'Underwrite a loan to the government', info: 'Large, and exposed to the country’s luck.', cost: 0.15, chance: 0.6, win: {text: 'The treasury paid you back in full and in good time.', cap: 0.17}, lose: {text: 'The treasury stretched out its payments, and you took a heavy loss.', cap: -0.12}}],
  foundry: [{id: 'steel', label: 'Try a new steel process', info: 'A technical gamble.', cost: 0.12, chance: 0.6, win: {text: 'The new process makes a harder steel. Engineers want it.', edge: [0.04, 4], rep: 4}, lose: {text: 'The new furnace cracked and cost weeks of work.', cap: -0.08}},
    {id: 'engines', label: 'Build engines', info: 'Large orders from mills and railways.', cost: 0.14, chance: 0.6, win: {text: 'Your first engines were delivered, and every mill owner in town came to look.', cap: 0.18, rep: 3}, lose: {text: 'The engines failed their trials and had to be rebuilt.', cap: -0.1, rep: -2}}],
  railway: [{id: 'line', label: 'Lay a new line', info: 'Years of work for a big return.', cost: 0.2, chance: 0.6, win: {text: 'The new line opened to cheering crowds, and trains are full.', edge: [0.05, 5], rep: 5}, lose: {text: 'The new line ran over budget, and the work stopped half done.', cap: -0.14}},
    {id: 'timetable', label: 'Reorganise the timetable', info: 'Cheap, and it usually helps.', cost: 0.03, chance: 0.8, win: {text: 'Trains now run on time, and passengers noticed.', edge: [0.02, 3], rep: 3}, lose: {text: 'The new timetable confused everyone, and the old one was restored.', rep: -2}}]
};

/** The moves open to the owner of this firm right now. */
export function movesFor(f, c) {
  const y = c.y, used = f.mv?.y === y ? f.mv.n : 0, left = Math.max(0, MOVES_A_YEAR - used), out = [];
  const add = (m, cost, own, why, group, label, info, arg = '') => out.push({id: `${m}${arg}`, group, label, text: info, cost: Math.round(cost * 10) / 10, own, enabled: !why && left > 0, why: why || (left > 0 ? '' : 'You have done what you can for this firm this year.')});
  for (const g of GENERIC) { const cost = g.cost(f, c), why = g.need(f, c) || (!g.own && cost > f.cap * 0.6 ? 'The firm cannot spare that much.' : g.own && c.v.wealth < cost ? 'You cannot afford that.' : ''); add(g.id, cost, !!g.own, why, g.group, g.label, g.info(f, c)); }
  const towns = [...c.towns.values()].filter(t => t.s.country === f.country && t.s.id !== f.town && !f.branches.includes(t.s.id) && t.pop >= 25).sort((a, b) => b.pop - a.pop).slice(0, 3);
  for (const t of towns) { const cost = Math.max(10, f.cap * 0.12), why = f.branches.length >= 3 ? 'It already has as many branches as it can run.' : f.cap < 50 ? 'It is too small to open a branch yet.' : cost > f.cap * 0.6 ? 'The firm cannot spare that much.' : ''; add('branch', cost, false, why, 'Growth', `Open a branch in ${t.s.name}`, `Costs the firm about ${money(cost)}. A bigger market, a town of ${t.pop}.`, `:${t.s.id}`); }
  const rivals = [...c.world.firms.values()].filter(x => x.alive && x.id !== f.id && x.sector === f.sector && x.town === f.town && x.owner == null && x.cap < f.cap * 0.6).sort((a, b) => b.cap - a.cap).slice(0, 2);
  for (const r of rivals) { const cost = r.cap * 0.6, why = cost > f.cap * 0.6 ? 'The firm cannot afford to buy it yet.' : ''; add('buy', cost, false, why, 'Growth', `Buy out ${r.name}`, `A rival in your own town. Costs the firm about ${money(cost)}, and you take over its customers and some of its staff.`, `:${r.id}`); }
  for (const s of SPECIAL[f.sector] ?? []) { const cost = Math.max(3, f.cap * s.cost), why = cost > f.cap * 0.6 ? 'The firm cannot spare that much.' : ''; add(s.id, cost, false, why, SECTORS[f.sector]?.label ?? 'Business', s.label, `${s.info} Costs about ${money(cost)}; about a ${Math.round(s.chance * 100)}% chance it works.`); }
  return {left, moves: out};
}

/** Carry out one move for the owner. Returns {text, tag, pay, bump}. Throws a plain Error when it cannot be done. */
export function doMove(f, move, c) {
  const [id, arg] = String(move).split(':'), y = c.y, used = f.mv?.y === y ? f.mv.n : 0;
  if (used >= MOVES_A_YEAR) throw Error('You have done what you can for this firm this year. Give it time.');
  const m = movesFor(f, c).moves.find(x => x.id === String(move));
  if (!m) throw Error('That is not possible for this firm right now.');
  if (!m.enabled) throw Error(m.why || 'That is not possible for this firm right now.');
  const u = k => unit(c.sim.geo_seed ?? 0, y, 900 + f.id, used * 31 + k), cc = {...c, u, y};
  let text, pay = 0;
  const g = GENERIC.find(x => x.id === id), s = (SPECIAL[f.sector] ?? []).find(x => x.id === id);
  if (g) {
    const cost = g.cost(f, c);
    if (g.own) { text = g.run(f, cc, cost); pay = -cost; }
    else { f.cap -= cost; text = g.run(f, cc); if (cc.pay) pay = -cc.pay; }
  } else if (id === 'branch') {
    const t = c.towns.get(Number(arg)); if (!t) throw Error('That town is not open to you.');
    f.cap -= m.cost; f.branches.push(t.s.id); addEdge(f, y, 0.01, 3); log(f, y, `Opened a branch in ${t.s.name}.`);
    text = `You opened a branch of ${f.name} in ${t.s.name}.`;
    c.world.say(y, 'ledger', 'firm', `${f.name} opens a branch in ${t.s.name}`, `The ${f.townName} ${SECTORS[f.sector].label.toLowerCase()} now operates in ${f.branches.length + 1} towns`, {score: 52, town: f.town, firm: f.id});
  } else if (id === 'buy') {
    const r = c.world.firms.get(Number(arg)); if (!r || !r.alive) throw Error('That firm is gone.');
    f.cap -= m.cost; f.cap += r.cap * 0.5; r.alive = false; r.ended = y; r.why = `bought by ${f.name}`; log(r, y, `Bought by ${f.name}.`); log(f, y, `Bought ${r.name}.`);
    hit(f, y, {crew: 2, rep: 2, edge: [0.025, 3]}); text = `You bought out ${r.name}. Its customers and a few of its workers came with it.`;
    c.world.say(y, 'ledger', 'firm', `${f.name} buys ${r.name}`, `A ${SECTORS[f.sector].label.toLowerCase()} merger in ${f.townName}`, {score: 60, town: f.town, firm: f.id});
  } else if (s) {
    f.cap -= m.cost; const ok = u(5) < clamp(s.chance + (f.rep - 30) / 400, 0.2, 0.92), o = ok ? s.win : s.lose;
    hit(f, y, o); text = o.text;
  } else throw Error('That is not possible for this firm right now.');
  f.mv = {y, n: used + 1}; log(f, y, text.replace(/^You /, 'The owner ').replace(/ your /g, ' their '));
  return {text, pay, tag: `${f.name}: ${m.label.toLowerCase()}`, bump: {skill: 0.4, connections: 0.2}};
}

/** Sell the firm: the owner takes a fair price and it carries on under someone else. */
export function sellFirm(f, c) {
  const price = Math.round(Math.min(worth(f), f.cap * 1.6) * 0.85 * 10) / 10;
  f.owner = null; log(f, c.y, `Sold by its owner for ${money(price)}.`);
  return {text: `You sold ${f.name} for ${money(price)}. It carries on under a new owner.`, pay: price, tag: `sold ${f.name}`};
}
