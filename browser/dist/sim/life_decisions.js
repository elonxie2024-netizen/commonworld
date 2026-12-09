// Everyday decisions, grouped by what kind of choice they are. The big pop-ups (war, plague, famine, settlers, offices, rivals) are
// in life_events.js and a first set of ordinary ones is in life_moments.js; this adds the choices a real life brings round:
// a nagging illness, a better house, a job offer, a dispute at work, a course, a loan, the tax collector, an ageing parent, a
// child's schooling, jury service and a public repair. CATEGORY says which kind each one is, for every pop-up in the game.
// Outcomes use the same hash dice as the rest of the life layer. Everything here changes only the person's own story.
import {mods} from './life_traits.js';
import {money} from './units.js';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const opt = (id, label, hint, enabled = true, why = '') => ({id, label, hint, enabled, why: enabled ? '' : why, needsFlow: false});
const spend = (v, n) => Math.min(v.wealth, n);
const roll = (x, force, salt, chance) => force || x.u(salt) < chance;

export const CATEGORIES = {
  personal: {label: 'Personal', color: '#ec4899'},
  career: {label: 'Career', color: '#b45309'},
  money: {label: 'Money', color: '#16a34a'},
  family: {label: 'Family', color: '#0d9488'},
  community: {label: 'Community', color: '#f59e0b'},
  world: {label: 'World events', color: '#dc2626'}
};
/** Which category each pop-up belongs to. */
export const CATEGORY = {
  war: 'world', plague: 'world', famine: 'world', settlers: 'community', office: 'career', rival: 'career',
  windfall: 'money', thieves: 'money', festival: 'community', apprentice: 'career', friend: 'personal', scandal: 'personal', commission: 'career', courtship: 'personal', bribe: 'career',
  illness: 'personal', housing: 'personal', joboffer: 'career', dispute: 'career', course: 'career', loan: 'money', tax: 'money', parent: 'family', schooling: 'family', jury: 'community', publicworks: 'community'
};
export const COOLDOWN = {illness: 5, housing: 8, joboffer: 5, dispute: 5, course: 6, loan: 4, tax: 4, parent: 6, schooling: 6, jury: 8, publicworks: 6};
export const STYLE = {illness: ['pulse', '#ec4899'], housing: ['home', '#ec4899'], joboffer: ['hammer', '#b45309'], dispute: ['list', '#b45309'], course: ['bulb', '#b45309'], loan: ['coins', '#16a34a'], tax: ['coins', '#16a34a'], parent: ['users', '#0d9488'], schooling: ['user', '#0d9488'], jury: ['list', '#f59e0b'], publicworks: ['hammer', '#f59e0b']};
export const EFFECT = {
  'illness/healer': {}, 'illness/rest': {honor: 0}, 'illness/ignore': {honor: 0.5},
  'housing/move': {connections: -1}, 'housing/rent': {}, 'housing/stay': {honor: 0.5},
  'joboffer/accept': {connections: -1.5, skill: 0.5}, 'joboffer/negotiate': {connections: 0.5}, 'joboffer/decline': {honor: 1.5},
  'dispute/confront': {honor: 0.5}, 'dispute/report': {connections: 0.5}, 'dispute/letgo': {honor: 0},
  'course/pay': {skill: 2.2, knowledge: 1}, 'course/self': {knowledge: 1.2}, 'course/decline': {},
  'loan/lend': {connections: 0.5}, 'loan/interest': {honor: -2}, 'loan/refuse': {},
  'tax/pay': {honor: 1}, 'tax/argue': {}, 'tax/hide': {honor: -2},
  'parent/care': {honor: 3}, 'parent/send': {honor: 1}, 'parent/leave': {honor: -2},
  'schooling/school': {honor: 1}, 'schooling/work': {honor: -0.5}, 'schooling/home': {},
  'jury/serve': {honor: 2, connections: 1}, 'jury/excuse': {}, 'jury/skip': {honor: -1},
  'publicworks/give': {honor: 2}, 'publicworks/organise': {connections: 2, honor: 1}, 'publicworks/refuse': {honor: -1}
};

const near = x => [...x.sim.settlements.values()].filter(s => s.country === x.v.country && s.abandoned == null && s.gx != null && s.id !== x.v.settlement && x.here?.gx != null)
  .sort((a, b) => Math.hypot(a.gx - x.here.gx, a.gy - x.here.gy) - Math.hypot(b.gx - x.here.gx, b.gy - x.here.gy));
const arch = x => x.sim.archive.get(x.p.id) ?? x.p;
const livingParent = x => (arch(x).parents ?? []).map(id => x.sim.people.get(id)).find(q => q && q.age >= 55);
const youngChild = x => [...x.sim.people.values()].find(q => q.parents?.includes(x.p.id) && q.age >= 6 && q.age < 18);
const name = (x, q) => (q.id === -1 ? (q.age != null ? 'Your child' : 'Your parent') : x.sim.full_name(q));
const fallbackTown = x => ({id: x.v.settlement, name: 'the next town'}); // only for tests, which force every pop-up

export const BUILD = {
  illness(x, force) {
    if (x.p.age < 18 || !roll(x, force, 100, 0.016 + (x.p.age > 50 ? 0.016 : 0))) return null;
    return {title: 'A cough that will not clear', text: 'It has hung on for weeks and you are tired all the time. A healer in town could look at you, or you could wait for it to pass.',
      options: [opt('healer', 'See a healer (3 coins)', 'A small fee, and some peace of mind.', x.v.wealth >= 3, 'You cannot afford the fee.'), opt('rest', 'Rest for a few weeks', 'You earn nothing extra, but you give it time.'), opt('ignore', 'Carry on regardless', 'Keep earning. It may get worse.')], data: {}};
  },
  housing(x, force) {
    const to = near(x)[0] ?? (force ? fallbackTown(x) : null);
    if (x.p.age < 20 || !to || !roll(x, force, 101, 0.012)) return null;
    return {title: 'A house in ' + to.name, text: `A relative offers you a house in ${to.name}, a few days away. The rent is lower and the neighbours are friendly, but you would leave everyone you know here.`,
      options: [opt('move', `Move to ${to.name}`, 'Cheaper living, but you start again among strangers.'), opt('rent', 'Stay and ask your relative to lower the rent here', 'It costs nothing to ask.'), opt('stay', 'Stay where you are', 'Keep your friends and your routine.')], data: {town: to.id}};
  },
  joboffer(x, force) {
    const to = near(x)[0] ?? (force ? fallbackTown(x) : null);
    if (x.p.age < 18 || x.p.age > 62 || !to || !roll(x, force, 102, 0.016)) return null;
    const bonus = Math.round(6 + 8 * x.u(103) + x.v.fame / 8);
    return {title: 'A job offer from ' + to.name, text: `A firm in ${to.name} has heard of your work and offers you ${money(bonus)} to join them, with better pay after that.`,
      options: [opt('accept', `Take the job in ${to.name}`, `${money(bonus)} to start, but you leave your contacts behind.`), opt('negotiate', 'Ask your current employer to match it', 'It may win you a raise, or cost you goodwill.'), opt('decline', 'Turn it down', 'Loyalty is remembered.')], data: {town: to.id, bonus}};
  },
  dispute(x, force) {
    if (x.p.age < 18 || x.p.age > 65 || !roll(x, force, 104, 0.016)) return null;
    return {title: 'Credit for your work', text: 'A colleague has been telling people that a piece of your work was theirs. It is starting to be believed.',
      options: [opt('confront', 'Confront them in public', 'You may clear your name, or make an enemy.'), opt('report', 'Take it to the person in charge', 'Slower, and it depends on who you know.'), opt('letgo', 'Let it go', 'Quiet, but you lose some of the credit.')], data: {}};
  },
  course(x, force) {
    if (x.p.age < 18 || x.p.age > 55 || !roll(x, force, 105, 0.016)) return null;
    return {title: 'A chance to learn', text: 'A well-known master of your trade is teaching a short course in town. Places are limited and they charge a fee.',
      options: [opt('pay', 'Pay for the course (8 coins)', 'A good deal of skill for a season’s fee.', x.v.wealth >= 8, 'You cannot afford the fee.'), opt('self', 'Teach yourself from their notes', 'Cheaper, and slower.'), opt('decline', 'Decline', 'Save the money.')], data: {}};
  },
  loan(x, force) {
    if (x.p.age < 20 || x.v.wealth < 25 || !roll(x, force, 106, 0.014)) return null;
    const amt = Math.round(Math.min(60, 6 + x.v.wealth * 0.08));
    return {title: 'A request for a loan', text: `A neighbour whose roof has fallen in asks to borrow ${money(amt)}. They say they will pay it back by harvest.`,
      options: [opt('lend', `Lend ${money(amt)} with no interest`, 'Likely repaid, and you are thought well of.'), opt('interest', 'Lend it at hard interest', 'More back, if they can pay at all.'), opt('refuse', 'Refuse', 'Nobody can say you owed them.')], data: {amt}};
  },
  tax(x, force) {
    if (x.p.age < 20 || x.v.wealth < 20 || !roll(x, force, 107, 0.016)) return null;
    const due = Math.round(Math.min(40, Math.max(2, x.v.wealth * 0.04)));
    return {title: 'The tax collector calls', text: `The collector says you owe ${money(due)} for the year. You think the figure is high.`,
      options: [opt('pay', `Pay ${money(due)}`, 'Straightforward and safe.'), opt('argue', 'Argue the figure down', 'You may pay less, or be charged more for the trouble.'), opt('hide', 'Hide part of your income', 'You may save a lot. If you are caught, it is costly.')], data: {due}};
  },
  parent(x, force) {
    const par = livingParent(x) ?? (force ? {id: -1} : null);
    if ((x.p.age < 25 && !force) || !par || !roll(x, force, 108, 0.02)) return null;
    return {title: `${name(x, par)} needs help`, text: `${name(x, par)}, one of your parents, is growing frail and cannot manage alone any more.`,
      options: [opt('care', 'Take them in and care for them (5 coins)', 'It costs money and time, and your family is grateful.', x.v.wealth >= 5, 'You cannot afford it.'), opt('send', 'Send money each season (3 coins)', 'They manage, with some help.', x.v.wealth >= 3, 'You cannot afford it.'), opt('leave', 'Leave it to your brothers and sisters', 'Others may think badly of you.')], data: {who: par.id}};
  },
  schooling(x, force) {
    const kid = youngChild(x) ?? (force ? {id: -1, age: 8} : null);
    if (!kid || !roll(x, force, 109, 0.02)) return null;
    return {title: `${name(x, kid)}'s schooling`, text: `${name(x, kid)}, ${kid.age}, is old enough to do something besides play. You have to decide what.`,
      options: [opt('school', 'Pay for school (5 coins)', 'They learn to read and count. It costs you now.', x.v.wealth >= 5, 'You cannot afford school.'), opt('work', 'Put them to work with you', 'A little money now; a narrower future.'), opt('home', 'Keep them at home a while longer', 'No cost, no change.')], data: {who: kid.id}};
  },
  jury(x, force) {
    if (x.p.age < 21 || x.p.age > 65 || !roll(x, force, 110, 0.012)) return null;
    return {title: 'Called for jury service', text: 'The magistrate has named you to a jury. The trial may last a week, and you would lose the work.',
      options: [opt('serve', 'Serve', 'You lose some earnings and gain standing.'), opt('excuse', 'Pay to be excused (4 coins)', 'Quick, and you are not noticed.', x.v.wealth >= 4, 'You cannot afford the fee.'), opt('skip', 'Ignore the summons', 'You may be fined and talked about.')], data: {}};
  },
  publicworks(x, force) {
    if (x.p.age < 20 || !roll(x, force, 111, 0.014)) return null;
    const what = ['bridge', 'well', 'market hall', 'school roof'][Math.floor(x.u(112) * 4)], cost = Math.round(Math.min(40, Math.max(3, x.v.wealth * 0.07)));
    return {title: `Repairs to the ${what}`, text: `The ${what} in ${x.here?.name ?? 'town'} needs work, and the elders are asking those who can afford it to contribute.`,
      options: [opt('give', `Give ${money(cost)}`, 'It will be known who paid.', x.v.wealth >= cost, 'You cannot afford that.'), opt('organise', 'Organise the neighbours instead', 'Costs you a little time and makes friends.'), opt('refuse', 'Refuse', 'Someone else will pay.')], data: {cost, what}};
  }
};

export const RESOLVE = {
  illness(x, id) {
    const {life, sim, p, v} = x;
    if (id === 'healer') { life.apply(sim, p, {dw: -spend(v, 3)}); return {text: 'The healer gave you a tonic and told you to eat more. By spring you felt well again.', tag: ''}; }
    if (id === 'rest') { x.st.skill = Math.max(0, x.st.skill - 0.3); return {text: 'You took it easy for a few weeks and the cough faded.', tag: ''}; }
    if (x.u(113) < 0.4) { life.apply(sim, p, {dw: -spend(v, 4)}); x.st.skill = Math.max(0, x.st.skill - 1); return {text: 'You carried on, and the cough turned into something worse. You lost a good deal of work.', tag: ''}; }
    life.apply(sim, p, {dw: 1}); return {text: 'You carried on working and the cough passed on its own.', tag: ''};
  },
  housing(x, id, d) {
    const {life, sim, p} = x;
    if (id === 'stay') return {text: 'You thanked them and stayed where you were.', tag: ''};
    if (id === 'rent') { const ok = x.u(121) < 0.5; life.apply(sim, p, {dw: ok ? 3 : 0}); return {text: ok ? 'Your relative agreed to a lower rent, so you stayed and saved a little.' : 'Your relative would not lower the rent, so you stayed as you were.', tag: ''}; }
    if (d.town !== x.v.settlement) life.apply(sim, p, {place: d.town});
    life.apply(sim, p, {dw: 3}); return {text: `You moved to ${sim.settlements.get(d.town)?.name ?? 'the new town'}. The house is cheaper, but you know nobody yet.`, tag: ''};
  },
  joboffer(x, id, d) {
    const {life, sim, p} = x, m = mods(life.player);
    if (id === 'decline') { life.apply(sim, p, {df: 0.3}); return {text: 'You turned the offer down. Your employer heard about it and was glad.', tag: ''}; }
    if (id === 'negotiate') {
      const win = x.u(114) < clamp(0.4 + x.st.connections / 300 + m.luck, 0.15, 0.85);
      if (win) { life.apply(sim, p, {dw: d.bonus * 0.7, df: 0.5}); return {text: `Your employer matched part of the offer and gave you ${money(d.bonus * 0.7)}.`, tag: ''}; }
      life.apply(sim, p, {df: -0.4}); return {text: 'Your employer took it badly and the matter was dropped.', tag: ''};
    }
    if (d.town !== x.v.settlement) life.apply(sim, p, {place: d.town});
    life.apply(sim, p, {dw: d.bonus, df: 0.5}); return {text: `You took the job in ${sim.settlements.get(d.town)?.name ?? 'the next town'} and were paid ${money(d.bonus)} to start.`, tag: 'Took a better job.'};
  },
  dispute(x, id) {
    const {life, sim, p} = x, m = mods(life.player);
    if (id === 'confront') {
      const win = x.u(115) < clamp(0.5 + x.st.honor / 250 + x.st.skill / 400 + m.luck, 0.2, 0.85);
      life.apply(sim, p, {df: win ? 1 : -1.5}); return {text: win ? 'You faced them in front of others and they could not answer. Your name was cleared.' : 'The argument turned ugly and people took their side.', tag: ''};
    }
    if (id === 'report') {
      const win = x.u(116) < clamp(0.4 + x.st.connections / 200 + m.luck, 0.15, 0.85);
      life.apply(sim, p, {df: win ? 0.8 : 0}); return {text: win ? 'The person in charge looked into it and the credit was set right.' : 'The person in charge did not want to get involved.', tag: ''};
    }
    life.apply(sim, p, {df: -0.6}); return {text: 'You said nothing. The story spread anyway.', tag: ''};
  },
  course(x, id) {
    const {life, sim, p, v} = x;
    if (id === 'pay') { life.apply(sim, p, {dw: -spend(v, 8)}); return {text: 'The master taught you things you had never seen. It was worth the fee.', tag: ''}; }
    if (id === 'self') return {text: 'You worked through their notes slowly and learned some of it.', tag: ''};
    return {text: 'You let the course go by.', tag: ''};
  },
  loan(x, id, d) {
    const {life, sim, p} = x, paid = x.u(117) < 0.75;
    if (id === 'refuse') return {text: 'You said no. The neighbour went to someone else.', tag: ''};
    if (id === 'lend') { life.apply(sim, p, {dw: paid ? 0 : -d.amt, df: 0.5}); return {text: paid ? `You lent ${money(d.amt)} and it was paid back by harvest.` : `You lent ${money(d.amt)}, and it was never paid back. But they will not forget it.`, tag: ''}; }
    life.apply(sim, p, {dw: paid ? d.amt * 0.25 : -d.amt}); return {text: paid ? `You lent ${money(d.amt)} at interest and got back ${money(d.amt * 1.25)}.` : `You lent ${money(d.amt)} at interest, and they could not pay a coin of it.`, tag: ''};
  },
  tax(x, id, d) {
    const {life, sim, p, v} = x, m = mods(life.player);
    if (id === 'pay') { life.apply(sim, p, {dw: -spend(v, d.due)}); return {text: `You paid ${money(d.due)}. It was fair enough.`, tag: ''}; }
    if (id === 'argue') {
      const win = x.u(118) < clamp(0.45 + x.st.knowledge / 300 + m.luck, 0.2, 0.8), cost = win ? d.due * 0.6 : d.due * 1.2;
      life.apply(sim, p, {dw: -spend(v, cost)}); return {text: win ? `You argued the figure down and paid ${money(cost)}.` : `Your argument failed and the collector charged you ${money(cost)} for the trouble.`, tag: ''};
    }
    const caught = x.u(119) < 0.4;
    if (caught) { life.apply(sim, p, {dw: -spend(v, d.due * 2), df: -2}); return {text: `The collector found the hidden income and fined you ${money(d.due * 2)}. Word got round.`, tag: ''}; }
    life.apply(sim, p, {dw: -spend(v, d.due * 0.4)}); return {text: `You hid part of your income and paid only ${money(d.due * 0.4)}.`, tag: ''};
  },
  parent(x, id, d) {
    const {life, sim, p, v} = x, who = sim.people.get(d.who) ?? sim.archive.get(d.who);
    if (id === 'care') { life.apply(sim, p, {dw: -spend(v, 5), df: 0.3}); return {text: `You took ${who ? sim.full_name(who) : 'your parent'} in. It was hard, and it was the right thing.`, tag: ''}; }
    if (id === 'send') { life.apply(sim, p, {dw: -spend(v, 3)}); return {text: 'You sent money every season. They managed.', tag: ''}; }
    life.apply(sim, p, {df: -0.5}); return {text: 'You left it to the others. Some of the family have not forgotten.', tag: ''};
  },
  schooling(x, id) {
    const {life, sim, p, v} = x;
    if (id === 'school') { life.apply(sim, p, {dw: -spend(v, 5)}); return {text: 'You paid for school. They learned to read and are doing well.', tag: ''}; }
    if (id === 'work') { life.apply(sim, p, {dw: 2}); return {text: 'You put them to work beside you. They help, though they would have liked school.', tag: ''}; }
    return {text: 'You kept them at home a while longer.', tag: ''};
  },
  jury(x, id) {
    const {life, sim, p, v} = x;
    if (id === 'serve') { life.apply(sim, p, {dw: -1, df: 0.4}); return {text: 'You sat on the jury for a week. The verdict was not easy, and people respect you for doing it.', tag: ''}; }
    if (id === 'excuse') { life.apply(sim, p, {dw: -spend(v, 4)}); return {text: 'You paid the fee and went back to work.', tag: ''}; }
    const fined = x.u(120) < 0.5; life.apply(sim, p, {dw: fined ? -spend(v, 3) : 0, df: -0.3}); return {text: fined ? 'You ignored the summons and were fined 3 coins.' : 'You ignored the summons and nothing came of it.', tag: ''};
  },
  publicworks(x, id, d) {
    const {life, sim, p, v} = x;
    if (id === 'give') { life.apply(sim, p, {dw: -spend(v, d.cost), df: 1.5}); return {text: `You gave ${money(d.cost)} toward the ${d.what}. The elders named you in the town meeting.`, tag: ''}; }
    if (id === 'organise') { life.apply(sim, p, {dw: -1, df: 0.8}); return {text: `You got the neighbours together and the ${d.what} was mended by the end of the month.`, tag: ''}; }
    return {text: 'You said it was not your concern. The work was done without you.', tag: ''};
  }
};
