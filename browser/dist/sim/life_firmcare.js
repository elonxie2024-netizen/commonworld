// What happens to the firms you own, and how you answer it: a strike, a rival across the street, a large order, an inspector, an offer to
// buy you out, a supplier that fails. Each is a pop-up with real choices and the outcome lands on the firm itself (its capital, name,
// staff and returns) and on your purse. Outcomes use the same hash dice as the rest of the life layer. The firm is part of the world's
// own overlay, so none of this touches the simulation.
import {worldOf} from './world.js';
import {foundFirm, log, clamp, worth} from './world_firms.js';
import {addEdge} from './world_moves.js';
import {money} from './units.js';

const opt = (id, label, hint, enabled = true, why = '') => ({id, label, hint, enabled, why: enabled ? '' : why, needsFlow: false});
const roll = (x, force, salt, chance) => force || x.u(salt) < chance;
const spend = (v, n) => Math.min(v.wealth, n);

export const CATEGORY = {firmstrike: 'career', firmrival: 'career', firmorder: 'career', firminspect: 'money', firmoffer: 'money', firmsupply: 'career'};
export const COOLDOWN = {firmstrike: 3, firmrival: 4, firmorder: 3, firminspect: 4, firmoffer: 6, firmsupply: 3};
export const STYLE = {firmstrike: ['users', '#b45309'], firmrival: ['hammer', '#b45309'], firmorder: ['coins', '#b45309'], firminspect: ['list', '#16a34a'], firmoffer: ['coins', '#16a34a'], firmsupply: ['hammer', '#b45309']};
export const EFFECT = {
  'firmstrike/meet': {honor: 1.5}, 'firmstrike/talk': {connections: 1}, 'firmstrike/refuse': {honor: -1},
  'firmrival/undercut': {skill: 0.5}, 'firmrival/quality': {skill: 1, honor: 0.5}, 'firmrival/buyout': {connections: 0.5}, 'firmrival/ignore': {},
  'firmorder/take': {skill: 0.8, connections: 0.5}, 'firmorder/rush': {skill: 0.4}, 'firmorder/decline': {},
  'firminspect/comply': {honor: 1}, 'firminspect/bribe': {honor: -3}, 'firminspect/contest': {connections: 0.5},
  'firmoffer/sell': {}, 'firmoffer/counter': {connections: 0.5}, 'firmoffer/refuse': {honor: 0.5},
  'firmsupply/pay': {}, 'firmsupply/find': {skill: 0.5, connections: 0.5}, 'firmsupply/cut': {}
};

/** A firm of the player's to have this happen to, or null. In a forced build (tests) one is founded if they have none. */
function target(x, force, salt, chance) {
  if (!roll(x, force, salt, chance)) return null;
  const w = worldOf(x.life), mine = [...w.firms.values()].filter(f => f.alive && f.owner === x.p.id).sort((a, b) => a.id - b.id);
  if (mine.length) return mine[Math.floor(x.u(salt + 1) * mine.length)];
  if (!force) return null;
  const t = w.towns(x.sim), here = t.get(x.v.settlement) ?? {s: x.sim.settlements.get(x.v.settlement), pop: 30};
  return foundFirm(w, x.sim, new Map([[here.s.id, here]]), {founder: x.p, sector: 'mill', town: here.s.id, cap: 60, owner: x.p.id});
}
const firmOf = (x, d) => { const f = worldOf(x.life).firms.get(d.firm); return f && f.alive ? f : null; };
const gone = {text: 'The firm was no longer yours to decide for, so nothing came of it.', tag: ''};

export const BUILD = {
  firmstrike(x, force) {
    const f = target(x, force, 140, 0.016); if (!f || (f.staff < 4 && !force)) return null;
    return {title: `Trouble at ${f.name}`, text: `The workers at ${f.name} say wages have not kept up with prices, and they will stop work unless something is done.`,
      options: [opt('meet', 'Give them the raise', `Costs the firm about ${money(f.cap * 0.05)}. Content staff, and no strike for years.`), opt('talk', 'Sit down and negotiate', 'A smaller raise, if you can talk them round.'), opt('refuse', 'Refuse', 'They may back down, or they may walk out.')], data: {firm: f.id}};
  },
  firmrival(x, force) {
    const f = target(x, force, 142, 0.014); if (!f) return null;
    const rival = ['a younger firm', 'a firm from the next town', 'an old rival with new money'][Math.floor(x.u(143) * 3)];
    return {title: `A rival across the street`, text: `${rival[0].toUpperCase()}${rival.slice(1)} has opened its doors a few steps from ${f.name} and is already taking customers.`,
      options: [opt('undercut', 'Cut your prices', 'Win the customers back, at a price. Risky if the firm is thin.'), opt('quality', 'Raise your standards', `Costs about ${money(f.cap * 0.04)}. A better name and loyal customers.`), opt('buyout', 'Buy them out', `Costs about ${money(f.cap * 0.25)}. Ends the competition.`, f.cap >= 60, 'The firm is too small to buy anyone.'), opt('ignore', 'Ignore them', 'Maybe they will fail on their own.')], data: {firm: f.id}};
  },
  firmorder(x, force) {
    const f = target(x, force, 144, 0.016); if (!f) return null;
    const what = ['a shipment for the next town', 'an order from the garrison', 'a rush job for a rich customer'][Math.floor(x.u(145) * 3)];
    return {title: `A large order for ${f.name}`, text: `${what[0].toUpperCase()}${what.slice(1)} has come in, bigger than ${f.name} usually takes. It pays well if you can deliver.`,
      options: [opt('take', 'Take it and hire to fit', `Costs about ${money(f.cap * 0.04)}. The safe way to do it.`), opt('rush', 'Take it with the staff you have', 'Free, but the work may suffer.'), opt('decline', 'Decline', 'Stay as you are.')], data: {firm: f.id}};
  },
  firminspect(x, force) {
    const f = target(x, force, 146, 0.012); if (!f) return null;
    const fine = Math.round(Math.max(3, f.cap * 0.06));
    return {title: `An inspector at ${f.name}`, text: `A town inspector has come to look at the weights, the stores and the books. He hints that something might be overlooked.`,
      options: [opt('comply', 'Cooperate fully', 'Costs a little time and some fees.'), opt('bribe', `Slip him ${money(Math.min(5, x.v.wealth))}`, `He may take it. He may not. If you are caught the fine is about ${money(fine)}.`, x.v.wealth >= 5, 'You have too little to offer.'), opt('contest', 'Dispute his findings', 'He may back down, or make an example of you.')], data: {firm: f.id, fine}};
  },
  firmoffer(x, force) {
    const f = target(x, force, 148, 0.008); if (!f) return null;
    const price = Math.round(Math.min(worth(f), f.cap * 1.6) * 0.95 * 10) / 10;
    return {title: `An offer for ${f.name}`, text: `A richer firm has offered to buy ${f.name} outright for ${money(price)}. They would keep the staff and the name.`,
      options: [opt('sell', `Sell for ${money(price)}`, 'Take the money, and you no longer own it.'), opt('counter', 'Ask for more', 'They may meet you, or walk away.'), opt('refuse', 'Refuse', 'The firm stays yours.')], data: {firm: f.id, price}};
  },
  firmsupply(x, force) {
    const f = target(x, force, 150, 0.014); if (!f) return null;
    return {title: `${f.name}'s supplier fails`, text: `The merchant who supplies ${f.name} has gone bankrupt, and the next best source wants a much higher price.`,
      options: [opt('pay', 'Pay the higher price', `Costs about ${money(f.cap * 0.04)}, and keeps things running.`), opt('find', 'Look for a new supplier', 'May be cheaper in the end, if you find a good one.'), opt('cut', 'Make less for a while', 'Cheaper now, and a smaller year.')], data: {firm: f.id}};
  }
};

export const RESOLVE = {
  firmstrike(x, id, d) {
    const f = firmOf(x, d); if (!f) return gone; const y = x.sim.year;
    if (id === 'meet') { f.cap -= f.cap * 0.05; f.rep = clamp(f.rep + 3, 0, 100); f.content = y + 3; log(f, y, 'Raised wages after a threatened strike.'); return {text: `You gave the workers at ${f.name} their raise. There was no strike, and they are working harder.`, tag: ''}; }
    if (id === 'talk') {
      const win = x.u(151) < clamp(0.55 + x.st.connections / 300, 0.25, 0.85);
      if (win) { f.cap -= f.cap * 0.025; f.content = y + 2; log(f, y, 'Settled a pay dispute by talks.'); return {text: `You sat down with the workers at ${f.name} and agreed a smaller raise. They went back to work.`, tag: ''}; }
      f.cap -= f.cap * 0.045; f.rep = clamp(f.rep - 2, 0, 100); log(f, y, 'A pay dispute dragged on.'); return {text: `The talks at ${f.name} went nowhere, and work slowed for weeks before you gave in.`, tag: ''};
    }
    if (x.u(152) < 0.45) { log(f, y, 'Workers backed down in a pay dispute.'); return {text: `You refused, and the workers at ${f.name} backed down. For now.`, tag: ''}; }
    f.cap -= f.cap * 0.07; f.rep = clamp(f.rep - 4, 0, 100); log(f, y, 'A strike halted work for weeks.'); return {text: `You refused, and the workers at ${f.name} walked out for weeks. It cost the firm dearly.`, tag: ''};
  },
  firmrival(x, id, d) {
    const f = firmOf(x, d); if (!f) return gone; const y = x.sim.year;
    if (id === 'undercut') { const win = x.u(153) < clamp(0.5 + (f.cap - 40) / 600, 0.3, 0.75); f.cap -= f.cap * (win ? 0.02 : 0.05); if (win) addEdge(f, y, 0.025, 2); return {text: win ? `You cut your prices, and your old customers came back. The rival soon closed.` : `You cut your prices, and so did they. Neither of you made money that year.`, tag: ''}; }
    if (id === 'quality') { f.cap -= f.cap * 0.04; f.rep = clamp(f.rep + 5, 0, 100); addEdge(f, y, 0.02, 2); log(f, y, 'Raised its standards against a rival.'); return {text: `You raised your standards at ${f.name}, and customers who cared about quality stayed.`, tag: ''}; }
    if (id === 'buyout') { const cost = f.cap * 0.25; f.cap -= cost; f.rep = clamp(f.rep + 2, 0, 100); addEdge(f, y, 0.02, 3); f.crew = (f.crew ?? 0) + 2; log(f, y, 'Bought out a new rival.'); return {text: `You bought the new firm for ${money(cost)} and took on some of its staff. The competition is over.`, tag: ''}; }
    if (x.u(154) < 0.5) { addEdge(f, y, -0.02, 2); return {text: `You ignored them, and the rival took a share of your trade.`, tag: ''}; }
    return {text: `You ignored the rival, and they failed within a season.`, tag: ''};
  },
  firmorder(x, id, d) {
    const f = firmOf(x, d); if (!f) return gone; const y = x.sim.year;
    if (id === 'decline') return {text: `You turned the order down. It went to someone else.`, tag: ''};
    if (id === 'take') { f.cap -= f.cap * 0.04; const win = x.u(155) < 0.8; if (win) { f.cap += f.cap * 0.14; f.rep = clamp(f.rep + 3, 0, 100); f.crew = (f.crew ?? 0) + 1; log(f, y, 'Delivered a large order.'); return {text: `You hired extra hands and delivered the order in full. It paid handsomely.`, tag: ''}; } f.rep = clamp(f.rep - 2, 0, 100); return {text: `You hired extra hands, but the order fell through at the last moment. The wages were paid anyway.`, tag: ''}; }
    if (x.u(156) < 0.55) { f.cap += f.cap * 0.12; f.rep = clamp(f.rep + 2, 0, 100); log(f, y, 'Delivered a large order.'); return {text: `Your staff worked day and night and delivered it. It paid well, and nobody complained.`, tag: ''}; }
    f.rep = clamp(f.rep - 5, 0, 100); f.cap -= f.cap * 0.03; log(f, y, 'A rushed order went wrong.'); return {text: `You took the order with the staff you had, and the work was poor. The customer sent half of it back.`, tag: ''};
  },
  firminspect(x, id, d) {
    const f = firmOf(x, d); if (!f) return gone; const y = x.sim.year, {life, sim, p, v} = x;
    if (id === 'comply') { f.cap -= f.cap * 0.02; f.rep = clamp(f.rep + 1, 0, 100); return {text: `You opened every book to the inspector. It took a week and a few fees, and the firm came out clean.`, tag: ''}; }
    if (id === 'bribe') {
      if (x.u(157) < 0.6) { life.apply(sim, p, {dw: -spend(v, 5)}); return {text: `The inspector took your gift and found nothing wrong. It cost you ${money(5)}, and you hope it stays quiet.`, tag: ''}; }
      life.apply(sim, p, {dw: -spend(v, 5), df: -2}); f.cap -= d.fine; f.rep = clamp(f.rep - 6, 0, 100); log(f, y, 'Fined for trying to bribe an inspector.'); return {text: `The inspector refused, reported the attempt, and the firm was fined ${money(d.fine)}. The town has heard.`, tag: ''};
    }
    if (x.u(158) < clamp(0.45 + x.st.connections / 300, 0.2, 0.8)) { f.rep = clamp(f.rep + 3, 0, 100); return {text: `You disputed his figures, and he could not back them. You came out of it looking honest.`, tag: ''}; }
    f.cap -= d.fine; f.rep = clamp(f.rep - 3, 0, 100); log(f, y, 'Fined after disputing an inspection.'); return {text: `You disputed his findings, and he made an example of you: a fine of ${money(d.fine)}.`, tag: ''};
  },
  firmoffer(x, id, d) {
    const f = firmOf(x, d); if (!f) return gone; const y = x.sim.year, {life, sim, p} = x;
    if (id === 'sell') { f.owner = null; log(f, y, `Sold by its owner for ${money(d.price)}.`); life.apply(sim, p, {dw: d.price}); return {text: `You sold ${f.name} for ${money(d.price)}. It carries on under a new owner.`, tag: `Sold ${f.name}.`}; }
    if (id === 'counter') {
      if (x.u(159) < 0.55) { const more = d.price * 1.2; f.owner = null; log(f, y, `Sold by its owner for ${money(more)}.`); life.apply(sim, p, {dw: more}); return {text: `You held out, and they came up to ${money(more)}. You sold ${f.name}.`, tag: `Sold ${f.name}.`}; }
      return {text: `You asked for more, and the buyers walked away. ${f.name} is still yours.`, tag: ''};
    }
    f.rep = clamp(f.rep + 1, 0, 100); return {text: `You turned the offer down. ${f.name} stays yours.`, tag: ''};
  },
  firmsupply(x, id, d) {
    const f = firmOf(x, d); if (!f) return gone; const y = x.sim.year;
    if (id === 'pay') { f.cap -= f.cap * 0.04; return {text: `You paid the higher price. It was expensive, and the work did not stop.`, tag: ''}; }
    if (id === 'find') { const ok = x.u(160) < clamp(0.6 + x.st.connections / 300, 0.3, 0.85); if (ok) { addEdge(f, y, 0.01, 2); log(f, y, 'Found a better supplier.'); return {text: `You found a new supplier at a better price than before.`, tag: ''}; } f.cap -= f.cap * 0.06; return {text: `The search took months, and you paid dearly for stock in the meantime.`, tag: ''}; }
    f.cap -= f.cap * 0.02; addEdge(f, y, -0.02, 1); f.rep = clamp(f.rep - 1, 0, 100); return {text: `You made less for a while. ${f.name} had a small year.`, tag: ''};
  }
};
