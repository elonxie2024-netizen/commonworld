// Situations that belong to a line of work: the farmer's buyer at the gate, the healer's patient who cannot pay, the lawyer's client you
// suspect, the captain's storm warning. Each is a pop-up with three real ways to answer it, and the answer pays off, or does not,
// by what you have (skill, knowledge, contacts, luck, money). They come on their own now and then, and you can go looking for one with
// "Look for an opportunity". The person's own story only: outcomes use the same hash dice as the rest of the life layer.
import {mods} from './life_traits.js';
import {money} from './units.js';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const CATEGORY = {scene: 'career'};
export const COOLDOWN = {scene: 2};
export const STYLE = {scene: ['hammer', '#b45309']};
export const EFFECT = {};

/** o(id, label, hint, {c: cost in coins, s: the stat that helps, p: base chance of the good outcome, w: [coins, fame, text, {stat gains}], l: [the same, if it goes badly]}) */
const o = (id, label, hint, cfg) => ({id, label, hint, ...cfg});
const S = (who, id, title, text, ...opts) => ({who, id, title, text, opts});

export const SCENES = [
  // ---- the eleven jobs
  S('farmer', 'dry', 'A dry spring', 'The rain has not come and the young crop is wilting. Your neighbours are arguing over the stream.',
    o('carry', 'Carry water to the fields by hand', 'Back-breaking, but dependable.', {s: 'skill', p: 0.7, w: [5, 0.2, 'You hauled water every evening, and the crop held.'], l: [-1, 0, 'You hauled water until you were sick, and lost a third of the crop anyway.']}),
    o('ditch', 'Dig a channel from the stream', 'Costs 3 coins and some goodwill.', {c: 3, s: 'connections', p: 0.65, w: [10, 0.5, 'Your channel worked, and the neighbours came to ask for a share.', {connections: 1}], l: [-2, -0.5, 'Your channel angered the neighbours who had been using the stream.']}),
    o('wait', 'Wait and hope', 'No effort and no cost, but no control.', {p: 0.4, w: [8, 0, 'The rain came late, but it came.'], l: [-6, 0, 'The rain never came, and the harvest was thin.']})),
  S('farmer', 'buyer', 'A buyer at the gate', 'A dealer from town offers a low price for your whole harvest, today, in coin.',
    o('sell', 'Sell it all at his price', 'Safe money now.', {p: 1, w: [4, 0, 'You took the dealer’s coin. It was not much, but it was certain.']}),
    o('market', 'Take it to market yourself', 'More if it sells; the trip costs a day.', {s: 'connections', p: 0.6, w: [9, 0.3, 'You sold at the market for a good deal more than he offered.'], l: [1, 0, 'Prices were poor at the market, and you earned barely more than he offered.']}),
    o('hold', 'Hold it back until prices rise', 'Patience may pay. Or the rats may.', {s: 'knowledge', p: 0.45, w: [11, 0, 'Prices rose in winter, and you sold at the top.'], l: [-3, 0, 'Rats and damp ate into the store before prices rose.']})),
  S('laborer', 'overtime', 'The foreman wants more', 'The foreman says there is a deadline, and the gang will work late all week for the same pay.',
    o('work', 'Work the extra hours', 'A friend to the foreman, a tired back.', {p: 1, w: [2, 0, 'You worked late all week. The foreman remembered it.', {connections: 1}]}),
    o('pay', 'Ask for extra pay', 'He may agree, or he may remember it.', {s: 'connections', p: 0.5, w: [5, 0.2, 'The foreman agreed to a little extra for the week.'], l: [-1, -0.3, 'The foreman said no, and gave you the worst jobs.']}),
    o('gang', 'Rally the gang to refuse', 'It could win everyone a raise, or get you dismissed.', {s: 'connections', p: 0.4, w: [6, 1, 'The whole gang refused together, and the foreman gave way.', {connections: 2, honor: 1}], l: [-5, -1, 'The foreman dismissed you for stirring up trouble. It was a hard few weeks.']})),
  S('laborer', 'danger', 'A dangerous job', 'A job needs doing on a rotten scaffold. They will pay double.',
    o('take', 'Take it', 'Good pay, real danger.', {s: 'skill', p: 0.8, w: [9, 0.3, 'You did the job and took double pay.'], l: [-3, 0, 'The scaffold gave way, and a bad fall cost you weeks of work.']}),
    o('tools', 'Ask for proper tools first', 'Slower, safer, a bit awkward.', {s: 'connections', p: 0.6, w: [5, 0.2, 'They found you ropes and a better plank, and you did the job safely.'], l: [0, 0, 'They would not wait and gave the job to someone else.']}),
    o('refuse', 'Refuse', 'Nothing gained, nothing lost.', {p: 1, w: [0, 0, 'You said no. Someone else took it.']})),
  S('artisan', 'commission', 'A commission from the rich', 'A wealthy family wants something fine and quick. They have a reputation for not paying on time.',
    o('take', 'Take it and do your best', 'Pride in the work, and a fee if they pay.', {s: 'skill', p: 0.65, w: [12, 1.2, 'They loved the work and paid in full.', {skill: 1.5}], l: [-3, 0, 'They found fault and paid you half.']}),
    o('deposit', 'Take it, but ask for half in advance', 'Safer, and it may cost you the job.', {s: 'connections', p: 0.6, w: [9, 0.6, 'They paid the deposit, and the rest on time.'], l: [0, 0, 'They took offence and went to another maker.']}),
    o('decline', 'Decline politely', 'Keep your time for steadier customers.', {p: 1, w: [1, 0, 'You turned them down and spent the week on your regular orders.']})),
  S('artisan', 'method', 'A new way of doing it', 'You have heard of a new way to make your goods in half the time. It would mean unlearning your habits.',
    o('learn', 'Learn it properly', 'Costs 4 coins and time.', {c: 4, s: 'knowledge', p: 0.75, w: [8, 0.5, 'The new method was as good as they said. You work faster now.', {skill: 2}], l: [-1, 0, 'The new method did not suit your materials, and you went back to the old one.']}),
    o('copy', 'Copy a bit of it', 'Cheap, and half-done.', {s: 'skill', p: 0.55, w: [4, 0, 'Your own version of it saves you a little time.', {skill: 0.8}], l: [-1, 0, 'Your half-copy came out worse than either method.']}),
    o('ignore', 'Stay with what you know', 'Nothing risked, nothing gained.', {p: 1, w: [0, 0, 'You stayed with your own way of working.']})),
  S('merchant', 'cargo', 'A bargain cargo', 'A carter is desperate to sell a load of goods at half their value, no questions asked.',
    o('buy', 'Buy it all', 'Costs 8 coins. It may be a real bargain.', {c: 8, s: 'knowledge', p: 0.65, w: [20, 0.3, 'The goods were sound, and you sold them on at nearly double.'], l: [-2, -0.3, 'The goods were not what they seemed, and you could hardly give them away.']}),
    o('haggle', 'Haggle for a smaller share', 'Less risk, less profit.', {s: 'connections', p: 0.7, w: [8, 0, 'You bought a small lot cheap and sold it at a good profit.'], l: [0, 0, 'The carter would not split the load, and you went home empty-handed.']}),
    o('pass', 'Pass', 'Something about it feels wrong.', {p: 1, w: [0, 0.2, 'You passed on the cargo. Later you heard it was stolen.']})),
  S('merchant', 'venture', 'A partner proposes a venture', 'A trader you half-know wants to share the cost of a trip to a distant market.',
    o('join', 'Go in with them', 'Costs 10 coins. Half the cost, half the profit.', {c: 10, s: 'connections', p: 0.6, w: [24, 0.5, 'The trip was a success, and you split a handsome profit.', {connections: 1.5}], l: [-4, -0.3, 'The trip ran into trouble, and the profit never came.']}),
    o('alone', 'Make the trip on your own', 'Costs 12 coins. All of the risk and all of the reward.', {c: 12, s: 'skill', p: 0.5, w: [30, 0.8, 'You made the trip alone and kept every coin of the profit.'], l: [-5, 0, 'The trip failed, and you carried the whole loss.']}),
    o('decline', 'Decline', 'Safe.', {p: 1, w: [0, 0, 'You turned the venture down.']})),
  S('healer', 'poor', 'A patient who cannot pay', 'A mother brings in a sick child. She has nothing but a promise.',
    o('free', 'Treat the child for nothing', 'Costs you the fee.', {s: 'skill', p: 0.85, w: [0, 1.5, 'The child recovered. The whole street has heard what you did.', {honor: 2, connections: 1}], l: [0, 0.5, 'You did all you could, but the child did not recover. The mother thanked you anyway.', {honor: 1}]}),
    o('some', 'Ask for what she can give', 'A little back, a little respect lost.', {p: 0.9, w: [2, 0.3, 'She paid in eggs and a few coins, and the child recovered.'], l: [1, -0.2, 'She paid what she could, and the child grew worse.']}),
    o('turn', 'Send her away', 'Cheap, but it will be remembered.', {p: 1, w: [0, -1.5, 'You turned her away. Her neighbours remembered it.', {honor: -3}]})),
  S('healer', 'remedy', 'A new remedy', 'A traveller sells a powder he says cures fevers. He wants a high price.',
    o('test', 'Test it carefully on a few patients', 'Costs 4 coins and weeks.', {c: 4, s: 'knowledge', p: 0.5, w: [12, 1, 'The remedy worked, and now you use it.', {knowledge: 2}], l: [-1, 0, 'The powder was just chalk and herbs.', {knowledge: 1}]}),
    o('buy', 'Buy it and use it', 'Costs 8 coins.', {c: 8, s: 'knowledge', p: 0.35, w: [14, 1, 'The powder worked remarkably well.'], l: [-3, -1.5, 'The powder harmed two patients, and word got out.', {honor: -2}]}),
    o('pass', 'Send him away', 'Stay with what you trust.', {p: 1, w: [0, 0, 'You sent him away. A neighbouring healer bought it, and regretted it.']})),
  S('teacher', 'pupil', 'A gifted pupil', 'One of your pupils is brilliant, and poor. Their father needs them in the fields.',
    o('talk', 'Talk to the father', 'He may be persuaded.', {s: 'connections', p: 0.6, w: [-1, 1.5, 'The father agreed to let the child study. They will go far.', {honor: 1.5, connections: 1}], l: [0, 0.2, 'The father would not hear of it.']}),
    o('teach', 'Teach them after school', 'Costs you your evenings.', {p: 0.9, w: [0, 0.8, 'Your extra lessons paid off, and the child is far ahead.', {knowledge: 1}], l: [0, 0, 'The child was too tired from the fields to learn much.']}),
    o('leave', 'Leave it', 'It is not your business.', {p: 1, w: [0, -0.2, 'You let it be.']})),
  S('teacher', 'syllabus', 'What to teach', 'The elders want you to drop letters and arithmetic for more religious instruction. Parents are split.',
    o('comply', 'Do as the elders say', 'Peace, and less learning.', {p: 1, w: [2, 0, 'You taught what the elders wanted, and the town was quiet.']}),
    o('keep', 'Keep teaching what you were', 'Risks the elders’ displeasure.', {s: 'connections', p: 0.6, w: [1, 1, 'Parents backed you, and the elders did not push it.', {honor: 1}], l: [-3, -1, 'The elders cut your pay for a season.']}),
    o('both', 'Find a compromise', 'Takes talk and tact.', {s: 'knowledge', p: 0.7, w: [2, 0.6, 'You worked out a mixture that suited both sides.', {connections: 1}], l: [0, -0.2, 'Neither side was happy with your compromise.']})),
  S('scientist', 'experiment', 'An experiment goes wrong', 'Your experiment gave an odd result, not what you predicted.',
    o('repeat', 'Repeat it carefully', 'Costs 2 coins and weeks of work.', {c: 2, s: 'knowledge', p: 0.6, w: [4, 1.5, 'The result held. You have found something new.', {knowledge: 3}], l: [-1, 0, 'The result vanished on the second try.', {knowledge: 1}]}),
    o('publish', 'Publish anyway', 'Quick fame, if you are right.', {s: 'knowledge', p: 0.4, w: [6, 4, 'Your paper was praised, and colleagues are repeating it.', {knowledge: 1}], l: [0, -3, 'Colleagues could not reproduce it, and your name suffered.', {honor: -1}]}),
    o('drop', 'Drop it', 'Move on to something else.', {p: 1, w: [0, 0, 'You put the strange result in a drawer and moved on.']})),
  S('scientist', 'patron', 'A patron offers funds', 'A rich merchant will fund your work, if you promise results he can use.',
    o('accept', 'Accept his terms', 'Steady money, and he will expect something.', {s: 'skill', p: 0.7, w: [12, 0.6, 'You gave him what he wanted, and he is pleased.', {connections: 1.5}], l: [2, -1, 'Your results fell short, and he withdrew his support.']}),
    o('terms', 'Ask for freedom in what you study', 'He may pay less, or walk away.', {s: 'connections', p: 0.5, w: [8, 0.8, 'He agreed, and you can work as you wish.', {knowledge: 1.5}], l: [0, 0, 'He found another scholar.']}),
    o('refuse', 'Refuse his money', 'Keep your independence.', {p: 1, w: [0, 0.3, 'You refused, and kept your independence.', {honor: 1}]})),
  S('scholar', 'manuscript', 'A manuscript for sale', 'A widow is selling her late husband’s papers. They may be worth a great deal, or nothing.',
    o('buy', 'Buy the lot', 'Costs 10 coins.', {c: 10, s: 'knowledge', p: 0.5, w: [25, 2, 'The papers contained real discoveries, and your name is attached to them.', {knowledge: 3}], l: [-3, 0, 'The papers were mostly household accounts.', {knowledge: 0.5}]}),
    o('read', 'Ask to read them first', 'Costs a day, and may cost you the deal.', {s: 'connections', p: 0.7, w: [4, 0.5, 'You read them in her house and bought only the best pages.', {knowledge: 1.5}], l: [0, 0, 'Someone else bought the papers while you hesitated.']}),
    o('pass', 'Pass', 'Not your field.', {p: 1, w: [0, 0, 'You told her you could not help.']})),
  S('scholar', 'critique', 'A rival’s critique', 'A rival scholar has published a harsh review of your work. People are talking about it.',
    o('reply', 'Reply in print', 'It may settle it, or make it worse.', {s: 'knowledge', p: 0.55, w: [3, 2, 'Your reply was sharp and fair, and many agree with you.', {knowledge: 1}], l: [0, -1.5, 'Your reply made you look petty.']}),
    o('ignore', 'Ignore it', 'Dignified, and a little cowardly.', {p: 1, w: [0, -0.3, 'You ignored the review. It faded in a few weeks.']}),
    o('invite', 'Invite them to debate you', 'Public, risky.', {s: 'connections', p: 0.5, w: [4, 3, 'The debate was packed, and you won the room.', {connections: 2}], l: [-1, -2, 'The debate went badly, and you were outargued in public.']})),
  S('performer', 'patron', 'A patron’s offer', 'A rich patron wants you to play at a feast for a fee, and to leave your own work behind.',
    o('accept', 'Accept the fee', 'Well paid.', {p: 1, w: [12, 0.3, 'You played the feast and were paid well.', {connections: 1}]}),
    o('own', 'Insist on playing your own pieces', 'He may refuse.', {s: 'skill', p: 0.5, w: [9, 2, 'He agreed, and your pieces were the talk of the feast.', {skill: 1}], l: [0, -0.3, 'He said no, and hired another performer.']}),
    o('decline', 'Decline', 'Keep to your own path.', {p: 1, w: [0, 0.3, 'You declined, and stayed with your own work.']})),
  S('performer', 'review', 'A bad review', 'A critic wrote that your last performance was lifeless. It is being repeated around town.',
    o('learn', 'Take it to heart and rehearse', 'Costs your time.', {s: 'skill', p: 0.8, w: [0, 0.5, 'Your next performance was much better.', {skill: 2}], l: [0, 0, 'You rehearsed hard, but nothing seemed to change.', {skill: 0.5}]}),
    o('confront', 'Confront the critic', 'Risky.', {s: 'connections', p: 0.4, w: [0, 1.5, 'The critic apologised in print.'], l: [0, -2, 'The quarrel became public, and you came off the worse.']}),
    o('shrug', 'Shrug it off', 'People forget.', {p: 1, w: [0, 0, 'You shrugged it off, and soon people forgot.']})),
  S('soldier', 'order', 'An order you doubt', 'Your captain orders you to march a village’s grain to the garrison. The villagers will go hungry.',
    o('obey', 'Obey', 'It is the order.', {p: 1, w: [3, 0.2, 'You carried out the order. The captain noted it.', {honor: -2}]}),
    o('plead', 'Plead for a smaller levy', 'He may listen.', {s: 'connections', p: 0.5, w: [1, 1, 'The captain took half and left the rest.', {honor: 2}], l: [-1, -1, 'The captain disciplined you for questioning him.']}),
    o('refuse', 'Refuse', 'Risky, and honourable.', {s: 'honor', p: 0.35, w: [0, 2.5, 'Others refused too, and the order was withdrawn.', {honor: 4}], l: [-4, -2, 'You were disciplined, and put on the worst duties for weeks.', {honor: 1}]})),
  S('soldier', 'deserter', 'A deserter', 'A young soldier from your unit is hiding in a barn, asking you not to say anything.',
    o('report', 'Report him', 'It is the law.', {p: 1, w: [3, 0, 'You reported him. He was flogged, and you were thanked.', {honor: -1}]}),
    o('help', 'Help him slip away', 'He is only a boy, but it is dangerous.', {s: 'connections', p: 0.55, w: [0, 0.5, 'He got clear away. You never heard from him again.', {honor: 2}], l: [-5, -2, 'You were caught helping him, and punished.']}),
    o('ignore', 'Pretend you did not see', 'Not your problem.', {p: 1, w: [0, 0, 'You said nothing and walked away.']})),
  S('politician', 'bill', 'A bill before the council', 'A measure is before the council that would help your town but anger a powerful family.',
    o('back', 'Back it openly', 'Principled, and risky.', {s: 'connections', p: 0.55, w: [3, 3, 'The bill passed, and the town credits you.', {honor: 2}], l: [-4, -2, 'The bill failed, and the family made you pay.']}),
    o('quiet', 'Support it quietly', 'Safe, and little credit.', {p: 0.9, w: [2, 0.5, 'The bill passed, and nobody named you.', {connections: 1}], l: [0, 0, 'The bill failed.']}),
    o('abstain', 'Abstain', 'Nobody can blame you.', {p: 1, w: [1, -0.5, 'You stayed away from the vote.']})),
  S('politician', 'ally', 'A scandal about an ally', 'A close ally has been found with money that is not his. The town is waiting to see what you do.',
    o('defend', 'Defend him', 'Loyalty, and a gamble.', {s: 'connections', p: 0.45, w: [2, 1.5, 'The charge was dropped, and he owes you.', {connections: 3}], l: [-3, -3, 'More came out, and you were tarred with it.', {honor: -2}]}),
    o('distance', 'Distance yourself', 'Careful.', {p: 0.9, w: [0, 0.3, 'You kept your name clean.', {honor: 0.5}], l: [0, -1, 'People thought you had abandoned a friend.']}),
    o('call', 'Call for an inquiry', 'Principled, and costly in friends.', {p: 1, w: [0, 2, 'Your call for an inquiry was seen as honest.', {honor: 3, connections: -1}]})),
  // ---- the lines of work
  S('businessman', 'partner', 'A partner wants out', 'The man you started a business with wants to leave, and wants his share in coin.',
    o('buy', 'Buy him out', 'Costs 14 coins.', {c: 14, s: 'skill', p: 0.8, w: [20, 0.5, 'You bought his share and kept the business whole.', {skill: 1}], l: [-2, 0, 'You paid too much, and the business slowed.']}),
    o('new', 'Find a new partner', 'Takes connections.', {s: 'connections', p: 0.55, w: [12, 0.5, 'A new partner brought fresh money and ideas.', {connections: 2}], l: [-3, -0.5, 'The new partner turned out to be unreliable.']}),
    o('sell', 'Sell the business', 'A clean break.', {p: 1, w: [8, 0, 'You sold up and split the proceeds.']})),
  S('businessman', 'supplier', 'A supplier’s offer', 'A supplier offers you a long contract at a fixed price, and wants you to sign today.',
    o('sign', 'Sign', 'Locked in for years.', {s: 'knowledge', p: 0.6, w: [12, 0.2, 'Prices rose, and your fixed price saved you a good deal.'], l: [-5, 0, 'Prices fell, and you were stuck with the old price.']}),
    o('short', 'Counter with a shorter term', 'He may agree.', {s: 'connections', p: 0.6, w: [7, 0.2, 'He agreed to a year, and it worked well.'], l: [0, 0, 'He took his offer elsewhere.']}),
    o('market', 'Buy on the open market', 'Flexible, and unpredictable.', {p: 0.5, w: [8, 0, 'Prices stayed low, and you did well.'], l: [-3, 0, 'Prices spiked, and you paid for it.']})),
  S('banker', 'borrower', 'A borrower cannot pay', 'A farmer who owes you money has had a bad harvest and cannot pay this year.',
    o('extend', 'Extend the loan', 'He will not forget it.', {p: 0.8, w: [4, 1, 'He paid in full the next year, with thanks.', {connections: 1.5, honor: 1}], l: [-6, 0, 'He lost the next harvest too, and you wrote off the loan.']}),
    o('seize', 'Take his land', 'Legal, and hard.', {p: 0.9, w: [12, -2, 'You took the land and sold it. The whole district heard.', {honor: -3}], l: [4, -2, 'Selling it took a long time, and you got little.', {honor: -3}]}),
    o('forgive', 'Forgive part of the debt', 'A loss now, goodwill later.', {p: 1, w: [-3, 1.5, 'You forgave half. People speak of your fairness.', {honor: 2, connections: 1}]})),
  S('banker', 'client', 'A strange client', 'A stranger wants to deposit a large sum in cash and asks you not to ask where it came from.',
    o('take', 'Take the money', 'A big deposit, a vague name.', {s: 'knowledge', p: 0.55, w: [14, 0, 'The money was clean, and the stranger is now a good client.', {connections: 1}], l: [-5, -2, 'It was stolen, and the magistrate asked awkward questions.', {honor: -2}]}),
    o('ask', 'Ask where it came from', 'Honest, and he may leave.', {s: 'connections', p: 0.7, w: [5, 0.5, 'He gave a satisfactory answer, and you took the deposit.', {honor: 1}], l: [0, 0, 'He took his money elsewhere.']}),
    o('refuse', 'Refuse', 'Safe.', {p: 1, w: [0, 0, 'You refused to take it.']})),
  S('shopkeeper', 'price', 'A customer disputes a price', 'A regular says your prices are too high, and threatens to shop elsewhere.',
    o('lower', 'Lower the price for him', 'Keeps a customer.', {p: 1, w: [-1, 0.3, 'You lowered the price, and he is a loyal customer.', {connections: 1}]}),
    o('hold', 'Hold your price', 'He may leave.', {s: 'skill', p: 0.6, w: [2, 0.3, 'He grumbled, and paid.'], l: [-2, -0.3, 'He left, and told others.']}),
    o('explain', 'Explain the costs', 'Honest, and it takes time.', {s: 'knowledge', p: 0.7, w: [1, 0.5, 'He understood, and respected you for it.', {honor: 0.5}], l: [0, 0, 'He did not listen.']})),
  S('shopkeeper', 'rival', 'A new shop opens', 'A new shop has opened on the same street and is selling the same goods for less.',
    o('match', 'Match their prices', 'Costs profit.', {p: 0.6, w: [2, 0.3, 'You matched their prices, and the customers stayed.'], l: [-4, 0, 'You matched them and could barely cover your costs.']}),
    o('service', 'Compete on service', 'Costs your time.', {s: 'connections', p: 0.65, w: [5, 0.8, 'Your regulars liked your service, and stayed.', {connections: 1.5}], l: [-1, 0, 'Customers went for the lower price.']}),
    o('ignore', 'Ignore them', 'Hope for the best.', {p: 0.45, w: [3, 0, 'The new shop failed within a season.'], l: [-5, 0, 'Half your trade went next door.']})),
  S('investor', 'tip', 'A tip from a friend', 'A friend says he knows of a firm about to land a large contract, and urges you to buy in now.',
    o('buy', 'Buy heavily', 'Costs 15 coins.', {c: 15, s: 'knowledge', p: 0.45, w: [30, 0.5, 'The contract came through, and your shares jumped.'], l: [-8, -0.3, 'The contract fell through, and the shares dropped.']}),
    o('check', 'Check the firm first', 'Slower, and it may be too late.', {s: 'knowledge', p: 0.65, w: [12, 0.3, 'You checked, found it sound, and bought a modest stake.', {knowledge: 1}], l: [0, 0, 'By the time you checked, the price had jumped.']}),
    o('pass', 'Pass', 'You prefer your own judgement.', {p: 1, w: [0, 0, 'You passed. The tip came to nothing.']})),
  S('investor', 'panic', 'Panic in the market', 'Prices are falling fast, and people are selling in a hurry.',
    o('sell', 'Sell now', 'Stop the losses.', {p: 1, w: [-4, 0, 'You sold early and cut your losses.']}),
    o('hold', 'Hold your nerve', 'It may recover.', {s: 'knowledge', p: 0.55, w: [14, 0.5, 'Prices recovered within months, and you were glad you waited.'], l: [-12, -0.3, 'Prices kept falling, and you lost far more.']}),
    o('buy', 'Buy more at the low price', 'Costs 12 coins. A bold move.', {c: 12, s: 'knowledge', p: 0.5, w: [35, 1, 'You bought at the bottom, and the recovery made you a good deal.'], l: [-10, 0, 'You bought too early, and prices kept falling.']})),
  S('captain', 'storm', 'A storm warning', 'The sky to the west is dark, and an old sailor says a storm is coming. Your cargo has to be in port by Friday.',
    o('sail', 'Sail on', 'Beat the storm to port.', {s: 'skill', p: 0.55, w: [15, 1.5, 'You beat the storm into port and delivered on time.'], l: [-10, -1, 'The storm caught you, and you lost part of the cargo.']}),
    o('wait', 'Wait it out', 'Safe, and late.', {p: 0.95, w: [3, 0, 'You waited in harbour, and delivered a few days late.'], l: [0, 0, 'The delay lost you the buyer.']}),
    o('reroute', 'Take the longer inland route', 'Costs 5 coins.', {c: 5, s: 'knowledge', p: 0.8, w: [9, 0.3, 'The longer way was dull and safe, and the cargo arrived.'], l: [-1, 0, 'The longer way was blocked, and you lost time.']})),
  S('captain', 'passenger', 'A passenger with a secret', 'A well-dressed passenger offers a large sum to be carried to an unusual port, and asks that you not log his name.',
    o('take', 'Carry him', 'Big money, and a risk.', {s: 'connections', p: 0.6, w: [18, 0, 'The passenger was just a man escaping his creditors, and paid well.'], l: [-4, -2, 'He was wanted by the law, and you answered questions at the next port.', {honor: -2}]}),
    o('log', 'Insist on logging his name', 'Honest, and it may cost the fare.', {p: 0.7, w: [8, 0.5, 'He grumbled, gave a name, and paid.', {honor: 1}], l: [0, 0, 'He left to find another ship.']}),
    o('refuse', 'Refuse', 'Safe.', {p: 1, w: [0, 0, 'You refused to carry him.']})),
  S('engineer', 'design', 'A flawed design', 'You find an error in a plan that has already been approved. Fixing it means delaying the project.',
    o('report', 'Report it now', 'Honest, and awkward.', {s: 'knowledge', p: 0.7, w: [5, 2, 'The error was corrected, and your honesty was noted.', {honor: 2}], l: [-3, -1, 'The sponsor blamed you for the delay.']}),
    o('fix', 'Quietly fix it as you build', 'Quick, and risky.', {s: 'skill', p: 0.6, w: [8, 0.5, 'You fixed the problem and nobody noticed.', {skill: 1}], l: [-6, -2, 'The fix failed, and part of the work had to be redone.']}),
    o('ignore', 'Say nothing', 'It may be fine.', {p: 0.5, w: [10, 0, 'It was fine.'], l: [-12, -3, 'The flaw showed up later, and it was costly.', {honor: -2}]})),
  S('engineer', 'rush', 'A rush job', 'A town needs a bridge repaired before the floods. They will pay extra for speed.',
    o('rush', 'Do it fast', 'Costs 4 coins for extra hands.', {c: 4, s: 'skill', p: 0.65, w: [16, 1.5, 'The bridge was ready before the floods. The town was grateful.', {connections: 1.5}], l: [-4, -1, 'The repair held for a month and then gave way.']}),
    o('right', 'Do it properly, and slower', 'The bridge will last.', {s: 'skill', p: 0.75, w: [10, 1, 'You did it right, and it will stand for decades.', {skill: 1.5}], l: [2, 0, 'The floods came before you finished.']}),
    o('decline', 'Decline', 'You are too busy.', {p: 1, w: [0, -0.3, 'You turned the job down.']})),
  S('journalist', 'leak', 'A source offers a leak', 'A clerk offers you papers that show an official taking bribes. He wants your promise of protection.',
    o('print', 'Print it', 'A big story, and a risk.', {s: 'connections', p: 0.55, w: [14, 5, 'Your story rocked the town, and the official resigned.', {honor: 1}], l: [-6, -3, 'The papers were forged, and you had to print a retraction.']}),
    o('check', 'Check it first', 'Slower.', {s: 'knowledge', p: 0.75, w: [10, 3, 'You confirmed it, and printed a story nobody could question.', {skill: 1}], l: [0, 0, 'Another paper broke it first.']}),
    o('refuse', 'Refuse', 'Too dangerous.', {p: 1, w: [0, -0.3, 'You turned him away.']})),
  S('journalist', 'slant', 'An editor wants a slant', 'Your editor wants your report on a trade dispute to favour a wealthy advertiser.',
    o('write', 'Write it his way', 'Pay, and your conscience.', {p: 1, w: [6, 0, 'You wrote it his way, and were paid for it.', {honor: -2}]}),
    o('fair', 'Write it fairly', 'He may be angry.', {s: 'skill', p: 0.6, w: [3, 1.5, 'Your report was fair, and readers noticed.', {honor: 2}], l: [-3, -0.5, 'The editor pulled your piece and cut your pay.']}),
    o('quit', 'Take it to another paper', 'A bold step.', {s: 'connections', p: 0.5, w: [5, 2, 'A rival paper printed it and paid you well.', {connections: 1.5}], l: [-4, -0.5, 'No one else wanted it.']})),
  S('lawyer', 'guilty', 'A client you suspect', 'Your client swears he is innocent, but you doubt it. A defence will take work and show.',
    o('defend', 'Defend him with everything', 'Your job.', {s: 'skill', p: 0.55, w: [14, 2.5, 'You won an acquittal, and your name rose.', {skill: 1.5}], l: [4, -1, 'He was convicted, and you earned your fee.']}),
    o('plea', 'Urge him to plead', 'A safe road.', {s: 'knowledge', p: 0.75, w: [6, 0.3, 'He agreed, and got a lighter sentence.', {honor: 1}], l: [0, 0, 'He refused and found another lawyer.']}),
    o('drop', 'Drop the case', 'Cleaner conscience, empty purse.', {p: 1, w: [0, 0, 'You dropped the case.', {honor: 1}]})),
  S('lawyer', 'judge', 'A judge hints at a favour', 'A judge on your case hints that a gift might help your client’s chances.',
    o('gift', 'Send a gift', 'Costs 8 coins.', {c: 8, s: 'connections', p: 0.55, w: [20, 0, 'The judge was glad of it, and ruled your way.', {honor: -3}], l: [-4, -3, 'The judge reported you, and you were fined.', {honor: -4}]}),
    o('law', 'Argue only on the law', 'Honest.', {s: 'knowledge', p: 0.5, w: [12, 2, 'You won on the law alone, and it was noticed.', {honor: 2, knowledge: 1}], l: [2, 0, 'You lost on the law. You kept your honour.']}),
    o('report', 'Report the hint', 'Principled, and dangerous.', {s: 'connections', p: 0.45, w: [4, 3, 'The judge was moved aside, and you gained a reputation.', {honor: 4}], l: [-3, -2, 'No one believed you, and the bench closed against you.']})),
  S('landowner', 'rents', 'Tenants ask for lower rents', 'After a hard year your tenants ask you to lower their rents.',
    o('lower', 'Lower the rents', 'A loss, and loyalty.', {p: 1, w: [-4, 1.5, 'You lowered the rents, and your tenants speak well of you.', {honor: 2, connections: 1}]}),
    o('same', 'Keep them as they are', 'Within your rights.', {p: 0.7, w: [4, -0.3, 'They paid, grumbling.'], l: [-2, -1, 'Several left, and the land lay idle.']}),
    o('terms', 'Offer easier terms in bad years', 'More fair, and clever.', {s: 'knowledge', p: 0.75, w: [3, 0.8, 'Your new terms were welcomed, and they stayed.', {connections: 1}], l: [0, 0, 'The terms confused everyone.']})),
  S('landowner', 'boundary', 'A boundary dispute', 'A neighbour claims the stream you thought was yours marks his field, not yours.',
    o('court', 'Take it to court', 'Costs 6 coins.', {c: 6, s: 'connections', p: 0.55, w: [12, 1, 'The court sided with you.'], l: [-3, -1, 'The court sided with him, and you paid the costs.']}),
    o('talk', 'Settle it over a meal', 'Cheap, and neighbourly.', {s: 'connections', p: 0.7, w: [3, 0.5, 'You split the strip, and you are friends again.', {connections: 1.5}], l: [-1, 0, 'He would not budge.']}),
    o('give', 'Give him the strip', 'A small loss.', {p: 1, w: [-2, 0.5, 'You gave him the strip. He remembered it.', {honor: 1}]})),
  // ---- anyone
  S('any', 'stranger', 'A stranger’s favour', 'A stranger in a hurry asks you to carry a sealed package to the next town. He offers you a few coins.',
    o('carry', 'Carry it', 'Easy money, an unknown package.', {p: 0.75, w: [4, 0.2, 'You carried it, and nothing came of it.'], l: [-2, -1, 'It was contraband, and you were questioned.']}),
    o('ask', 'Ask what is in it', 'He may refuse, and take it elsewhere.', {p: 0.5, w: [4, 0.3, 'It was a wedding gift, and you were thanked.'], l: [0, 0, 'He hurried away without a word.']}),
    o('refuse', 'Refuse', 'Safe.', {p: 1, w: [0, 0, 'You refused, and the stranger left.']})),
  S('any', 'rumor', 'A rumour about you', 'Someone has started a story about you in the market. Part of it is true.',
    o('own', 'Tell the true part yourself', 'Honest, and awkward.', {s: 'honor', p: 0.65, w: [0, 1.5, 'You told your side, and people respected it.', {honor: 1.5}], l: [0, -0.5, 'People believed the rest anyway.']}),
    o('deny', 'Deny all of it', 'It might work.', {s: 'connections', p: 0.45, w: [0, 0.3, 'The story died away.'], l: [0, -2, 'Someone proved the true part, and you were caught lying.', {honor: -2}]}),
    o('ignore', 'Ignore it', 'Dignified.', {p: 0.7, w: [0, 0, 'It blew over.'], l: [0, -1, 'It grew, and you wish you had said something.']})),
  S('any', 'find', 'Something found on the road', 'You find a purse by the road, with a few coins and a name inside.',
    o('return', 'Return it', 'The honest thing.', {p: 1, w: [1, 1, 'You returned it, and the owner gave you a reward.', {honor: 2}]}),
    o('keep', 'Keep it', 'Nobody saw.', {p: 0.8, w: [6, 0, 'You kept it, and nobody ever asked.', {honor: -3}], l: [-2, -1.5, 'The owner found out, and the town heard.', {honor: -4}]}),
    o('split', 'Keep half and return the rest', 'A compromise.', {p: 1, w: [3, 0.2, 'You returned half. The owner never noticed.', {honor: -1}]}))
];

const find = x => {
  const pl = x.life.player, trade = pl?.trade ?? null, job = x.v.job;
  const own = SCENES.filter(s => s.who === trade || s.who === job), pool = own.length ? [...own, ...SCENES.filter(s => s.who === 'any').slice(0, 1)] : SCENES.filter(s => s.who === 'any');
  return pool[Math.floor(x.u(172) * pool.length)];
};

export const BUILD = {
  scene(x, force) {
    if (!force && x.u(170) >= 0.03) return null;
    const s = find(x); if (!s) return null;
    const opts = s.opts.map(c => ({id: c.id, label: c.label, hint: c.hint, enabled: x.v.wealth >= (c.c ?? 0), why: x.v.wealth >= (c.c ?? 0) ? '' : `You cannot afford ${money(c.c)}.`, needsFlow: false}));
    return {title: s.title, text: s.text, options: opts, data: {scene: s.id}};
  }
};

export const RESOLVE = {
  scene(x, id, d) {
    const s = SCENES.find(q => q.id === d.scene), c = s?.opts.find(q => q.id === id); if (!c) return {text: 'The moment passed.', tag: ''};
    const {life, sim, p, v, st} = x, lk = mods(life.player).luck, scale = clamp(1 + v.wealth / 200, 1, 2.5);
    if (c.c) life.apply(sim, p, {dw: -Math.min(v.wealth, c.c)});
    const chance = clamp(c.p + (c.s ? (c.s === 'honor' ? st.honor / 250 : st[c.s] / 300) : 0) + lk, 0.1, 0.95), ok = c.p >= 1 || !c.l || x.u(171) < chance, [dw, df, text, gains] = ok ? c.w : c.l;
    const pay = dw > 0 ? dw * scale : dw;
    life.apply(sim, p, {dw: Math.max(-v.wealth, pay), df: df ?? 0});
    if (gains) for (const [k, n] of Object.entries(gains)) st[k] = clamp((st[k] ?? 0) + n * (n > 0 ? 1 - Math.max(0, st[k] ?? 0) / 130 : 1), k === 'honor' ? -100 : 0, 100);
    const note = pay > 0.4 ? ` You made ${money(pay)}.` : pay < -0.4 ? ` It cost you ${money(-pay)}.` : '';
    return {text: `${text}${note}`, tag: '', ok};
  }
};
