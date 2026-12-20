// The paper behind the news of a paper: an academic essay on its subject, built from the notes for that subject, what it rests on in the
// discovery tree, the papers already printed in this world, and the country it was written in. `say(salt, list)` picks the same way every
// time for the same story.
import {BASE_NOTES, TECHNIQUE_NOTES, CONTEXT_NOTES} from './world_notes.js';
import {TECH} from './technology.js';
import {FIELDS} from './discoveries.js';

const cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
const low = s => (/^(A|An|The|Every|Each|No|Some|Water|Food|Metal|Stone) /.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const list = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const stop = s => s.replace(/[.]?$/, '.');
const heading = s => s.split(' ').map((w, i) => (i && /^(a|an|and|for|in|of|on|the|to)$/.test(w) ? w : cap(w))).join(' ');

/** Everything known about a subject: a discovery, or "technique for application". */
export function subjectOf(what) {
  if (BASE_NOTES.has(what)) { const [problem, how, limit] = BASE_NOTES.get(what); return {idea: what, use: null, problem, how, limit, needs: [...(TECH.get(what)?.[0] ?? [])]}; }
  const m = what.match(/^(.+?) for (.+)$/i), idea = m?.[1].toLowerCase(), use = m?.[2].toLowerCase();
  if (!m || !TECHNIQUE_NOTES.has(idea) || !CONTEXT_NOTES.has(use)) return null;
  const [how, limit] = TECHNIQUE_NOTES.get(idea), [setting] = CONTEXT_NOTES.get(use);
  let needs = []; for (const [, d] of FIELDS) if (d[1].split('|').includes(idea)) needs = [...d[0]];
  return {idea, use, problem: null, how, limit, setting, needs};
}

/** info: {what, author, country, year, gov, ruler, crafts, adopted, earlier: [{what, who, year}]} -> {title, byline, abstract, sections, references} */
export function composeEssay(info, say) {
  const s = subjectOf(info.what); if (!s) return null;
  const {idea, use, how, limit} = s, {author, country, year, adopted} = info, topic = use ? `${idea} for ${use}` : idea;
  const title = use ? say('t', [`On ${heading(idea)} in ${heading(use)}`, `${heading(idea)} for ${heading(use)}: Method and Cautions`, `Adapting ${heading(idea)} to ${heading(use)}`])
    : adopted ? say('t', [`Bringing ${heading(idea)} to ${country}`, `${heading(idea)} in ${country}: An Account of Its Adoption`])
      : say('t', [`On ${heading(idea)}`, `An Inquiry into ${heading(idea)}`, `${heading(idea)}: A First Account`]);
  const abstract = `${say('a', ['This paper examines', 'This essay sets out', 'The following is an account of'])} ${topic}${use ? `, where ${s.setting}` : ''}. `
    + `${say('b', ['I argue that', 'My claim is that', 'I shall maintain that'])} ${use ? `the method is sound but must be fitted to the place, and that copying it unaltered is the commonest cause of failure`
      : adopted ? `it can be established in ${country} provided we learn from those who had it first and do not pretend to have invented it` : `it answers a real want, though not every want its admirers suppose`}. `
    + `${say('c', ['Its limits are stated as plainly as its merits.', 'Objections are considered before the conclusion.', 'I end with what remains unknown.'])}`;
  const problem = use
    ? [`In ${use}, ${s.setting}. ${say('d', ['General advice written for other places does not reckon with this.', 'This single fact governs everything that follows.', 'Any method that ignores it will not survive a year.'])}`,
      `The notion of ${idea} is not new. ${say('e', ['What has been missing is a statement of how it should be done here.', 'What is new is the attempt to say exactly what it requires in this setting.'])}`]
    : [`${stop(s.problem)} ${say('d', ['So long as this was accepted as the nature of things, nobody looked for a remedy.', 'Every household has met this difficulty, and most have merely put up with it.', 'It is the difficulty from which the whole inquiry proceeds.'])}`];
  const method = [`${say('f', ['The principle is simple to state.', 'The substance of the matter is this.', 'In its essentials the method is as follows.'])} ${stop(how)}`,
    use ? `Applied where ${s.setting}, this means deciding in advance who is responsible, how often the work is looked over and what sign will show that it has failed. ${say('g', ['I recommend that all three be written down.', 'None of the three can be left to habit.'])}`
      : say('g', ['Simple as it sounds, it was not obvious, and the early attempts failed for want of patience in the details.', 'The difficulty lies less in grasping the principle than in carrying it out the same way every time.', 'A reader may test this with modest means, and I urge them to do so before taking my word.'])];
  const earlier = info.earlier ?? [];
  const before = [s.needs.length ? `The study of ${idea} does not stand alone. It rests on ${list(s.needs)}, without which ${say('h', ['the work could not begin', 'it would remain a wish', 'none of what follows would be possible'])}.`
    : `I can name no earlier art on which ${idea} rests. ${say('h', ['It grew directly from daily necessity.', 'It is one of the roots from which other arts grow.'])}`];
  if (earlier.length) before.push(`${say('i', ['I am indebted here to earlier writers', 'Others have prepared the ground', 'The reader should know what has already been shown'])}: ${list(earlier.map(e => `${e.who} on ${e.what} (year ${e.year})`))}.`);
  const where = [adopted ? `We did not invent ${idea}; ${country} learned of it from elsewhere. ${say('j', ['The first trials copied the foreign practice exactly and were disappointing; the second adjusted it to local materials and succeeded.', 'Those who had seen it abroad disagreed about the details, and we were obliged to settle them by experiment.', 'What was brought was the principle. The habits that make it work had to be learned here.'])}`
    : `The work was carried out in ${country}${info.ruler ? `, under the rule of ${info.ruler}` : ''}. ${say('j', ['Early trials were small, so that a failure would cost little.', 'I compared places where it was tried with places where it was not.', 'I have set down the failures along with the successes, since they taught more.'])}`];
  if (info.crafts) where.push(`${country} had ${info.crafts} foundational ${info.crafts === 1 ? 'craft' : 'crafts'} to draw upon when this was written.`);
  const objections = [`${say('k', ['The first objection is a serious one.', 'It would be dishonest to stop here.', 'Against all this stands a difficulty I cannot remove.'])} ${stop(limit)}`,
    say('l', [`Those who dismiss ${idea} on this account would, I think, have to dismiss most useful things. The fault is a reason for care, not for refusal.`, `I have no remedy for this that I trust. I name it so that the next writer may find one.`, `The partial answer is to assign the watching of it to one named person, since what belongs to everyone is looked after by no one.`])];
  const end = [`${say('m', ['In conclusion,', 'To sum up,', 'I conclude that'])} ${use ? `there is a place for ${idea} in ${use}, on the condition that the arrangement is reviewed after its first full year` : adopted ? `${country} should adopt ${idea} and teach its limits alongside it` : `what has been learned about ${idea} should be taught, limits included`}. ${say('n', ['Further trials by other hands are needed.', 'I invite correction.', 'What it will lead to I will not guess.', 'The question of who should pay for it I leave to those who govern.'])}`];
  const references = [...earlier.map(e => `${e.who}. “On ${heading(e.what)}.” Year ${e.year}.`), ...(s.needs.length && !earlier.length ? [`The established practice of ${list(s.needs)}, author unrecorded.`] : []), `The author’s own notes and trials, ${country}, years ${Math.max(0, year - 3)}–${year}.`];
  return {title, byline: `${author}, ${country}, year ${year}`, abstract,
    sections: [{h: 'The problem', p: problem}, {h: use ? 'The method and its setting' : 'The principle', p: method}, {h: 'Earlier work', p: before}, {h: adopted ? 'Adoption' : 'Trials', p: where}, {h: 'Objections and limits', p: objections}, {h: 'Conclusion', p: end}], references};
}
