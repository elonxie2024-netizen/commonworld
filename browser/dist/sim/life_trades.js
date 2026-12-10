// Lines of work for the person you play, beyond the simulation's eleven jobs. The simulation never sees them: each one sits on top of
// a real job ("base": a businessman is a merchant as far as the world is concerned), so no saved world, parity run or other person is
// touched. A trade has its own pay, its own focuses and something you must have to take it up.
import {mods} from './life_traits.js';
import {money} from './units.js';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const gain = (cur, amt) => amt * (1 - cur / 130);
const stake = (x, share, cap = 400) => Math.min(x.v.wealth, Math.min(cap, 2 + share * x.v.wealth));
const income = (x, k = 1) => (x.pay / 4 * (0.6 + x.st.skill / 80) * (x.ill ? 0.4 : 1) + Math.min(20, 0.01 * x.v.wealth)) * k;
const luck = x => mods(x.life.player).luck;
const firmsOf = x => [...(x.life.world?.firms?.values() ?? [])].filter(f => f.alive && f.owner === x.p.id);

/** id -> {label, base, pay, needs, blurb, focuses(add, T, x)}. `needs` is {wealth, skill, knowledge} minimums. */
export const TRADES = {
  businessman: {label: 'Businessman', base: 'merchant', pay: 22, needs: {wealth: 40, skill: 25}, blurb: 'Run firms, broker deals and invest in business.',
    focuses(add, T, x) {
      const own = firmsOf(x);
      add(T, 'manage', 'Manage your firms', own.length ? `You run ${own.length === 1 ? 'a firm' : `${own.length} firms`}: pay plus a little extra for each one.` : 'You own no firm yet; open one on the Business page first.', x => { const dw = income(x, 1) + 2 * firmsOf(x).length; return {dw, d: {skill: gain(x.st.skill, 1.5), connections: 0.6}, text: `You looked after your firms and drew ${money(dw)}.`}; }, own.length > 0, 'You own no firm. Open one on the Business page.');
      add(T, 'broker', 'Broker deals between firms', `Commissions for bringing buyers and sellers together.${x.ill ? ' Illness halves what you earn.' : ''}`, x => { const dw = income(x, 1.4); return {dw, df: 0.3, d: {connections: gain(x.st.connections, 1.8), skill: 0.6}, text: `You brokered deals between firms and earned ${money(dw)} in commissions.`}; });
      add(T, 'contract', 'Bid for a large contract', 'Stake some savings. A good chance to profit; a lost bid costs you.', x => {
        const s = stake(x, 0.1), win = x.u(60) < clamp(0.5 + x.st.connections / 350 + x.st.skill / 500 + luck(x), 0.2, 0.85), dw = win ? s * (0.6 + x.u(61)) : -s * (0.3 + 0.5 * x.u(61));
        return {dw, df: win ? 0.8 : 0, d: {connections: win ? 1.5 : 0.3}, venture: win && dw >= 15 ? Math.round(dw) : 0, text: win ? `Your bid for a large contract won, and you cleared ${money(dw)}.` : `Your bid for a large contract lost. You are out ${money(-dw)}.`};
      }, x.v.wealth >= 5, 'You have nothing to stake.');
    }},
  banker: {label: 'Banker', base: 'merchant', pay: 24, needs: {wealth: 120, skill: 30}, blurb: 'Lend money, back ventures and look after rich clients.',
    focuses(add, T, x) {
      add(T, 'loans', 'Make loans', 'A steady return on your savings, at the price of some goodwill.', x => { const dw = Math.min(90, x.v.wealth * 0.016 * (0.6 + x.u(62)) + income(x, 0.4)); return {dw, d: {honor: -0.4, skill: 0.5}, text: `Your loans earned ${money(dw)} in interest.`}; }, x.v.wealth >= 20, 'You need savings to lend.');
      add(T, 'underwrite', 'Back a risky venture', 'Put money behind someone else’s plan. It may pay well, or fail.', x => {
        const s = stake(x, 0.12), win = x.u(63) < clamp(0.55 + x.st.skill / 600 + luck(x), 0.25, 0.85), dw = win ? s * (0.4 + 0.8 * x.u(64)) : -s * (0.5 + 0.5 * x.u(64));
        return {dw, df: win ? 0.6 : 0, d: {skill: 0.6}, venture: win && dw >= 15 ? Math.round(dw) : 0, text: win ? `The venture you backed succeeded and returned ${money(dw)}.` : `The venture you backed failed. You lost ${money(-dw)}.`};
      }, x.v.wealth >= 20, 'You need savings to back anyone.');
      add(T, 'clients', 'Look after wealthy clients', 'Fees, friends in high places and a name for discretion.', x => { const dw = income(x, 1.1); return {dw, df: 0.4, d: {connections: gain(x.st.connections, 2)}, text: `You looked after your clients’ money and earned ${money(dw)} in fees.`}; });
    }},
  shopkeeper: {label: 'Shopkeeper', base: 'merchant', pay: 14, needs: {wealth: 8}, blurb: 'Keep a shop: steady custom and a circle of regulars.',
    focuses(add, T, x) {
      add(T, 'shop', 'Keep your shop open', 'Reliable takings from day to day.', x => { const dw = income(x, 1.3); return {dw, d: {connections: 0.8, skill: gain(x.st.skill, 0.8)}, text: `Your shop did steady business and took ${money(dw)}.`}; });
      add(T, 'stock', 'Stock up for a busy season', 'Spend on goods first. A good season pays back more.', x => {
        const s = stake(x, 0.1, 80), win = x.u(65) < clamp(0.6 + (x.c ? x.c.prosperity / 500 : 0) + luck(x), 0.3, 0.9), dw = win ? s * (0.4 + 0.7 * x.u(66)) : -s * 0.5 * x.u(66);
        return {dw, d: {skill: 0.4}, text: win ? `Your extra stock sold well and made ${money(dw)}.` : `Your extra stock sat on the shelves and cost you ${money(-dw)}.`};
      }, x.v.wealth >= 4, 'You have nothing to spend on stock.');
      add(T, 'regulars', 'Look after regular customers', 'Less money now, a bigger circle of friends.', x => ({dw: income(x, 0.7), df: 0.3, d: {connections: gain(x.st.connections, 2.5)}, text: 'You spent the season getting to know your regular customers.'}));
    }},
  investor: {label: 'Investor', base: 'merchant', pay: 16, needs: {wealth: 150}, blurb: 'Live off investments and keep an eye on the market.',
    focuses(add, T, x) {
      add(T, 'portfolio', 'Manage your investments', 'A return on your wealth, with some risk.', x => { const bad = x.u(67) < 0.18, dw = bad ? -x.v.wealth * 0.025 : x.v.wealth * (0.012 + 0.035 * x.u(68)); return {dw: Math.max(dw, -x.v.wealth), d: {knowledge: 0.4}, text: bad ? `Your investments soured and cost you ${money(-dw)}.` : `Your investments returned ${money(dw)}.`}; });
      add(T, 'market', 'Study the market', 'Less income, more knowledge and a chance of a good tip.', x => { const tip = x.u(69) < 0.12 + x.st.knowledge / 500, dw = tip ? 15 + 40 * x.u(70) : 0; return {dw, d: {knowledge: gain(x.st.knowledge, 2), connections: 0.5}, text: tip ? `Your reading of the market turned up a good tip, worth ${money(dw)}.` : 'You spent the season studying prices and found nothing worth acting on.'}; });
      add(T, 'speculate', 'Speculate', 'Stake a slice of your wealth on a swing in prices.', x => {
        const s = stake(x, 0.08), win = x.u(71) < clamp(0.48 + x.st.knowledge / 600 + luck(x), 0.2, 0.8), dw = win ? s * (0.5 + 1.2 * x.u(72)) : -s * (0.5 + 0.5 * x.u(72));
        return {dw, text: win ? `Your bet on prices paid off: you made ${money(dw)}.` : `Your bet on prices went wrong: you lost ${money(-dw)}.`};
      }, x.v.wealth >= 10, 'You have nothing to stake.');
    }},
  captain: {label: 'Ship captain', base: 'merchant', pay: 20, needs: {wealth: 60, skill: 30}, blurb: 'Command a ship, carry cargo and chart new waters.',
    focuses(add, T, x) {
      add(T, 'voyage', 'Sail a trade voyage', 'Carry cargo to far ports. A long run can pay very well, or end in a wreck.', x => {
        const s = stake(x, 0.14), win = x.u(73) < clamp(0.58 + x.st.skill / 500 + luck(x), 0.25, 0.88), dw = win ? s * (0.5 + 1.1 * x.u(74)) : -s * (0.4 + 0.6 * x.u(74));
        return {dw, df: win ? 0.8 : 0, d: {skill: 0.8, connections: win ? 1.2 : 0}, venture: win && dw >= 15 ? Math.round(dw) : 0, text: win ? `Your voyage came home safely and cleared ${money(dw)}.` : `Your ship was damaged at sea. The voyage cost you ${money(-dw)}.`};
      }, x.v.wealth >= 5, 'You have nothing to stake on a cargo.');
      add(T, 'coast', 'Run the coastal route', `Safe, regular freight between nearby ports.${x.ill ? ' Illness halves what you earn.' : ''}`, x => { const dw = income(x, 1.3); return {dw, d: {skill: gain(x.st.skill, 1), connections: 0.6}, text: `You ran freight along the coast and earned ${money(dw)}.`}; });
      add(T, 'chart', 'Chart new waters', 'No pay. You learn, and your name travels with the maps.', x => ({d: {knowledge: gain(x.st.knowledge, 2.5), skill: gain(x.st.skill, 1.2)}, df: 1.2, text: 'You spent the season sailing unfamiliar waters and charting them.'}));
    }},
  engineer: {label: 'Engineer', base: 'artisan', pay: 17, needs: {skill: 30, knowledge: 25}, blurb: 'Design and build roads, mills and bridges.',
    focuses(add, T, x) {
      add(T, 'build', 'Take a building contract', `Paid work building for towns and firms.${x.ill ? ' Illness halves what you earn.' : ''}`, x => { const dw = income(x, 1.5); return {dw, df: 0.4, d: {skill: gain(x.st.skill, 1.6), connections: 0.6}, text: `You finished a building contract and were paid ${money(dw)}.`}; });
      add(T, 'design', 'Design something new', 'Little pay. You learn fast, and a design can make your name.', x => { const found = x.u(75) < 0.02 + x.st.knowledge / 1400; return {dw: income(x, 0.3), df: found ? 4 : 0.3, d: {knowledge: gain(x.st.knowledge, 2.4) + (found ? 3 : 0), skill: gain(x.st.skill, 1.5)}, insight: found, text: found ? 'Your new design worked better than anyone expected. People are copying it.' : 'You spent the season on drawings and models.'}; });
      add(T, 'inspect', 'Inspect and repair works', 'A modest fee and a name for dependable work.', x => { const dw = income(x, 1); return {dw, d: {honor: 0.6, skill: 0.6}, text: `You inspected bridges and mills and were paid ${money(dw)}.`}; });
    }},
  journalist: {label: 'Journalist', base: 'scholar', pay: 12, needs: {knowledge: 25}, blurb: 'Write for the newspapers and chase stories.',
    focuses(add, T, x) {
      add(T, 'report', 'Report the news', `Steady work for a paper, and a growing name.${x.ill ? ' Illness halves what you earn.' : ''}`, x => { const dw = income(x, 1.1); return {dw, df: 0.9, d: {connections: gain(x.st.connections, 1.6), knowledge: 0.4}, text: `You reported the news for a paper and earned ${money(dw)}.`}; });
      add(T, 'investigate', 'Investigate a scandal', 'Risky. A big story brings fame and money; a wrong one brings trouble.', x => {
        const win = x.u(76) < clamp(0.35 + x.st.connections / 300 + x.st.skill / 600 + luck(x), 0.15, 0.8);
        return win ? {dw: 10 + 15 * x.u(77), df: 5, d: {connections: 1, honor: 1}, text: 'Your investigation broke a major story. Everyone is talking about it.'} : {dw: -Math.min(x.v.wealth, 3 + 3 * x.u(77)), df: -1, d: {honor: -0.5}, text: 'Your story fell apart and the paper had to print a correction.'};
      });
      add(T, 'column', 'Write a column', 'A little money, a lot of readers.', x => { const dw = income(x, 0.7); return {dw, df: 1.4, d: {knowledge: gain(x.st.knowledge, 0.8)}, text: `Your column was widely read and paid ${money(dw)}.`}; });
    }},
  lawyer: {label: 'Lawyer', base: 'scholar', pay: 18, needs: {knowledge: 40}, blurb: 'Argue cases and advise clients.',
    focuses(add, T, x) {
      add(T, 'cases', 'Argue cases in court', `Fees for cases won.${x.ill ? ' Illness halves what you earn.' : ''}`, x => { const dw = income(x, 1.4); return {dw, df: 0.7, d: {skill: gain(x.st.skill, 1.5), connections: 0.6}, text: `You argued cases in court and earned ${money(dw)}.`}; });
      add(T, 'advise', 'Advise clients', 'Contracts, wills and disputes: quiet work and many friends.', x => { const dw = income(x, 1.1); return {dw, d: {connections: gain(x.st.connections, 2), knowledge: 0.5}, text: `You advised clients on contracts and disputes and earned ${money(dw)}.`}; });
      add(T, 'famous', 'Take a famous case', 'Risky. Winning makes your name; losing costs you some of it.', x => {
        const win = x.u(78) < clamp(0.45 + x.st.knowledge / 400 + x.st.skill / 600 + luck(x), 0.2, 0.85);
        return win ? {dw: income(x, 1.2) + 8, df: 4, d: {skill: 1.5, connections: 1}, text: 'You won a famous case, and clients are now queueing at your door.'} : {dw: income(x, 0.4), df: -1.2, d: {skill: 0.5}, text: 'You lost a famous case. It will be remembered for a while.'};
      });
    }},
  landowner: {label: 'Landowner', base: 'farmer', pay: 14, needs: {wealth: 80}, blurb: 'Own farmland and live from the rents.',
    focuses(add, T, x) {
      add(T, 'rents', 'Collect rents', 'A steady income from tenants, though they do not love you for it.', x => { const dw = Math.min(40, 3 + x.v.wealth * 0.01 + income(x, 0.3)); return {dw, d: {honor: -0.3}, text: `Your tenants paid ${money(dw)} in rent.`}; });
      add(T, 'improve', 'Improve your land', 'Spend on drainage and fencing. It usually pays back.', x => { const cost = Math.min(x.v.wealth, 5), dw = -cost + (x.u(79) < 0.75 ? 4 + 14 * x.u(80) : 0); return {dw, d: {skill: gain(x.st.skill, 1), knowledge: 0.3}, text: dw >= 0 ? `Your improvements raised the yields and returned ${money(dw)}.` : `Your improvements did not pay off this year. They cost you ${money(-dw)}.`}; }, x.v.wealth >= 5, 'You cannot afford improvements.');
      add(T, 'harvest', 'Oversee the harvest', `Work alongside your tenants.${x.ill ? ' Illness halves what you earn.' : ''}`, x => { const dw = income(x, 1.3); return {dw, d: {skill: gain(x.st.skill, 1.2), connections: 0.5}, text: `You oversaw the harvest and took ${money(dw)}.`}; });
    }}
};

/** The trade the player has taken up, if it still fits their real job. */
export const tradeOf = (pl, job) => { const t = TRADES[pl?.trade]; return t && t.base === job ? t : null; };
/** What the person is called: their trade, or their plain job. */
export const titleOf = (pl, job) => tradeOf(pl, job)?.label ?? job;

/** What is missing to take a trade up, or '' when nothing is. */
export function missing(t, {wealth = 0, skill = 0, knowledge = 0}) {
  const n = t.needs, out = [];
  if (n.wealth && wealth < n.wealth) out.push(money(n.wealth));
  if (n.skill && skill < n.skill) out.push(`${n.skill} skill`);
  if (n.knowledge && knowledge < n.knowledge) out.push(`${n.knowledge} knowledge`);
  return out.length ? `needs ${out.join(' and ')}` : '';
}

/** A trade a new player starts in, when they qualify: about half of those who could be something more specific are. */
export function startingTrade(id, job, have) {
  const h = (id * 2654435761) >>> 0, opts = Object.entries(TRADES).filter(([, t]) => t.base === job && !missing(t, have));
  return opts.length && h % 100 < 55 ? opts[(h >>> 7) % opts.length][0] : null;
}

/** What a person of this job is called in the world: their line of work when it shows (a firm's owner is a businessman, the rich merchant an investor...). Worked out from who they are, so nobody's saved data changes. */
export function titleFor(p, ownsFirm = false) {
  const job = p.job ?? 'resident', w = p.wealth ?? 0, h = ((p.id * 2654435761) >>> 0), age = p.age ?? 0;
  if (age < 18) return job;
  if (job === 'merchant') {
    if (ownsFirm) return 'businessman';
    if (w >= 220) return h % 2 ? 'banker' : 'investor';
    if (w >= 120 && h % 3 === 0) return 'investor';
    if (w >= 60 && h % 5 === 0) return 'ship captain';
    return h % 3 === 0 ? 'shopkeeper' : 'merchant';
  }
  if (job === 'artisan' && age >= 25 && h % 3 === 0) return 'engineer';
  if (job === 'scholar') return h % 3 === 0 ? 'lawyer' : h % 3 === 1 ? 'journalist' : 'scholar';
  if (job === 'teacher' && h % 6 === 0) return 'journalist';
  if (job === 'farmer' && w >= 80) return 'landowner';
  return job;
}

/** The lines of work the player could take up (or has), for the Character page. */
export function careers(pl, v, st) {
  const have = {wealth: v.wealth, skill: st.skill, knowledge: st.knowledge}, cur = tradeOf(pl, v.job);
  const rows = Object.entries(TRADES).filter(([, t]) => t.base === v.job).map(([id, t]) => { const why = cur?.label === t.label ? '' : missing(t, have); return {id, label: t.label, blurb: t.blurb, current: cur === t, enabled: cur !== t && !why, why}; });
  const reach = Object.entries(TRADES).filter(([, t]) => t.base !== v.job).map(([, t]) => t.base);
  return {job: v.job, title: titleOf(pl, v.job), rows, canGoBack: !!cur, elsewhere: [...new Set(reach)].sort()};
}
