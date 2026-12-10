// Person mode on screen: the page for the person you are playing, and their marker on the map.
// Everything shown comes from snap.player (built in the worker by sim/life_player.js); nothing here changes the world.
// The person has a header (who, and the numbers that matter), a season bar, and ten pages, each going deeper into one part of a life.
const SEASON_ICONS = ['🌱', '☀️', '🍂', '❄️'];
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
import {goalsTab, perksPanel, wealthTab, peopleTab} from './depth.js';
import {bizTab, newsTab, feed} from './world.js';
import {coins, count, signed, ordinal, xl} from '../util.js';

export const TABS = [['overview', 'Overview'], ['routine', 'Routine'], ['character', 'Character'], ['goals', 'Goals'], ['wealth', 'Wealth'], ['business', 'Business'], ['people', 'People'], ['place', 'Place'], ['news', 'News'], ['journal', 'Journal']];
let main = 'overview'; // which page of the person's life is open
export const setMain = m => { main = TABS.some(t => t[0] === m) ? m : 'overview'; };
let tab = 'journal'; // on the Journal page: the season journal or the stitched life story
export const setTab = t => { tab = t; };

/** How each of a person's numbers reads: always a number with its unit. */
export const STAT_TEXT = {
  health: n => `${n}%`, wealth: n => coins(n), fame: n => `${n} fame`, skill: n => `${n} skill`, knowledge: n => `${n} knowledge`,
  connections: n => `${n} ${n === 1 ? 'contact' : 'contacts'}`, honor: n => `${signed(n)} honor`
};
const STAT_NOTE = {health: 'How well your body is holding up', wealth: 'Money in hand', fame: 'How widely you are known', skill: 'How good you are at your work', knowledge: 'What you have learned', connections: 'People who would take your call', honor: 'How others judge your word'};
const initials = name => name.split(/\s+/).filter(w => /^\p{L}/u.test(w) && w !== 'of').slice(0, 2).map(w => w[0]).join('').toUpperCase();
const lifeLines = (lines, esc, big = false) => `<ol class="life-lines ${big ? 'big' : ''}">${(lines || []).map(l => `<li><b>Year ${l.year}</b><span>${esc(l.text)}</span></li>`).join('')}</ol>`;
const seasonLines = (log, esc, big = false) => `<ol class="life-lines ${big ? 'big' : ''}">${log.map(l => `<li><b>${esc(SEASONS[l.season])} ${l.year}</b><span>${esc(l.text)}</span></li>`).join('')}</ol>`;
const fact = (label, value, note = '', col = '') => `<div class="pm-fact" ${col ? `style="--c:${col}"` : ''}><span>${label}</span><b>${value}</b>${note ? `<small>${note}</small>` : ''}</div>`;
const bar = (pct, cls = '') => `<div class="pm-track ${cls}"><i style="width:${Math.max(2, Math.min(100, pct))}%"></i></div>`;

/** h: { esc, num, tag, stat, icon, cc, progressBar, world, panel } */
export function playerPanel(v, h) {
  const { esc, tag, icon, cc, panel } = h;
  if (!v) return '<div class="empty">Nobody is being played. Open a person and choose “Play as this person”.</div>';
  const col = cc(v.country?.id), head = (eyebrow, title, tags, right = '') => `<header class="pm-head" style="--c:${col}"><span class="avatar xl" style="--c:${col}">${esc(initials(v.name))}</span><div><span class="eyebrow">${eyebrow}</span><h2>${esc(title)}</h2><div class="tags">${tags}</div></div><div class="pm-head-actions">${right}</div></header>`;
  const stop = `<button class="soft" data-play-stop>Stop playing</button>`;
  const gen = v.gen > 1 ? tag(`${ordinal(v.gen)} generation`, '#0d9488') : '';
  const standing = s => `${s.rank} · ${count(s.score, 'point')}`;
  const heirCard = k => {
    const g = k.gets, li = [g.wealth ? `<li class="ok">+${coins(g.wealth)}${g.already ? ` (on top of ${coins(g.already)} already shared out)` : ''}</li>` : '', g.fame ? `<li class="ok">+${g.fame} fame</li>` : '', g.office ? `<li class="${g.office.ok ? 'ok' : 'no'}">${esc(g.office.text)}</li>` : ''].join('');
    return `<div class="heir"><span class="avatar" style="--c:${col}">${esc(initials(k.name))}</span><div class="heir-main"><div class="heir-top"><b>${xl('person', k.id, k.name)}</b>${tag(k.relation, '#0d9488')}${tag(standing(k.standing), '#8b5cf6')}</div><small>${k.age} years old · ${esc(k.role || k.job)} · ${esc(k.place)}, ${esc(k.country)} · ${coins(k.wealth, 1)} · ${Math.round(k.fame)} fame</small><p class="muted">${esc(k.summary)}</p><ul class="heir-gets">${li || '<li>No inheritance.</li>'}</ul></div><button class="primary" data-play-heir="${k.id}">Continue as them</button></div>`;
  };
  if (!v.alive) return `<section class="pm">${head('YOU DIED', v.name, `${tag(`Died in year ${v.died ?? ''}, aged ${v.age}`, '#64748b')}${v.cause ? tag(v.cause, '#ef4444') : ''}${v.standing ? tag(standing(v.standing), '#8b5cf6') : ''}`, stop)}
    <div class="pm-grid"><section class="panel wide"><div class="panel-head"><div><h2>Your life</h2><p>${esc(v.summary)}</p></div></div><div class="pad">${lifeLines(v.lines, esc)}</div></section>
    <section class="panel wide"><div class="panel-head"><div><h2>Who carries on?</h2><p>${v.heirs?.length ? 'Your living family, closest first. Each heir inherits part of your money and fame, and an office only where the government lets it be inherited.' : 'No family is left to carry on.'}</p></div></div><div class="pad">${v.heirs?.length ? `<div class="heirs">${v.heirs.map(heirCard).join('')}</div>` : `<p class="muted">Your line has ended. Someone living will be chosen at random.</p><div class="actions"><button class="primary" data-play-random>${icon('users')} Play as someone at random</button></div>`}</div></section></div></section>`;

  const cap = s => String(s ?? '').charAt(0).toUpperCase() + String(s ?? '').slice(1);
  const first = esc(v.name.split(' ')[0]), cur = v.focuses.find(f => f.id === v.focus);
  const hurt = [v.health.infection ? tag(`Ill with ${v.health.infection}`, '#ef4444') : '', v.health.woundedUntil ? tag(`Wounded until year ${v.health.woundedUntil}`, '#f59e0b') : ''].join('');
  const last = v.log[0], queued = v.queued ? (v.oneoffs.find(a => a.id === v.queued.act && (a.arg == null || a.arg === v.queued.arg))?.label ?? v.queued.act) : '';
  const pips = [0, 1, 2, 3].map(i => `<span class="pm-pip ${v.next.season > i ? 'done' : ''} ${v.next.season === i ? 'now' : ''}" title="${SEASONS[i]}">${SEASON_ICONS[i]}</span>`).join('');
  const st = id => v.stats.find(s => s.id === id);
  const line = (to, label, text, pct = null) => `<button class="pm-line" data-pm-main="${to}"><span><small>${label}</small><b>${esc(text)}</b></span>${pct == null ? '' : `<span class="pm-line-bar">${bar(pct, 'thin')}<small>${Math.round(pct)}% done</small></span>`}<em>›</em></button>`;
  const w = v.world;
  const warn = [...w.wars.map(x => tag(`At war with ${x}`, '#dc2626')), ...w.conditions.map(x => tag(x, '#64748b'))].join('') || '<span class="muted">All quiet.</span>';

  // ---------- the pages
  const pages = {
    overview() {
      const a = v.depth.ambition.current, pr = v.depth.proj.current, b = v.biz;
      const lines = [
        a ? line('goals', 'Ambition', a.label, a.progress) : line('goals', 'Ambition', 'None yet: choose a goal for your life'),
        pr ? line('goals', 'Undertaking', pr.label, (pr.total - pr.left) / pr.total * 100) : '',
        b.post ? line('business', 'Career', `${b.post.rank} at ${b.post.name}, paid ${coins(b.post.pay)} a year`) : '',
        b.mine.length ? line('business', 'Your firms', b.mine.map(f => f.name).join(', ')) : '',
        v.depth.holdings.owned.length ? line('wealth', 'Property', v.depth.holdings.owned.map(x => x.label.replace(/^An? /, '')).join(', ')) : ''
      ].join('');
      return `<div class="pm-two"><div class="pm-stack">
        ${panel('Where you stand', `${first}, ${v.age} years old: ${esc(v.role || v.title || v.job)} in ${esc(v.home.name)}.`, `<div class="pad"><div class="pm-facts">${fact('Money', coins(v.wealth), esc(st('wealth').note))}${fact('Fame', STAT_TEXT.fame(Math.round(v.fame)), esc(st('fame').note))}${fact('Health', STAT_TEXT.health(st('health').value), esc(st('health').note))}${fact('Skill', STAT_TEXT.skill(st('skill').value), esc(st('skill').note))}${fact('Contacts', STAT_TEXT.connections(st('connections').value), esc(st('connections').note))}${fact('Honor', STAT_TEXT.honor(st('honor').value), esc(st('honor').note))}</div></div>`)}
        ${panel('What you are working on', 'Click any of these to go deeper.', `<div class="pad"><div class="pm-lines">${lines}</div></div>`)}
        ${panel('Recent seasons', '', `<div class="pad">${v.log.length ? seasonLines(v.log.slice(0, 6), esc) : '<p class="muted">Nothing yet. Press “Live one season”.</p>'}<button class="link" data-pm-main="journal">Full journal ›</button></div>`)}
      </div><div class="pm-stack">
        ${panel('In the news', `Your town, ${esc(v.home.name)}, first.`, `<div class="pad">${feed(h.world, h, {town: v.home.id, limit: 6})}<button class="link" data-pm-main="news">All news ›</button></div>`)}
        ${panel(esc(v.home.name), `${esc(cap(w.government) || 'No government')} in ${esc(v.country.name)}`, `<div class="pad"><div class="pm-facts two">${fact('Food stores', `${Math.round(w.food)}%`)}${fact('Stability', `${Math.round(w.stability)}%`)}</div><div class="tags">${warn}</div><button class="link" data-pm-main="place">The town and its neighbours ›</button></div>`)}
      </div></div>`;
    },

    routine() {
      const moves = v.oneoffs.filter(a => a.id !== 'move');
      const focusCard = f => `<button class="pm-focus ${f.id === v.focus ? 'on' : ''}" data-focus="${esc(f.id)}" ${f.enabled ? '' : 'disabled'} aria-pressed="${f.id === v.focus}"><b>${esc(f.label)}</b><small>${esc(f.enabled ? f.hint : f.why)}</small></button>`;
      const groups = [...new Set(v.focuses.map(f => f.group))].map(g => `<div class="pm-group"><h3>${esc(g)}</h3><div class="pm-focuses">${v.focuses.filter(f => f.group === g).map(focusCard).join('')}</div></div>`).join('');
      const oneoff = a => {
        const sel = a.options ? `<select id="queue-arg-${esc(a.id)}">${a.options.map(o => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('')}</select>` : '';
        return `<div class="pm-act ${a.enabled ? '' : 'off'}"><div><b>${esc(a.label)}</b><small>${esc(a.enabled ? a.hint : a.why || a.hint)}</small>${sel}</div><button class="soft" data-queue="${esc(a.id)}" ${a.arg ? `data-queue-arg="${esc(a.arg)}"` : ''} ${a.enabled ? '' : 'disabled'}>Do this</button></div>`;
      };
      return `${panel('How you spend your seasons', `Pick one and ${first} keeps doing it while time runs. Change it whenever you like; it costs nothing.`, `<div class="pad">${groups}</div>`)}
        ${moves.length ? panel('Make a change', 'Done at the start of the next season, in place of your usual routine.', `<div class="pad"><div class="pm-acts">${moves.map(oneoff).join('')}</div></div>`) : ''}`;
    },

    character() {
      const rows = v.stats.map(s => { const lo = s.min ?? 0, pct = s.max == null ? null : Math.max(0, Math.min(100, ((s.value - lo) / (s.max - lo)) * 100));
        return `<div class="pm-stat"><span>${esc(s.label)}</span>${pct == null ? '<i class="none"></i>' : `<div class="pm-track ${s.min != null ? 'mid' : ''}"><i style="width:${pct}%"></i></div>`}<b>${STAT_TEXT[s.id](s.value)}</b><small>${esc(s.note ?? '')}. ${STAT_NOTE[s.id]}.</small></div>`; }).join('');
      const traits = v.depth.traits.length ? `<div class="pm-picks">${v.depth.traits.map(x => `<div class="pm-pick"><div><b>${esc(x.label)}</b><small>${esc(x.text)}</small></div></div>`).join('')}</div>` : '<p class="muted">No defining traits yet. They come from what you do: ambitions fulfilled, hard choices, long habits.</p>';
      const sick = v.health.infection ? `Ill with ${esc(v.health.infection)}. Rest and a healer help.` : v.health.woundedUntil ? `Wounded, and healing until year ${v.health.woundedUntil}.` : 'No illness or wounds.';
      const cr = v.careers, rowsC = cr.rows.map(r => `<div class="pm-pick ${r.enabled || r.current ? '' : 'off'}"><div><b>${esc(r.label)}${r.current ? ' (your line of work)' : ''}</b><small>${esc(r.blurb)}${r.why ? ` You are not ready yet: it ${esc(r.why)}.` : ''}</small></div>${r.current ? '' : `<button class="soft" data-queue="tradeup" data-queue-arg="${esc(r.id)}" ${r.enabled ? '' : 'disabled'}>Take up</button>`}</div>`).join('');
      const careerBody = cr.rows.length ? `<div class="pm-picks">${rowsC}</div>${cr.canGoBack ? `<div class="actions"><button class="soft" data-queue="tradeup" data-queue-arg="plain">Go back to plain ${esc(cr.job)}</button></div>` : ''}` : `<p class="muted">A ${esc(cr.job)} has no specific lines of work. Change job first (on the Routine page) to open them: merchants can become businessmen, bankers, shopkeepers, investors or ship captains; artisans, engineers; scholars, journalists or lawyers; farmers, landowners.</p>`;
      return `${panel('Line of work', `You are a ${esc(cr.title)}. Taking one up is done at the start of the next season.`, `<div class="pad">${careerBody}</div>`)}
        ${panel('Abilities', `${esc(v.lineage)} family. These grow with what you do and shape how it turns out.`, `<div class="pad"><div class="pm-stats">${rows}</div></div>`)}
        ${panel('Traits', 'What your life has made of you.', `<div class="pad">${traits}</div>`)}
        ${panel('Health', `${v.age} years old.`, `<div class="pad"><div class="pm-pick"><div><b>${esc(st('health').note)}: ${v.health.value}%</b><small>${sick}</small>${bar(v.health.value)}</div></div></div>`)}
        ${perksPanel(v, h)}`;
    },

    place() {
      const moveAct = v.oneoffs.find(a => a.id === 'move');
      const town = t => `<div class="pm-town"><span class="flag-dot sm" style="--c:${cc(t.country)}">${esc(t.name.charAt(0))}</span><div><b>${xl('settlement', t.id, t.name)}</b><small>${xl('country', t.country, t.countryName)}${t.home ? '' : ' (abroad)'} · ${count(t.distance, 'tile')} away · ${count(t.population, 'person', 'people')}</small></div><button class="soft" data-queue="move" data-queue-arg="${t.id}" ${moveAct?.enabled === false ? 'disabled' : ''}>Move here</button></div>`;
      const firms = (h.world?.firms ?? []).filter(f => f.alive && f.town === v.home.id);
      return `<div class="pm-two"><div class="pm-stack">
        ${panel(esc(v.home.name), `${esc(cap(w.government) || 'No government')} in ${esc(v.country.name)}`, `<div class="pad"><div class="pm-facts">${fact('Food stores', `${Math.round(w.food)}%`, 'Of what the country needs')}${fact('Stability', `${Math.round(w.stability)}%`, 'How settled the country is')}${fact('Ruler', esc(w.ruler || 'Nobody'))}</div><div class="tags">${warn}</div><button class="link" data-focus-settlement="${v.home.id}">${icon('map')} Show on the map</button></div>`)}
        ${panel('Firms in town', `${count(firms.length, 'firm')} trading here.`, `<div class="pad"><div class="pm-picks">${firms.map(f => `<div class="pm-pick"><div><b>${xl('firm', f.id, f.name)}</b><small>${esc(f.kind)} · ${count(f.staff, 'employee')} · worth ${coins(f.worth)}</small></div></div>`).join('') || '<p class="muted">No firm trades here yet. You could found the first.</p>'}</div></div>`)}
      </div><div class="pm-stack">
        ${panel('Move somewhere else', 'Done at the start of the next season. Crossing a border makes you a citizen there.', `<div class="pad"><div class="pm-towns">${v.nearby.map(town).join('') || '<p class="muted">Nowhere else to go.</p>'}</div></div>`)}
        ${panel('Local news', `From ${esc(v.home.name)}.`, `<div class="pad">${feed(h.world, h, {town: v.home.id, only: true, limit: 6})}</div>`)}
      </div></div>`;
    },

    journal() {
      const tabs = [['journal', 'Season by season'], ['story', 'Life story']].map(([id, label]) => `<button class="${tab === id ? 'on' : ''}" data-pm-tab="${id}">${label}</button>`).join('');
      const journal = v.log.length ? seasonLines(v.log, esc, true) : '<p class="muted">Nothing yet. Press Play, or live one season.</p>';
      return `<section class="panel"><div class="panel-head"><div class="pm-tabs" role="tablist">${tabs}</div><p>${esc(v.summary)}</p></div><div class="pad">${tab === 'story' ? lifeLines(v.lines, esc, true) : journal}</div></section>`;
    }
  };
  const body = main === 'goals' ? goalsTab(v, h) : main === 'wealth' ? wealthTab(v, h) : main === 'business' ? bizTab(v, h) : main === 'people' ? peopleTab(v, h) : main === 'news' ? newsTab(v, h.world, h) : (pages[main] ?? pages.overview)();
  const nav = `<nav class="pm-nav" role="tablist">${TABS.map(([id, label]) => `<button class="${main === id ? 'on' : ''}" data-pm-main="${id}" role="tab" aria-selected="${main === id}">${label}${id === 'goals' && v.depth.perks.points ? `<em title="Perk points to spend">${v.depth.perks.points}</em>` : ''}</button>`).join('')}</nav>`;
  const strip = `<div class="pm-strip">${fact('Money', coins(v.wealth))}${fact('Fame', STAT_TEXT.fame(Math.round(v.fame)))}${fact('Health', STAT_TEXT.health(v.health.value))}${fact('Standing', esc(v.standing.rank), count(v.standing.score, 'point'))}</div>`;
  return `<section class="pm">
    ${head('YOU ARE PLAYING', v.name, `${tag(cap(v.role || v.title || v.job), col)}${tag(`${v.age} years old`, '#64748b')}${tag(`${v.home.name}, ${v.country.name}`, col)}${v.overlay ? tag('Own story', '#64748b') : ''}${gen}${hurt}`, stop)}
    <div class="pm-season"><div class="pm-clock"><span class="pm-yr">Year ${v.next.year}</span><b>${esc(v.next.name)}</b></div><div class="pm-pips">${pips}</div>
      <div class="pm-now"><small>${last ? `Last season · ${esc(SEASONS[last.season])} ${last.year}` : 'A new life'}</small><p>${last ? esc(last.text) : `${first} is about to begin.`}</p>
        <small>${queued ? `Next season: <b>${esc(queued)}</b> <button class="link" data-queue-clear>Cancel</button>` : `${first} will ${esc((cur?.label ?? 'carry on').toLowerCase())}.`}</small></div>
      <button class="primary" data-play-next>Live one season</button></div>
    ${main === 'overview' ? '' : strip}${nav}
    <div class="pm-page" data-page="${main}">${body}</div></section>`;
}

const KIND_STYLE = { windfall: ['coins', '#16a34a'], thieves: ['hammer', '#64748b'], festival: ['star', '#f59e0b'], apprentice: ['user', '#0d9488'], friend: ['users', '#3b82f6'], scandal: ['list', '#be123c'], commission: ['hammer', '#b45309'], courtship: ['star', '#ec4899'], bribe: ['coins', '#7c3aed'], war: ['swords', '#dc2626'], plague: ['pulse', '#ec4899'], famine: ['coins', '#b45309'], settlers: ['compass', '#0d9488'], office: ['flag', '#8b5cf6'], rival: ['star', '#f59e0b'] };

/** The pop-up for a life choice. Play stays paused until one option is picked. h: { esc, icon } */
export function choiceHtml(ch, h) {
  const { esc, icon } = h, [ic, kcol] = KIND_STYLE[ch.kind] || ['star', '#5b5bf0'], col = ch.color || kcol;
  return `<div class="choice-card" style="--c:${col}"><header class="choice-head"><span class="avatar xl sq" style="--c:${col}">${icon(ic)}</span><div><span class="eyebrow">${esc((ch.categoryLabel || 'A').toUpperCase())} DECISION · ${['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'][ch.season]} ${ch.year}</span><h2>${esc(ch.title)}</h2></div></header>
    <p class="choice-text">${esc(ch.text)}</p>
    <div class="choice-opts">${ch.options.map(o => `<button class="choice-opt" data-choice="${esc(o.id)}" ${o.enabled ? '' : 'disabled'}><b>${esc(o.label)}</b><small>${esc(o.enabled ? o.hint : o.why)}</small></button>`).join('')}</div>
    ${ch.options.some(o => o.needsFlow) && !ch.flow ? `<div class="choice-switch"><span>Some of these change the real world, so they need “People shape the world”.</span><button class="soft" data-run="life flow on">Turn it on</button></div>` : ""}<p class="muted choice-foot">Time is paused until you decide, then it carries on.</p></div>`;
}

/** A ring on the map around the person you are playing. */
export class PlayerMarker {
  constructor() { this.at = null; this.name = ''; }
  update(snap, map) {
    const v = snap?.player;
    this.at = v && v.alive && v.home.gx != null ? { x: (v.home.gx + 0.5) * map.cw, y: (v.home.gy + 0.5) * map.ch } : null;
    this.name = v?.name ?? '';
  }
  live() { return false; }
  hit() { return null; }
  draw(ctx, now, map) {
    if (!this.at) return;
    const r = 9 / map.css, { x, y } = this.at;
    ctx.save();
    ctx.strokeStyle = '#facc15'; ctx.fillStyle = 'rgba(250,204,21,.22)'; ctx.lineWidth = 2.6 / map.css;
    ctx.beginPath(); ctx.arc(x, y, r * 1.5, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#7c5a00'; ctx.lineWidth = 1.6 / map.css;
    ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}
