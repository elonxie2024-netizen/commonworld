// The article behind each headline. Every kind of story has its own writer, built around what the headline says, and each sentence is
// chosen (and its {either|or} parts filled in) by a hash of the story's id and the slot it sits in, so two stories of one kind rarely read
// alike and the same story always reads the same. A writer is given `c` (see world_text.js) and returns {paragraphs, glance, ballad}.
import {money} from './units.js';
import {titleFor} from './life_trades.js';

const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
const an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const num = n => Number(n).toLocaleString('en-US');
const years = n => (n === 1 ? 'a year' : `${n} years`);
const people = n => `${num(n)} ${n === 1 ? 'person' : 'people'}`;
const bare = name => name.replace(/ of .+$/, '').replace(/ \(.*$/, '');
const find = (c, name) => c.g.countries.find(x => x.name === name) ?? null;
const who = c => (c.s.who != null ? (c.sim.people.get(c.s.who) ?? c.sim.archive.get(c.s.who)) : null);
const townSize = (c, t) => { let n = 0; for (const p of c.sim.people.values()) if (p.settlement === t.id) n++; return n; };
/** "Hera, a monarchy of about 900 people led by X" */
const GOVNAME = {merchant: 'merchant republic', junta: 'military junta', tribal: 'tribal society', council: 'council government'};
const describe = f => `${f.name}, ${an(GOVNAME[f.gov] ?? f.gov)}${f.pop ? ` of about ${num(f.pop)} people` : ''}${f.ruler && f.pop ? ` led by ${f.ruler}` : ''}`;

// ---- war and peace
function annexed(c, W, place, conquered) {
  const w = find(c, W), l = find(c, place);
  c.p(conquered ? `There is no longer a country called ${place}. {Its last settlements passed|The last of its towns passed} to ${W} this year, and the maps are being redrawn.` : `${place} has fallen to ${W}. The {new masters|occupying officials} {took over the storehouses first|posted their notices at daybreak}.`);
  if (w) c.p(`${describe(w)}, is now the larger for it. ${w.ruler ? `${w.ruler} {called it a settlement long overdue|promised the newcomers would be treated as citizens and not as captives|said only that order had been restored}.` : ''}`);
  c.p(`${l?.crafts ? `${place} had learned ${l.crafts} crafts and techniques of its own, which now belong to ${W}. ` : ''}{People who went to bed ${place === 'the' ? 'as' : 'as'} citizens of ${place} woke up somewhere else.|What becomes of the old laws, debts and feast days of ${place} has not been announced.}`);
  c.q('war');
  c.p(`{Officials expect some families to leave rather than take the oath.|The first tax under the new government will show how gentle it means to be.|Farmers, for their part, say the fields need ploughing whoever collects the rent.}${c.clash}${c.tell}`);
  c.glance(['Year', c.s.year], ['Taken by', W], [conquered ? 'Ended' : 'Captured', place]); if (w) c.glance(['Now ruled from', w.capital ?? '—'], ['People governed', num(w.pop)]);
  return {kind: 'conquest', W, L: place, R: w?.rulerFirst ?? 'the ruler', T: w?.capital ?? c.T?.name ?? place};
}

function war(c) {
  const t = c.s.text ?? ''; let m;
  if ((m = t.match(/^(.+?) conquered (.+?);/))) return annexed(c, m[1], m[2], true);
  if ((m = t.match(/^(.+?) captured (.+?);/))) return annexed(c, m[1], m[2], false);
  if ((m = t.match(/^The (.+?) army of (\d+) soldiers laid siege to (.+?)\./))) {
    const [, W, n, place] = m, w = find(c, W), town = [...c.sim.settlements.values()].find(x => x.name === place);
    c.p(`${place} is under siege. {Soldiers from ${W} closed the roads|A ${W} force drew up outside} this year, ${num(n)} of them, and {nothing has gone in or out since|the gates have stayed shut}.`);
    c.p(town ? `Inside are ${people(townSize(c, town))} with whatever {grain was already stored|they had in their cellars}. {A siege is decided by bread and water long before it is decided by walls|The question is not whether the walls will hold but how long the wells and granaries will}.` : `{A siege is decided by bread and water long before it is decided by walls|The defenders have to outlast the patience of the army outside}.`);
    if (w) c.p(`${describe(w)}, can ill afford a long one: ${num(n)} soldiers eat every day, and {somebody at home is paying for it|every week in camp is a week away from the fields}.`);
    c.q('war'); c.p(`{No terms have been offered so far.|Heralds have been seen going back and forth, and neither side will say what was carried.|Relief from outside is hoped for and not promised.}${c.tell}`);
    c.glance(['Year', c.s.year], ['Besieged', place], ['Besieger', W], ['Soldiers', num(n)]);
    return {kind: 'warcry', W, L: place, R: w?.rulerFirst ?? 'the general', T: w?.capital ?? W};
  }
  if ((m = t.match(/^(.+?) mobilized (\d+) soldiers?, who marched out of (.+?) toward (.+?)\./))) {
    const [, W, n, from, to] = m, w = find(c, W);
    c.p(`${num(n)} soldiers of ${W} {marched out of|left} ${from} this year, {taking the road toward|bound for} ${to}. {Families walked with them as far as the last house.|The column took most of a morning to clear the gate.|They carried bread for some days and no one said how many.}`);
    c.p(`{An army of ${n} is small enough to hide its intentions and large enough to be believed.|Officers would not say whether ${to} is to be taken, watched or merely frightened.} ${w ? `${describe(w)}, has ordered the march.` : ''}`);
    c.q('war'); c.p(`In ${to}, {the watch has been doubled|families are reported to be moving what they can carry|the gates are being looked over for the first time in years}.${c.clash}${c.tell}`);
    c.glance(['Year', c.s.year], ['Army of', W], ['Soldiers', num(n)], ['From', from], ['Toward', to]);
    return {kind: 'warcry', W, L: to, R: w?.rulerFirst ?? 'the general', T: from};
  }
  if ((m = t.match(/^(.+?) declared war on (.+?) over (.+)\.$/))) {
    const [, W, L, cause] = m, w = find(c, W), l = find(c, L);
    c.p(`${W} and ${L} are at war. The declaration from ${W} gives one reason: ${cause}. ${w?.ruler ? `${w.ruler} said {there had been no other course left|patience had run out|the government would not be seen to back down}.` : ''}`);
    c.p(`{The complaint over ${cause} is not new, but this is the first time anyone has sent an army to settle it.|Whether ${cause} is the whole story is already being argued in both capitals.}${c.clash}`);
    if (w && l) c.p(`${describe(w)}, has taken on ${describe(l)}. ${w.pop && l.pop ? (w.pop === l.pop ? 'On numbers the two are evenly matched.' : `${w.pop > l.pop ? W : L} has the larger population, ${num(Math.max(w.pop, l.pop))} to ${num(Math.min(w.pop, l.pop))}.`) : ''}`);
    c.q('war'); c.p(`{Neither side has said what it would accept as an end to this.|Call-up notices are expected within the month.|Both governments say they are ready, and neither has said for what.}${c.tell}`);
    c.glance(['Year', c.s.year], ['Declared by', W], ['Against', L], ['Stated cause', cap(cause)]);
    return {kind: 'warcry', W, L, R: w?.rulerFirst ?? 'the ruler', T: w?.capital ?? W};
  }
  return other(c);
}

function peace(c) {
  const m = (c.s.head.match(/^(.+?) and (.+?) sign peace/) ?? []), A = m[1] ?? c.g.countries[0]?.name, B = m[2] ?? c.g.countries[1]?.name; if (!A || !B) return other(c);
  const truce = (c.s.sub ?? '').match(/(\d+)-year/)?.[1], terms = (c.s.text ?? '').match(/accepted (.+?), signed peace/)?.[1];
  c.p(`The fighting between ${A} and ${B} is over. Envoys {put their seals to|signed} a peace this year${truce ? `, with a truce that binds both sides for ${truce} years` : ''}.`);
  if (terms) c.p(`Under it the two accept ${terms}. {Neither side got everything it went to war for.|Each government is describing this at home as a success.}`);
  const a = find(c, A), b = find(c, B); if (a && b) c.p(`${describe(a)}, and ${describe(b)}, now have to live beside one another again.`);
  c.q('war'); c.p(`{Soldiers are expected home before the harvest.|Traders were reported loading carts for the border before the ink was dry.|The graves on both sides will take longer to settle than the frontier.}${truce ? ` The truce runs out in year ${c.s.year + Number(truce)}.` : ''}`);
  c.glance(['Year', c.s.year], ['Between', `${A} and ${B}`]); if (truce) c.glance(['Truce', `${truce} years`]);
  return null;
}

// ---- disasters and hard times
const HAZARD = {flood: ['The water came over the banks and into the houses', 'mud to the window sills'], storm: ['The wind took roofs off and brought trees down across the lanes', 'slates and branches everywhere'], wildfire: ['Fire ran in from the dry ground faster than it could be beaten out', 'ash where the stores had stood'], earthquake: ['The ground shook hard enough to throw people off their feet', 'walls split from the eaves to the doorstep'], landslide: ['The hillside gave way above the houses', 'earth and stone where a street had been'], blizzard: ['Snow fell without stopping and buried the roads', 'drifts above the doors']};
function disaster(c) {
  const m = (c.s.text ?? '').match(/^A (minor|major|severe) (flood|storm|wildfire|earthquake|landslide|blizzard) struck (.+?): (\d+) deaths, (\d+) survivors(?: \(affecting (.+?)\))?(?:; (\d+) buildings lost)?\./); if (!m) return other(c);
  const [, sev, what, place, dead, surv, others, lost] = m, [how, after] = HAZARD[what], worst = others ? others.split(',')[0] : place, f = c.g.countries[0];
  if (c.s.head.startsWith('Neighbouring towns')) c.p(`Carts of {food and blankets|bread, blankets and timber} are on the road to ${worst}, sent by the towns nearby after the ${what} there. {Nobody was asked twice.|Families with a spare room are taking people in.}`);
  c.p(`${how} when ${an(`${sev} ${what}`)} struck ${place} in year ${c.s.year}${others ? `, with ${others} hit hardest` : ''}. ${Number(dead) ? `${people(Number(dead))} {died|were killed}, and ${num(surv)} came through it.` : `{By great good luck|Remarkably} nobody was killed; all ${num(surv)} residents came through it.`}`);
  c.p(`Morning showed ${after}. ${lost ? `At least ${num(lost)} buildings are gone.` : '{Damage is still being counted|No count of the damaged buildings has been given}.'} ${Number(dead) ? '{Neighbours are still searching for the missing.|The burials have begun.}' : '{People are already salvaging what they can.|The talk is all of near misses.}'}`);
  if (f) c.p(`${f.ruler ? `${f.ruler} of ${f.name} has promised help` : `The government of ${f.name} has been asked for help`}${f.treasury > 0 ? `; the treasury holds about ${money(f.treasury)}` : ''}.${c.tell}`);
  c.q('disaster');
  c.glance(['Year', c.s.year], ['Kind', cap(what)], ['Severity', cap(sev)], ['Dead', num(dead)], ['Survivors', num(surv)]); if (lost) c.glance(['Buildings lost', num(lost)]);
  return {kind: 'disaster', D: what, P: worst, N: num(dead), T: c.T?.name ?? place};
}

function crisis(c) {
  const m = (c.s.text ?? '').match(/^(.+?) entered a (famine|drought) episode; .*?within (\d+) years?/) ?? (c.s.text ?? '').match(/^(.+?) entered a (famine|drought) episode/); if (!m) return other(c);
  const [, place, what, within] = m, f = find(c, place);
  c.p(what === 'famine' ? `There is not enough to eat in ${place}. {The harvest failed and the stores are running down|Bread has gone from dear to scarce}, and {people are thinning their soup|the price of a sack of meal has passed what a labourer earns}.` : `It has not rained enough in ${place}. {The wells are low and the fields are cracking|Streams that turn the mills are down to stones}.`);
  if (f) c.p(`${describe(f)}, ${f.treasury > 0 ? `has about ${money(f.treasury)} in the treasury to buy and move grain` : 'has little money to buy grain elsewhere'}.`);
  c.q('crisis');
  c.p(`${within ? `Officials expect relief and recovery within ${within} years, which is a long time to go short. ` : ''}{Seed corn is the thing to watch: eat it now and there is no next year.|Some families have already started walking to places with fuller barns.}${c.tell}`);
  c.glance(['Year', c.s.year], ['Country', place], ['Trouble', cap(what)]); if (within) c.glance(['Relief expected', `within ${within} years`]);
  return {kind: 'famine', P: c.T?.name ?? place, T: c.T?.name ?? place};
}

function economy(c) {
  let m; const t = c.s.text ?? '';
  if ((m = t.match(/^The (.+?) deposit near (.+?) is exhausted; (.+?) cannot work it/))) {
    const [, stuff, near, country] = m;
    c.p(`The ${stuff} is gone from the ground near ${near}. Workers from ${country} {came up empty|have packed away their tools}, and the site must be left to recover before anyone can draw from it again.`);
    c.p(`{That leaves ${country} living off what it has stored.|For the households that worked it, the loss is immediate.} {Prices for ${stuff} are expected to climb.|Traders are already asking who else has ${stuff} to sell.}`);
    c.q('crisis'); c.p(`{It is a reminder that the land keeps its own accounts.|Some say the site was worked too hard for too long.}${c.tell}`);
    c.glance(['Year', c.s.year], ['Resource', cap(stuff)], ['Near', near], ['Country', country]); return null;
  }
  if ((m = t.match(/^(.+?) ran out of money/))) {
    const country = m[1], f = find(c, country);
    c.p(`The treasury of ${country} is empty. {Soldiers went to draw their pay and were sent away|Officials have been told to wait}, and no date has been given.`);
    if (f) c.p(`${describe(f)}, {now has to raise taxes, cut its service or borrow goodwill it may not have|must find coin from somewhere}. {Unpaid soldiers are a particular worry.|An army that is not paid tends to pay itself.}`);
    c.q('crisis'); c.p(`{Shopkeepers say they are being careful about credit.|Lenders have stopped answering the door.|The ministers insist the shortfall is temporary.}${c.tell}`);
    c.glance(['Year', c.s.year], ['Country', country], ['Trouble', 'Empty treasury']); return null;
  }
  return other(c);
}

// ---- sickness
function health(c) {
  const t = c.s.text ?? '', head = c.s.head, d = c.g.disease; let m, place = c.T?.name ?? c.g.countries[0]?.name ?? 'the region';
  if (!d) return other(c);
  if (head.startsWith('Prices move')) c.p(`A sack of dried herbs costs more this week than it did last month, and so does clean linen. The reason is ${d}: {buyers are stocking up before it reaches them|healers and households are bidding for the same shelves}, and {sellers know it|some merchants are holding stock back}.`);
  if ((m = t.match(/^An outbreak of .+? \((\w+)\) began in (.+?): .*?transmission chance (\d+)%, death chance when infected (\d+)%, recovery chance after surviving (\d+)%/))) {
    const [, course, where, spread, death, rec] = m; place = c.T?.name ?? where;
    c.p(`${d} has broken out in ${where}. Healers class it as ${an(course)} disease: ${Number(spread) >= 35 ? 'it passes very easily from one person to the next' : Number(spread) >= 15 ? 'it passes readily in crowded houses' : 'it passes slowly, mostly within a household'}.`);
    c.p(`${Number(death) ? `About ${death} in every 100 who catch it die.` : 'It rarely if ever kills.'} About ${rec} in 100 of the survivors have shaken it off in a year${Number(rec) < 50 ? ', which means many will carry it a long while' : ''}.`);
    c.glance(['Year', c.s.year], ['Disease', d], ['Where', where], ['Course', cap(course)]);
  } else if ((m = t.match(/^A (?:large )?band of (\d+) .+? merchants left (.+?) for (.+?) with (.+?), some of them sick/))) {
    const [, n, from, to, goods] = m; place = to;
    c.p(`A caravan of ${num(n)} merchants is on the road from ${from} to ${to} with a load of ${goods}, and some of those walking beside the carts have ${d}. {They are expected to reach the market as usual.|Nobody has turned them back.}`);
    c.p(`{The people of ${to} will be handling their ${goods} and sharing their cups within days.|Markets are where sickness travels best: one stall, many hands.} {Healers advise keeping the traders outside the walls|Some want the gate shut until the sick have recovered}, {though the town needs the goods|and others say the town cannot afford to turn trade away}.`);
    c.glance(['Year', c.s.year], ['Disease', d], ['From', from], ['Toward', to], ['Travellers', num(n)], ['Cargo', cap(goods)]);
  } else if ((m = t.match(/^Merchants from (.+?) brought .+? to (.+?) in (.+?)\./))) {
    const [, from, to, land] = m; place = to;
    c.p(`${d} has arrived in ${to}. It came the way goods come, with traders from ${from}, and {the first cases appeared among those who did business with them|was in the market before anyone had a name for it}.`);
    c.p(`${to} belongs to ${land}, so what starts at one stall {can be in the next town by midsummer|may not stay there long}. {Households are being told to keep the sick apart.|The healers are asking who bought what, and from whom.}`);
    c.glance(['Year', c.s.year], ['Disease', d], ['Reached', to], ['Carried from', from]);
  } else if ((m = t.match(/^Travelers brought .+? from (.+?) to (.+?);/))) {
    const [, from, to] = m; place = to;
    c.p(`${d} has crossed the border. A traveller from ${from} carried it into ${to}, where {a new case has now been confirmed|healers have found the first patient}.`);
    c.p(`{One case is not yet an outbreak, but every outbreak starts as one case.|${to} had hoped the frontier would be enough to keep it out.} {Officials are watching the household closely.|Neighbours of the patient have been asked to stay at home.}`);
    c.glance(['Year', c.s.year], ['Disease', d], ['From', from], ['Into', to]);
  } else if ((m = t.match(/: (\d+) new infections, (\d+) deaths?, (\d+) recoveries, (\d+) still infected; (growing|declining)(?:; care capacity (\d+))?/))) {
    const [, fresh, dead, well, sick, way, care] = m, land = head.match(/(?:growing|declining) in (.+)$/)?.[1] ?? place; place = land;
    c.p(way === 'growing' ? `${d} is gaining ground in ${land}. ${num(fresh)} people caught it this year, more than the healers can keep pace with.` : `${d} is finally losing ground in ${land}. ${num(fresh)} new cases were recorded this year, and {the trend is downward|the curve has turned}.`);
    c.p(`In the same year ${people(Number(well))} recovered and ${num(dead)} died. ${num(sick)} are still ill${care ? `, against a capacity to care for about ${num(care)}` : ''}${care && Number(sick) > Number(care) ? ', so many are being nursed at home or not at all' : ''}.`);
    c.p(way === 'growing' ? '{Healers ask people to stay away from crowds.|The advice is dull and it works: clean water, clean linen, keep the sick apart.}' : '{Healers warn that stopping the precautions now would undo the gain.|Nobody is calling it over.}');
    c.glance(['Year', c.s.year], ['Disease', d], ['Where', land], ['Trend', cap(way)], ['New cases', num(fresh)], ['Deaths', num(dead)], ['Still sick', num(sick)]);
  } else if (/A new variant/.test(t)) {
    const where = t.match(/emerged in (.+?);/)?.[1] ?? place; place = where;
    c.p(`The sickness has changed. ${d}, a new form, has appeared in ${where}, and {people who came through the earlier one may not be safe from it|having had the old one is no guarantee against this}.`);
    c.p(`{That puts the healers most of the way back to the start.|Remedies worked out for the last strain will have to be tried again.} {Records from the first cases are being gathered now.|Scholars want every case written down, with dates.}`);
    c.glance(['Year', c.s.year], ['Disease', d], ['First seen', where]);
  } else return other(c);
  c.q('health'); c.p(`{For now the advice in ${place} is to wash, wait and look in on the neighbours.|In ${place}, people are counting doors that stay shut.}${c.tell}`);
  return {kind: 'plague', D: d, P: place, T: place};
}

function cure(c) {
  const h = c.s.head, d = h.match(/^Cure found for (.+)$/)?.[1] ?? h.match(/^(.+?) eradicated$/)?.[1]; if (!d) return other(c);
  const done = /eradicated$/.test(h);
  if (done) {
    c.p(`${d} is gone. The last patient has recovered, and for the first time since it appeared {nobody anywhere is ill with it|there is not a single case on record}.`);
    c.p(`{Children born from now on will know it only as a name.|It is one of very few enemies that has been beaten outright.} The work took healers who kept records, scholars who read them, and households that did as they were asked.`);
  } else {
    c.p(`There is now a cure for ${d}. {Scientists and healers finished the work this year|After long trial and error, a treatment has been shown to work}, and {it is being copied out for every healer who can read|the method is being sent to the afflicted towns}.`);
    c.p(`The disease is not finished yet. It will count as eradicated only when the last sick person is well, so {every case still matters|the next task is reaching everyone who has it}.`);
  }
  c.q('health'); c.p(`{Those who lost family to it received the news quietly.|The bells were rung in more than one town.}${c.tell}`);
  c.glance(['Year', c.s.year], ['Disease', d], ['Status', done ? 'Eradicated' : 'Cure found']); return null;
}

// ---- politics
const GOV = {monarchy: 'one person on a throne, who passes it on in the family', republic: 'officers chosen to govern, who can in time be replaced', 'merchant republic': 'the great trading houses, who vote by the weight of their ledgers', oligarchy: 'a few powerful families who settle matters among themselves', theocracy: 'the priests, with the law read out of the holy books', 'military junta': 'officers of the army, with orders in place of debate', junta: 'officers of the army, with orders in place of debate', council: 'a council that argues its way to each decision', tribal: 'the elders sitting together', tyranny: 'one person who answers to nobody', democracy: 'the votes of ordinary people', 'tribal council': 'the elders sitting together', chiefdom: 'a chief and the chief’s kin', empire: 'a single ruler over many peoples', dictatorship: 'one person who answers to nobody'};
function politics(c) {
  const t = c.s.text ?? '', court = c.s.head.startsWith('Court insiders'); let m;
  if (court) c.p(`Nobody at court will say anything on the record, which is how you can tell there is plenty to say. {Doors that stood open last month are closed|Several familiar faces have not been seen at table}, and {servants report late lamps and burned letters|messengers have been riding at odd hours}.`);
  if ((m = t.match(/^(An uprising|A reform movement) in (.+?) replaced the (.+?) with an? (.+?)\./))) {
    const [, how, land, old, now] = m, f = find(c, land);
    c.p(how === 'An uprising' ? `The ${old} in ${land} has been overthrown. {Crowds took the capital|The rising began in the streets of the capital}, and by the time it was over ${land} was ${an(now)}.` : `${land} has traded its ${old} for ${an(now)}, without a battle. Reformers spent {months|seasons} arguing for it.`);
    c.p(`In practice, power now rests with ${GOV[now] ?? 'a new set of hands'}. ${f?.ruler ? `${f.ruler} heads the new order.` : ''} {Whether the old office-holders will accept it is the first test.|What happens to those who served the ${old} has not been said.}`);
    c.q('politics'); c.p(`{The price of bread will decide how popular it stays.|Neighbouring rulers are reading the news with some attention.}${c.tell}`);
    c.glance(['Year', c.s.year], ['Country', land], ['Before', cap(old)], ['Now', cap(now)]);
    return {kind: 'revolt', P: land, R: f?.rulerFirst ?? 'the new ruler', T: f?.capital ?? land};
  }
  if ((m = t.match(/^(.+?) (seized power in a coup|seized absolute power) in (.+?)\./))) {
    const name = bare(m[1]), land = m[3], f = find(c, land), coup = /coup/.test(m[2]);
    c.p(coup ? `${name} has taken ${land} by force. {Armed supporters held the hall before most people were awake|The old government was removed in a single night}.` : `${name} now rules ${land} alone. {The councils that could once say no have been sent home|Every office now answers to one desk}.`);
    c.p(`{No date has been given for any vote or council.|The reasons offered are order and safety.} ${f ? `${describe(f)}, is waiting to see what kind of master this will be.` : ''}`);
    c.q('politics'); c.p(`{Those who spoke loudest last year are keeping their voices down.|Rulers who arrive this way seldom leave by invitation.}${c.tell}`);
    c.glance(['Year', c.s.year], ['Country', land], ['Now in charge', name]);
    return {kind: 'revolt', P: land, R: name.split(' ')[0], T: f?.capital ?? land};
  }
  if ((m = t.match(/^(.+?) founded (.+?) with (\d+) settlers from (.+?)\./))) {
    const name = bare(m[1]), [, , land, n, from] = m;
    c.p(`There is a new country on the map. ${name} has led ${num(n)} people out of ${from} and declared that the place where they stopped is ${land}, answerable to no one in ${from}.`);
    c.p(`{They left with tools, seed and whatever would fit in a cart.|Those who went say they were not being heard; those who stayed say they will be back by winter.} ${from} has not said whether it will recognise the breakaway.`);
    c.q('politics'); c.p(`{The first harvest will settle whether ${land} lasts.|A country needs more than a name: it needs a winter survived.}${c.tell}`);
    c.glance(['Year', c.s.year], ['Founder', name], ['New country', land], ['Settlers', num(n)], ['Left', from]);
    return {kind: 'founding', W: from, R: name.split(' ')[0], P: land};
  }
  if ((m = t.match(/^(.+?), (.+?), died aged (\d+)(?: \((.+?)\))?\./))) {
    const full = m[1], name = bare(full), land = full.match(/ of (.+)$/)?.[1] ?? c.g.countries[0]?.name ?? 'the country', [, , office, age, cause] = m, f = find(c, land);
    c.p(`${name}, ${office} of ${land}, {has died|is dead} at the age of ${age}${cause && !/ordinary/.test(cause) ? ` (${cause})` : ''}. {Flags were lowered|The court has gone into mourning} and {ordinary business stopped for a day|the market closed early}.`);
    c.p(Number(age) < 50 ? `At ${age}, it came far sooner than anyone had planned for. {Whatever ${name} meant to do is now left half done.|Questions about who was ready to take over are being asked in whispers.}` : `It was a long life by the standards of the time. {Many subjects have never known anyone else in the post.|Old people are comparing this reign with the ones before it.}`);
    if (f?.ruler && f.ruler !== name) c.p(`${f.ruler} now leads ${land}.`);
    c.q('politics'); c.p(`{The succession is the matter everyone is careful not to discuss loudly.|Treaties made in ${name}’s name will be looked at again.}${c.tell}`);
    c.glance(['Year', c.s.year], ['Who', name], ['Office', cap(office)], ['Age', age], ['Country', land]); return null;
  }
  return other(c);
}

// ---- learning
function tech(c) {
  const t = c.s.text ?? '', debate = c.s.head.startsWith('Scholars weigh'); let m;
  if (debate) c.p(`The learned societies will meet to argue over {this year’s discovery|the new work}, and {both sides have been sharpening their points|the benches are expected to be full}.`);
  if ((m = t.match(/^(.+?) entered the (.+?)\.$/))) {
    const [, land, age] = m, f = find(c, land);
    c.p(`Historians will draw a line at year ${c.s.year}: ${land} has entered the ${age}. No single day marks it. {Enough had changed in how people work and live that the old name no longer fitted.|It is the sum of many small discoveries, each of which seemed modest at the time.}`);
    if (f) c.p(`${describe(f)}, now counts ${num(f.crafts)} foundational crafts among its learning. {A child there grows up taking for granted what a grandparent never saw.|Some of those crafts are a lifetime old, some only a few seasons.}`);
    c.q('tech'); c.p(`{Not every household has noticed any difference yet.|Neighbouring countries will be measuring themselves against it.}${c.tell}`);
    c.glance(['Year', c.s.year], ['Country', land], ['New age', cap(age)]); return null;
  }
  if (!(m = t.match(/^(.+?) (developed|introduced) (.+?) in (.+?)(?:, bringing (.+?)\.|; (.+?) Its benefits now persist\.)$/))) return other(c);
  const name = bare(m[1]), what = m[3], land = m[4], made = m[2] === 'developed', gain = (m[5] ?? m[6] ?? '').replace(/\.$/, ''), f = find(c, land);
  const adapted = what.match(/^(.+?) for (.+)$/), idea = adapted?.[1] ?? what, use = adapted?.[2];
  c.p(made ? (use ? `${cap(idea)} can be made to serve ${use}: that is the argument of a paper by ${name}, and ${land} has begun to act on it.` : `${name} of ${land} has set down the practice of ${what}, in the first account of it that others can follow.`)
    : `${cap(what)} is not new to the world, but it is new to ${land}. ${name} has written up how it was brought in and {what had to be changed to make it work there|what local hands made of it}.`);
  c.p(use ? `The paper {takes a method people thought they knew and fits it to one job|is narrow on purpose}: how ${idea} should be arranged for ${use}, {what goes wrong when it is copied blindly|which habits have to change}, and how to tell that it is working.`
    : `In the author’s own summary, what ${what} offers is this: “${cap(gain)}.” {The rest of the paper is method, with the failures left in.|Much of the text deals with the mistakes made along the way.}`);
  if (f) c.p(`${describe(f)}, ${f.ruler ? `has heard from ${f.ruler} that ${what} will be taught` : `is expected to have ${what} taught in its schools`}. It now counts ${num(f.crafts)} foundational ${f.crafts === 1 ? 'craft' : 'crafts'}.${c.tell}`);
  c.q('tech'); c.p(`{Colleagues will want to try ${idea} for themselves before they believe it.|Copies of the paper on ${idea} are already being made for other towns.|A rival school has promised a reply about ${idea}.}`);
  c.glance(['Year', c.s.year], [made ? 'Author' : 'Reported by', name], ['Subject', cap(what)], ['Country', land]); if (f) c.glance(['Crafts known', num(f.crafts)]);
  return null;
}

const STUDIES = {
  'the tides': ['why the sea climbs the shore and falls again twice between one dawn and the next', 'Months of notches cut in a harbour post show the highest water following the full and new moon', 'Ferrymen and fishers say they knew that already; the difference is that it is now written as a table'],
  'standard weights and measures': ['the case for one bushel and one pound in every market', 'The author bought the same “sack” of grain in five places and got five quantities', 'Honest traders welcome it, and the others are said to be less pleased'],
  'why crops fail': ['the reasons one field starves while its neighbour feeds a family', 'Tired soil, bad timing and standing water are blamed far more often than ill luck or curses', 'Farmers who have been resting their fields for years feel vindicated'],
  'the movement of the stars': ['the slow wheeling of the night sky and the few lights that wander against it', 'Years of nightly sightings let the author say where a wandering star will be next season', 'Priests have asked politely what this means for them'],
  'the history of debt': ['who has owed what to whom since people first scratched tallies on a stick', 'The book finds that great forgivings of debt have usually followed great unrest, or headed it off', 'Moneylenders have bought several copies and are not saying why'],
  'the foundations of law': ['where a ruler’s right to make rules comes from, and where it stops', 'The central claim is that a law nobody can learn in advance is only a punishment', 'Judges are reading it, some of them with a frown']
};
function treatise(c) {
  const m = c.s.head.match(/^(.+?) of (.+?) publishes a study of (.+)$/); if (!m) return other(c);
  const [, name, town, topic] = m, uses = topic.match(/^(.+) and its uses$/)?.[1], known = STUDIES[topic], reception = c.s.sub ?? '';
  c.p(known ? `${name} of ${town} has written a study of ${topic}: ${known[0]}.` : `${cap(uses ?? topic)} is something people in ${town} do every day without asking why it works. ${name} has now asked, at length.`);
  c.p(known ? `${known[1]}. {The argument is laid out step by step, with the evidence at the back.|The author is careful to say which parts are observed and which are guessed.}` : `The study follows ${uses ?? topic} from the first crude attempts to present practice, then asks what else it could be turned to. {The chapter of failures is the longest.|There are drawings.|The author suggests three uses nobody has tried.}`);
  c.p(`${/sold out/.test(reception) ? 'The first printing sold out within weeks' : /disagree/.test(reception) ? 'Colleagues are not all persuaded, and the main claim is under attack' : 'It has already found its way into lessons'}. ${known ? `${known[2]}.` : `{Those who practise ${uses ?? topic} for a living are divided on whether a scholar can teach them anything.|A few craftspeople have asked to have it read aloud to them.}`}`);
  c.person(); c.q('treatise');
  c.glance(['Year', c.s.year], ['Author', name], ['Subject', cap(topic)], ['Town', town]); return null;
}

function movement(c) {
  const h = c.s.head; let m, group, town;
  const does = g => /Painters|Workshop|Mural|Portrait|Woodcut/.test(g) ? ['pictures', 'sketch outdoors, argue about colour and hang one another’s work'] : /Philosophy Society|Rationalist|Reform|Moral|Debating/.test(g) ? ['argument', 'read papers aloud and pull them apart'] : /Pilgrims|Almsgiving|Prayer|Hospitallers/.test(g) ? ['faith', /Almsgiving/.test(g) ? 'collect for those who have nothing' : /Hospitallers/.test(g) ? 'sit with the sick and take in travellers' : /Pilgrims/.test(g) ? 'walk to holy places together' : 'meet at dusk to pray'] : ['music', /Fiddlers/.test(g) ? 'play until the landlord puts them out' : /Ballad/.test(g) ? 'collect old songs before the last singers die' : /Choral/.test(g) ? 'sing in parts, not always the right ones' : 'march and play on feast days'];
  if ((m = h.match(/^(.+?) founded in (.+)$/))) {
    [, group, town] = m; const [field, act] = does(group), p = who(c), founder = c.s.sub?.match(/started by (.+?)\./)?.[1];
    c.p(`${town} has a new society: the ${group}. ${founder ? `${founder} called the first meeting` : 'It held its first meeting this year'}, and the members intend to ${act}.`);
    c.p(`{It begins with a handful of people and a borrowed room.|The rules fit on one page, and half of them concern who buys the candles.} {Those who care about ${field} have waited a while for somewhere to go.|Its founders say ${town} has left ${field} to chance long enough.}`);
    if (p) c.person(); c.glance(['Year', c.s.year], ['Society', group], ['Founded in', town]);
  } else if ((m = h.match(/^(.+?) opens a branch in (.+)$/))) {
    [, group, town] = m; const [field, act] = does(group), from = c.s.sub?.match(/began in (.+?)\./)?.[1], n = c.s.sub?.match(/in (\d+) towns/)?.[1];
    c.p(`The ${group} has arrived in ${town}. From this season there is a room there where people ${act}.`);
    c.p(`${from ? `The society began in ${from}` : 'The society began elsewhere'}${n ? ` and is now active in ${n} towns` : ''}. {Travelling members carried the idea, along with its songs and quarrels.|Someone who had moved to ${town} missed it enough to start it again.|A visitor talked about it at market until enough people asked.|Cousins of the first members settled in ${town} and brought the habit.} {Not everyone thinks ${field} needs a society.|The new branch is already choosing its own way of doing things.|The first meeting ran far past its hour.|There are more people than chairs.|The older branches have sent their good wishes and a list of rules.}`);
    c.glance(['Year', c.s.year], ['Society', group], ['New branch', town]); if (n) c.glance(['Towns', n]);
  } else if ((m = h.match(/^(.+?) disbands after (\d+) years$/))) {
    [, group] = m; const [field, act] = does(group); town = c.s.sub?.match(/in (.+?) have stopped/)?.[1] ?? c.T?.name ?? 'its home town';
    c.p(`The ${group} is no more. For ${m[2]} years its members would ${act}; this year the last of them in ${town} stopped coming.`);
    c.p(`{There was no quarrel and no vote. People grew older, moved away or found other evenings.|The room has been let to a cobbler.} What it did for ${field} stays with those it taught.`);
    c.glance(['Year', c.s.year], ['Society', group], ['Lasted', years(Number(m[2]))]);
  } else return other(c);
  c.q('movement'); return null;
}

// ---- arts, sport, feasts and talk
const ABOUT = {
  'The Miller’s Daughter': ['a young woman who has to run her father’s mill', 'work, pride and who gets to own what they keep going'],
  'A Year on the River': ['one season after another aboard a trading barge', 'how little the river cares and how much the crew does'],
  'The Tax Collector': ['a man sent by the treasury to a village that has nothing to spare', 'the gap between what the law says and what is fair'],
  'Songs of the Harvest': ['the reapers’ days from first cut to last sheaf', 'hard work done in company'],
  'The Long Winter': ['a family shut in by snow with the bread running low', 'what people will share when there is not enough'],
  'Letters from the Coast': ['someone who has left home for the sea and writes back', 'distance, and the things left out of a letter'],
  'The Merchant’s Wife': ['a woman who keeps a business alive while her husband is on the road', 'who really holds a household together'],
  'The Bridge Builders': ['the crew who put the first bridge across a dangerous ford', 'work that outlasts the names of those who did it'],
  'Two Brothers': ['two men raised under one roof who choose different lives', 'old grievances and late forgiveness'],
  'The Town Council': ['nine solemn people trying to mend one well', 'how much talk it takes to do nothing'],
  'The Salt Road': ['the mule drivers who carry salt inland', 'endurance, and what a trade costs a body'],
  'The Homecoming': ['a traveller walking back after many years away', 'finding that home carried on without you'],
  'The Stonemason’s Son': ['a boy who wants to sing and a father who wants him to cut stone', 'what is handed down whether you ask for it or not'],
  'A Visit to the Capital': ['a country cousin loose in the great city', 'marvels, pickpockets and the pleasure of getting home']
};
const about = title => ABOUT[title.replace(/( Revisited| by Lamplight| in Spring| in Autumn|, Second Telling| at Dusk| Again| \(\d+\))$/, '')] ?? ['ordinary people at a turning point', 'what they choose'];
function premiere(c) {
  const m = c.s.head.match(/premieres “(.+?)” in (.+)$/) ?? c.s.head.match(/publishes the novel “(.+?)”/); if (!m) return other(c);
  const title = m[1], name = c.s.head.split(/ (?:premieres|publishes) /)[0], kind = c.s.sub?.match(/^A new (.+?) from (.+?)\. (.*)$/), form = kind?.[1] ?? 'work', town = kind?.[2] ?? m[2] ?? c.T?.name ?? 'town', mood = kind?.[3] ?? '';
  const [subject, theme] = about(title), first = title.replace(/^(The|A) /, x => x.toLowerCase());
  c.p(`“${title}”, ${an(form)} by ${name} of ${town}, {tells of|is the story of|follows} ${subject}. ${form === 'novel' ? 'It went on sale this year.' : `It was ${form === 'ballad' ? 'sung' : 'recited'} in public for the first time this year.`}`);
  c.p(`Under the story it is about ${theme}. {${name} is said to have carried ${first} around for years before writing a word.|Listeners will recognise people they know in it, which ${name} denies was the intention.|Those who have heard it say the ending is quieter than they expected.|The middle is where it takes its risks.}`);
  c.p(/mostly positive/.test(mood) ? `The reviews were mostly kind. {One critic praised how plainly ${first} is told.|Several singled out the opening.}` : /divided/.test(mood) ? `The critics could not agree. {Some call ${first} the truest thing heard in ${town} for years; others call it sentimental.|One faction says it flatters its subject, another that it mocks it.}` : /sold out/.test(mood) ? `${form === 'novel' ? 'The first copies went within days' : 'Opening night sold out'}, and {people who could not get in stood by the windows|a second run is already planned}.` : /too long/.test(mood) ? `The one complaint, heard often, is length. {Even admirers admit ${first} could lose a third.|${name} has refused to cut a line.}` : `Early audiences praised it, {and several asked to hear the last part again|though they are, so far, mostly ${name}’s neighbours}.`);
  c.person(); c.q('premiere');
  c.glance(['Year', c.s.year], ['Title', title], ['Form', cap(form)], ['By', name], ['Town', town]);
  return {work: {title, kind: form, by: name, town}};
}

function prize(c) {
  const m = c.s.head.match(/^(.+?) wins the Literary Prize for “(.+?)”/); if (!m) return other(c);
  const [, name, title] = m, from = c.s.sub?.match(/Premiered in (.+?) in year (\d+)/), last = c.s.sub?.match(/last winner was in (\d+)/)?.[1], [subject, theme] = about(title);
  c.p(`The Literary Prize goes to ${name} for “${title}”. The work, about ${subject}, was chosen over everything else written in recent years.`);
  c.p(`The judges {praised its honesty about|were taken with its handling of|said nobody had written better about} ${theme}. ${from ? `It was first heard in ${from[1]} in year ${from[2]}${c.s.year - Number(from[2]) > 1 ? `, ${years(c.s.year - Number(from[2]))} before the award` : ''}.` : ''}`);
  c.p(`The prize is given once in five years${last ? `; the previous one went out in year ${last}` : ', and this is the first'}. {Copies of the winning work are now hard to come by.|In ${from?.[1] ?? 'its home town'}, people who missed it the first time are asking for another performance.}`);
  c.person(); c.q('prize');
  c.glance(['Year', c.s.year], ['Winner', name], ['Work', title]); if (from) c.glance(['First heard', `${from[1]}, year ${from[2]}`]); return null;
}

const FEASTS = {'Harvest fair': ['the last sheaf is in and there is money in pockets', 'prize marrows, new cider and a tug of war'], 'Spring market': ['the roads are passable again and everyone has a winter’s goods to sell', 'seed, young stock and cloth woven by the fire'], 'Midwinter fair': ['the nights are longest and a town needs cheering', 'bonfires, hot drinks and a procession of lanterns'], 'Founders’ Day': ['the town remembers the first people to settle it', 'speeches, a reading of the old names and far too much pie'], 'River day': ['the water that feeds the town gets its thanks', 'boat races, garlands on the current and fried fish'], 'Autumn fair': ['the animals are fat and ready for sale', 'cattle dealing, roast nuts and a wrestling ring'], 'Midsummer fair': ['the evenings are long enough to dance through', 'fiddlers, ribbons and games on the green']};
function festival(c) {
  const m = c.s.head.match(/^(.+?) in (.+?) draws ([\d,]+) visitors/); if (!m) return other(c);
  const [, feast, town, n] = m, [why, what] = FEASTS[feast] ?? ['people had reason to gather', 'stalls and music'], sub = c.s.sub ?? '';
  c.p(`${n} people came to ${town} for the ${feast}. It falls when ${why}.`);
  c.p(`This year’s had ${what}. {Stalls ran the length of the main street.|The crowd was still arriving at noon.|Some came two days’ walk for it.}`);
  c.p(/inns/.test(sub) ? `Every inn was full, {and late arrivals slept in barns|and householders let out their floors}.` : /procession/.test(sub) ? `The procession wound on until evening, {losing marchers to every food stall it passed|by which time the children were carried}.` : /Traders/.test(sub) ? `Traders called it their best week of the year. {Some sold out on the first morning.|Prices were high and nobody seemed to mind.}` : `The watch reported no serious trouble, {beyond one goat and one very loud argument|which anyone who has been to ${an(feast)} will find surprising}.`);
  c.q('festival'); c.glance(['Year', c.s.year], ['Festival', feast], ['Town', town], ['Visitors', n]); return null;
}

function cup(c) {
  const m = c.s.head.match(/^(.+?) win the Inter-Town Cup/); if (!m) return other(c);
  const team = m[1], town = team.replace(/ \w+$/, ''), sub = c.s.sub ?? '', loser = sub.match(/beating (.+?) in the final/)?.[1] ?? 'their rivals', nth = sub.match(/title number (\d+)/)?.[1];
  c.p(`The ${team} are champions. They beat ${loser} in the final of the Inter-Town Cup, ${nth ? `bringing the cup home for the ${nth === '2' ? 'second' : nth === '3' ? 'third' : `${nth}th`} time` : `the first time ${town} has ever won it`}.`);
  c.p(`{It was level for most of the afternoon.|${loser} led early and could not hold it.|The deciding score came so late that some of the crowd had started for home.|${town} defended as though the whole harvest depended on it.}`);
  c.p(/Crowds/.test(sub) ? `Crowds filled the main street of ${town} {until well after dark|and the players were carried from one end to the other}.` : /pitch/.test(sub) ? `${loser} blamed the pitch, {which was the same pitch for both sides|and have asked for the next final to be played elsewhere}.` : `Attendance was a record, {with people on the roofs for a view|and every cart for miles was parked in one field}.`);
  c.q('cup'); c.glance(['Year', c.s.year], ['Champions', team], ['Beaten', loser], ['Titles', nth ?? '1']); return null;
}

function census(c) {
  const m = c.s.head.match(/^Census: ([\d,]+) people in the world(?:, (up|down) (\d+)%)?/); if (!m) return other(c);
  const [, n, way, pct] = m, towns = c.s.sub?.match(/(\d+) towns/)?.[1], firms = c.s.sub?.match(/(\d+) firms/)?.[1], live = c.sim.countries.size ? [...c.sim.countries.values()].filter(x => [...c.sim.people.values()].some(p => p.country === x.id)) : [];
  c.p(`The count is in: ${n} people are alive in the world in year ${c.s.year}.${way ? ` That is ${way} ${pct}% on the figure ten years ago.` : ' It is the first count of its kind, so there is nothing yet to set it against.'}`);
  if (way) c.p(way === 'up' ? (Number(pct) >= 15 ? 'That is fast growth. {New roofs are going up everywhere and schoolrooms are crowded.|Land that was waste a decade ago is under the plough.}' : 'It is steady growth: {a few more mouths at each table.|enough to notice at market, not enough to strain the granaries.}') : '{Some houses stand empty that were full ten years ago.|Hunger, sickness and war all left their mark on the figure.}');
  c.p(`${towns ? `The counters found ${towns} towns of any size` : 'The counters walked every road'}${firms ? ` and ${firms} firms in business` : ''}. ${live.length ? `People are spread across ${live.length} ${live.length === 1 ? 'country' : 'countries'}.` : ''}`);
  c.q('census'); c.glance(['Year', c.s.year], ['Population', n]); if (way) c.glance(['Change', `${way} ${pct}%`]); if (towns) c.glance(['Towns', towns]); return null;
}

function elder(c) {
  const m = c.s.head.match(/^(.+?), (\d+), is the oldest person/); if (!m) return other(c);
  const [, name, age] = m, town = c.s.sub?.match(/^Of (.+?)\./)?.[1] ?? c.T?.name ?? 'a small town', secret = c.s.sub?.match(/secret is (.+?)\./)?.[1], born = c.s.year - Number(age);
  c.p(`${name} of ${town} is ${age}, older than anyone else alive. ${born >= 0 ? `Born in year ${born}` : `Born ${-born} years before the present calendar began`}, ${name} has outlived most of those who could say what the early days were like.`);
  c.p(secret ? `Asked how it is done, the answer was ${secret}. {Neighbours say a stubborn temper has also helped.|This was delivered with some impatience, as it is evidently asked often.}` : 'No secret was offered.');
  c.p(`{Children are sent round to hear about floods and rulers that nobody else remembers.|The stories improve with each telling, and nobody is left to correct them.|The town intends to mark the next birthday properly.}`);
  c.q('elder'); c.glance(['Year', c.s.year], ['Age', age], ['Town', town]); if (secret) c.glance(['The secret', cap(secret)]); return null;
}

const STYLE = {'indigo cloaks': ['A deep blue that once took a fortune to come by is now on every other back', 'dyers'], 'high collars': ['Collars have climbed until some wearers cannot turn their heads', 'tailors'], 'painted clogs': ['Plain wooden clogs will no longer do: flowers, fish and family marks are painted on the toes', 'cloggers'], 'striped sashes': ['Bright stripes tied at the waist have brightened the market like a troupe in costume', 'weavers'], 'braided beards': ['Men are sitting patiently while their beards are plaited, two braids for the modest and five for the bold', 'barbers'], 'wide hats': ['Brims have spread so far that people enter doorways sideways', 'hatters']};
function fashion(c) {
  const m = c.s.head.match(/^(.+?) become popular in (.+)$/); if (!m) return other(c);
  const item = m[1].toLowerCase(), town = m[2], [look, maker] = STYLE[item] ?? [`${m[1]} are everywhere`, 'makers'], why = c.s.sub?.match(/credited to (.+?)\./)?.[1] ?? 'no one in particular';
  c.p(`${look}. This is ${town}, where ${item} have become the thing to be seen in.`);
  c.p(`The trend is credited to ${why}. {The ${maker} cannot keep up.|The ${maker} have put their prices up and nobody has objected.}`);
  c.p(`{Older residents say they have seen it all before, and wore it worse.|Those who cannot afford ${item} are making their own, with mixed results.|The next town over is pretending not to be interested.}`);
  c.q('fashion'); c.glance(['Year', c.s.year], ['Trend', cap(item)], ['Town', town], ['Credited to', cap(why)]); return null;
}

const CRIMES = {
  'selling grain underweight': ['that the sacks sold at market held less than was paid for', 'Buyers brought their sacks into court and they were weighed one by one'],
  'bribing a judge': ['that coin changed hands to settle a case before it was heard', 'The court heard about a purse, a late visit and a ruling that surprised everyone'],
  'selling the same field twice': ['that two buyers each paid for one piece of ground', 'Both buyers appeared, each holding a mark of sale, and neither would give way'],
  'hiding a debt': ['that money owed was kept out of the reckoning while more was borrowed', 'Ledgers were produced, and a second ledger that told a different tale'],
  'insulting the town council': ['that remarks were made in public about the wits of the council', 'Witnesses repeated the remarks in full, twice, at the request of the gallery']
};
function trial(c) {
  const m = c.s.head.match(/^(.+?) of (.+?) accused of (.+)$/); if (!m) return other(c);
  const [, name, town, crime] = m, [charge, scene] = CRIMES[crime] ?? [`of ${crime}`, 'Witnesses were heard'], v = c.s.sub?.match(/Verdict: (.+?)\. (.*)$/), verdict = v?.[1] ?? 'not yet given', colour = v?.[2] ?? '';
  c.p(`${name} of ${town} has stood trial, accused of ${crime}. The charge was ${charge}.`);
  c.p(`${scene}. ${/full/.test(colour) ? 'There was not a seat to be had.' : /jury/.test(colour) ? 'The jury then shut themselves away for a night.' : 'The town followed every day of it.'}`);
  c.p(/cleared/.test(verdict) ? `The verdict: cleared of all charges. {${name} left by the front door and did not stop to talk.|Those who brought the case say they are not satisfied.}` : /fined/.test(verdict) ? `The verdict: guilty, with a heavy fine. {${name} paid without a word.|The money will be felt in that household for a long while.}` : `The verdict: ${name} is to be driven out of the town. {The departure was watched from doorways.|Property was taken along with the right to stay.}`);
  c.person(); c.q('trial'); c.glance(['Year', c.s.year], ['Accused', name], ['Charge', cap(crime)], ['Verdict', cap(verdict)], ['Town', town]); return null;
}

// ---- firms and markets
const TRADE = [[/Mill$|Grain Mill|Flour/, 'flour', 'millers', 'the stones'], [/Weav|Textile|Cloth/, 'cloth', 'weavers', 'the looms'], [/Brew|Ale/, 'ale', 'brewers', 'the vats'], [/Forge|Iron|Metal/, 'ironwork', 'smiths', 'the furnace'], [/Quarry|Stone|Mason/, 'stone', 'quarry hands', 'the face of the rock'], [/Trad/, 'trade goods', 'carriers', 'the carts'], [/Ship/, 'boats', 'shipwrights', 'the slipway'], [/Press|Print/, 'printed sheets', 'printers', 'the presses'], [/Bank|Savings/, 'loans', 'clerks', 'the counting table'], [/Foundry|Steel|Engineer/, 'steel and engines', 'founders', 'the works'], [/Rail/, 'rail carriage', 'railway crews', 'the line']];
function firmStory(c) {
  const h = c.s.head, sub = c.s.sub ?? '', firm = c.world.firms?.get?.(c.s.firm), name = firm?.name ?? h.split(/ (?:opens|passes|closes|faces|adopts|goes|buys)\b/)[0].replace(/^Workers at | walk out$/g, '');
  const [, goods, hands, place] = TRADE.find(t => t[0].test(name)) ?? [0, 'goods', 'workers', 'the works'], town = firm?.townName ?? c.T?.name ?? 'town';
  let m;
  if ((m = h.match(/^Workers at .+ walk out$/))) {
    const n = sub.match(/^(\d+)/)?.[1] ?? firm?.staff;
    c.p(`${cap(place)} fell quiet at ${name} this year when ${n} workers walked out. Their demand is simple: better pay.`);
    c.p(`The ${hands} say prices in ${town} have run ahead of wages. {The owners say the firm cannot bear the cost.|The owners have so far refused to meet them at the gate.} {Each idle week means no ${goods} and no earnings for either side.|Customers are already going elsewhere for ${goods}.}`);
    c.p(`{Stoppages like this usually end in a split difference.|Neighbouring workshops are watching; their own hands have noticed.|Families of the strikers are being helped by neighbours, for now.}`);
  } else if (/opens a branch in (.+)$/.test(h)) {
    const to = h.match(/opens a branch in (.+)$/)[1], n = sub.match(/in (\d+) towns/)?.[1];
    c.p(`${name} is coming to ${to}. The ${town} firm has opened a branch there${n ? `, which puts it in ${n} towns` : ''}.`);
    c.p(`That means ${goods} sold closer to the buyers in ${to}, and {work for some local ${hands}|a new name on the street}. {Those already in the business there will have to sharpen up.|Running two yards is harder than running one: somebody has to be trusted at the far end.}`);
    c.p(`{Expanding firms are the ones that either become great houses or stretch too thin.|The owners say they will judge the venture after its first hard year.|Hiring in ${to} has already begun.|The first loads from the new premises are expected within the season.|Whoever runs the ${to} branch will be a long ride from the owners’ eyes.}`);
  } else if (/ opens in /.test(h)) {
    const founder = sub.match(/^Founded by (.+?) with (.+?) (?:of their own|in capital)/);
    c.p(`${town} has a new business: ${name}. ${founder ? `${founder[1]} has put ${founder[2]} into it` : 'Its founder has put up the capital'}, and means to make a living from ${goods}.`);
    c.p(`${firm ? `The books now show ${firm.staff} ${firm.staff === 1 ? 'worker' : 'workers'} and about ${money(firm.cap)} of capital. ` : ''}{The first year is the dangerous one.|There is no guarantee ${town} wants as much ${goods} as the founder hopes.} {If it lasts, the name may pass to children.|If it fails, the savings go with it.}`);
    const rivals = firm ? [...c.world.firms.values()].filter(x => x.alive && x.sector === firm.sector && x.id !== firm.id).length : 0;
    c.p(rivals ? `${rivals} other ${rivals === 1 ? 'firm is' : 'firms are'} already in the same line of work, so customers will have a choice.` : `No other firm anywhere is doing this yet, which is either an opening or a warning.`);
    c.person();
  } else if (/ passes to /.test(h)) {
    const heir = h.match(/passes to (.+)$/)[1], late = sub.match(/death of (.+)$/)?.[1];
    c.p(`${name} has a new head. ${heir} takes charge${late ? ` following the death of ${late}` : ''}.`);
    c.p(`{The ${hands} have known ${heir} for some time, which is not the same as taking orders.|A firm often changes more in the year after a death than in the ten before it.} ${firm ? `${heir} inherits ${firm.staff} ${firm.staff === 1 ? 'worker' : 'workers'} and about ${money(firm.cap)} in capital.` : ''}`);
    c.p(`{Customers in ${town} want to know one thing: whether the ${goods} will be as good as before.|The first test will be the next hard season, when the old head would have known what to do.|At ${place} work carried on the same morning; the changes, if any, will show later.|Suppliers are calling round to learn whether old promises still hold.}`);
  } else if (/ closes$/.test(h)) {
    const why = sub.match(/closed because (.+?)\./)?.[1], n = sub.match(/(\d+) staff lose/)?.[1];
    c.p(`${name} has shut its doors. ${why ? `The reason: ${why}.` : ''} ${n ? `${n} people are out of work.` : ''}`);
    c.p(`${cap(place)} in ${town} ${/s$/.test(place) ? 'are' : 'is'} still, and {the sign is coming down|creditors have been through the storeroom}. {Buyers of ${goods} will have to look further off.|Former staff are asking round the other workshops.}`);
    c.p(`{It had been part of the town long enough that people gave directions by it.|The owners had hoped one good season would turn it round. It did not come.}`);
  } else if (/goes public$/.test(h)) {
    c.p(`Anyone with savings can now own a piece of ${name}. Shares are being offered in ${town}.`);
    c.p(`The money raised lets the firm grow; in return it must share its profits and answer to new owners. ${sub.match(/valuing the firm at (.+)$/) ? `The offer values it at ${sub.match(/valuing the firm at (.+)$/)[1]}.` : ''}`);
    c.p(`{Those who bought early are hoping ${goods} stay in demand.|The cautious point out that a share can fall as well as rise.}`);
  } else if (/ buys /.test(h)) {
    const bought = h.split(' buys ')[1];
    c.p(`${name} has bought ${bought}. Two names in the ${goods} business are now one.`);
    c.p(`{The buyer gets the premises, the customers and the order book.|Staff at ${bought} were told on a single morning who they now work for.} {Fewer sellers may mean firmer prices.|The new owner promises nothing will change, as new owners do.}`);
    c.p(`{Rivals are counting how large ${name} has grown.|The ${hands} are waiting to see which of them are still needed.}`);
  } else if (/adopts a new production method$/.test(h)) {
    c.p(`${name} has changed the way it makes ${goods}. {The ${hands} have rearranged ${place} and cut out steps that wasted time.|A method tried quietly over the winter is now how everything is done.}`);
    c.p(`The result, the firm says, is better ${goods} for the same labour. {It is not explaining how.|Visitors are no longer let in to look.}`);
    c.p(`Competitors in ${town} and beyond are expected to copy it, so the advantage {may last only a few seasons|is worth whatever can be sold before they do}.`);
  } else if (/faces an inquiry$/.test(h)) {
    c.p(`Customers in ${town} say ${name} has been giving short measure: less ${goods} than they paid for. The firm denies it.`);
    c.p(`{Several buyers have brought what they were sold to be checked.|The complaint spread at market before it ever reached an official.} An inquiry has now been opened.`);
    c.p(`{Whatever the finding, a name for cheating is slow to wash off.|The ${hands} say they only filled what they were told to fill.}`);
  } else return other(c);
  if (!/ opens in /.test(h) && firm?.alive) c.p(`${name} ${firm.branches?.length ? `trades in ${firm.branches.length + 1} towns` : `trades from ${town}`} with ${firm.staff} on the payroll.`);
  c.q('firm'); c.glance(['Year', c.s.year], ['Firm', name], ['Town', town]); if (firm) c.glance(['Trade', cap(goods)], ['Staff', num(firm.staff)]); return null;
}

function market(c) {
  const at = c.s.sub?.match(/at ([\d.]+) points/)?.[1], up = /rises|climbs|up/i.test(c.s.head), firms = [...(c.world.firms?.values?.() ?? [])].filter(f => f.alive).length;
  c.p(`The market index ${up ? 'has climbed' : 'has fallen'}${at ? ` to ${at} points` : ''}, ${up ? 'higher' : 'lower'} than it was three years ago.`);
  c.p(up ? '{Holders of shares are feeling clever.|Money is easier to raise, and several people who had been waiting to start something may stop waiting.} {Old hands note that what climbs can drop.|Lenders are warming to risk.}' : '{Holders of shares are feeling poorer than they did.|Those who borrowed to buy are the most uneasy.} {Firms thinking of growing are likely to wait.|Cautious traders say they saw it coming.}');
  c.p(`The index follows the price of shares in the world’s larger firms${firms ? `, among ${firms} now trading` : ''}. It says nothing about the price of bread.`);
  c.glance(['Year', c.s.year], ['Direction', up ? 'Up' : 'Down']); if (at) c.glance(['Index', at]); return null;
}

/** Anything without a writer of its own: say what happened, then who and where. */
function other(c) {
  c.p(`${c.s.head.replace(/[.!?]$/, '')}. ${c.s.sub ? c.s.sub.replace(/[.!?]?$/, '.') : ''}`);
  if (c.s.text && c.s.text !== c.s.head) c.p(c.s.text);
  c.person(); c.place(); c.q(c.s.kind);
  c.p(`{Word of it is still travelling to the further towns.|People who were there are being asked to tell it again.|What follows from it will be clearer in a year or two.}${c.tell}`);
  c.glance(['Year', c.s.year]); if (c.T) c.glance(['Place', c.T.name]); return null;
}

const WRITERS = {war, peace, disaster, crisis, economy, health, cure, politics, tech, treatise, movement, premiere, prize, festival, cup, census, elder, fashion, trial, firm: firmStory, market};
export function writeArticle(c) { return (WRITERS[c.s.kind] ?? other)(c); }

export function personLine(c, p) {
  const nm = c.sim.full_name(p).split(' of ')[0], fame = p.fame ?? 0, alive = c.sim.people.has(p.id);
  return `{As for ${nm}, the person behind this news is|${nm} is} {known locally as|by trade} ${an(titleFor(p))}${fame >= 60 ? ' and is one of the best-known people in the land' : fame >= 30 ? ' with a growing name' : ''}.${alive ? '' : ' They have since died.'}`;
}
