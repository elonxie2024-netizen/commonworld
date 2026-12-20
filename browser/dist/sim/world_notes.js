// What each discovery is about, for the essay behind a paper. One line each: name|the problem it answers|how it works|what it does not solve.
const BASE = `
the tides|Harbours and fords are governed by a rise and fall that was known by habit and never set out|Marking the height of water daily against a post shows that it follows the moon, with the greatest rise near new and full|Wind and the shape of a coast alter the hour, so a table made in one harbour misleads in the next
standard weights and measures|The same named sack or ell differs from market to market|A single agreed pattern is kept in public and every seller's measure is checked against it|A standard does nothing where nobody is sent to check it
why crops fail|A field starves while its neighbour feeds a family, and the difference is put down to luck|Comparing fields year by year picks out tired soil, late sowing, standing water and blight as separate causes|Several causes often act together, and one season cannot separate them
the movement of the stars|The night sky turns in an order that a few lights refuse to follow|Nightly sightings written down over years show that the wanderers return in cycles that can be foretold|Foretelling where a light will be does not show why it goes there
the history of debt|Who owes whom is remembered only as long as the quarrel lasts|Old tallies and contracts, read in order, show debts growing until they are forgiven, paid or fought over|The records that survive were mostly kept by lenders
the foundations of law|Rules are obeyed without anyone asking what entitles them to be|A rule binds fairly when it is known beforehand, applies to its maker and is judged by someone not a party to it|Whoever has the soldiers may ignore all three conditions
stone tools|Teeth and fingers cannot cut hide, split bone or shape a branch|A hard stone struck at the right angle sheds flakes with edges keener than anything found lying on the ground|The edge is brittle and dulls fast, so the maker must always carry spare stone or know where to find it
spear making|Game that can be approached can also gore the hunter who approaches it|A shaft keeps the animal at a distance, and a point hardened in the fire or tipped with stone puts the hunter's whole weight behind a small area|A thrown spear is gone once thrown, and a hunt that depends on one throw often fails
weaving|Skins are heavy, scarce and hard to fit to what they must cover or carry|Fibres passed over and under one another hold by friction alone, so a weak thread becomes a strong sheet|It takes many hours of spinning before the first hour of weaving
pottery|Baskets leak, skins rot and stored grain is food for every mouse|Clay shaped wet and baked in a fire turns to a body that water cannot soften again|A pot that keeps food also breaks when dropped, and poor firing gives no warning until it does
animal husbandry|A successful hunt feeds a camp for days and then there is nothing|Animals kept and bred near the camp become a store of food that walks and multiplies|Herds need pasture and watching, and their sicknesses pass to the people who sleep beside them
granaries|A good harvest rots or is eaten by vermin before the lean months arrive|A raised, dry and shut building keeps grain cool and keeps animals out, so surplus survives the winter|Whoever holds the door holds the town, and a fire or damp floor loses everything at once
irrigation|Rain falls when it pleases, not when the crop needs it|Water led from a stream through shallow channels reaches the roots on the farmer's timetable|Without drainage the same water leaves salt behind and slowly spoils the field
writing|Memory dies with the person and changes with each retelling|Agreed marks stand for words, so a statement can be read by someone who never heard it spoken|Few can read at first, and what only a few can read they can also falsify
bronze tools|Stone edges shatter and cannot be repaired|Copper mixed with tin casts into hard shapes that can be resharpened and, when broken, melted down again|Tin is found in few places, so every tool depends on a long road staying open
bronze weapons|Stone points break on the first shield they meet|Cast blades and spearheads hold an edge through a whole engagement|Only those who can pay for metal are well armed, which changes who has a say
masonry|Timber and thatch burn, rot and fall|Shaped stones laid with overlapping joints carry their own weight down into the ground|It is slow, costly work, and a bad foundation is hidden until the wall cracks
roads|A track that is passable in summer swallows carts in spring|A raised, drained and cleared way lets loads move in all seasons|A road serves an enemy's army as readily as a merchant's cart, and it must be mended every year
sailing|Paddlers tire long before a distant shore comes into view|Cloth held up to the wind does the work of many arms|The sailor goes where the wind allows and waits where it does not
fortification|An open settlement must win every fight in its own streets|Ditch, bank and wall make an attacker spend time and lives before reaching anyone|Walls shut food out as surely as enemies, and can make a town careless of its fields
currency|Barter fails when the man with shoes does not want the other man's fish|A token all accept separates selling from buying, so trade no longer needs two matching wants|The token is only as good as the trust in whoever issues it
calendar|Sowing by the feel of the air invites a late frost to take the seed|Counting days against the sun and moon fixes the seasons before they arrive|Every count drifts a little, and must be corrected by someone with the authority to move a feast day
ironworking|Bronze depends on scarce tin|Iron ore is common, and when heated in charcoal and hammered it yields tools for ordinary households|It demands great quantities of fuel, and the forests near the forges disappear
crop rotation|The same crop year after year exhausts the soil and feeds the same pests|Changing what grows on each plot rests the ground and breaks the cycle of blight|The benefit shows only over years, which is a hard thing to ask of a hungry family
iron plow|A wooden plow skates over heavy ground|An iron share cuts deep and turns the earth over, burying weeds and raising fresh soil|It needs strong teams to pull it, which the poorest holding cannot keep
aqueducts|A growing town fouls the water it drinks|A channel with a steady, gentle fall brings water from clean hills to the streets|One break, or one enemy with a pick, leaves the whole town dry
medicine|The sick were treated by guess, and nobody kept count of which guesses worked|Ailments are named, remedies tried and results remembered, so practice can improve|A confident physician with a wrong theory can do more harm than none at all
mathematics|Rules of thumb fail when the job is larger than any done before|Proving a rule once shows that it holds for every case of its kind|A proof is exact about its assumptions and silent about whether the world meets them
soapmaking|Water alone does not lift grease from skin or wool|Fat boiled with ash lye makes a substance that lets water carry dirt away|Lye burns, and a badly made batch takes skin with it
shipbuilding|Small boats cannot carry cargo across open water|A framed hull of fitted planks bears heavy loads through heavy seas|A single ship takes a forest of seasoned timber and a year of skilled work
cavalry|Men on foot cannot catch a fleeing enemy or outflank a line|Mounted fighters move faster than infantry can turn to face them|Horses eat as much as several soldiers and cannot charge a hedge of steady spears
law codes|Judgment by memory favours whoever the judge already favours|Offences and penalties written in advance can be cited against anyone, the judge included|A written law preserves the injustices of the day it was written
siege craft|A well-walled town could laugh at any army|Rams, towers and mines bring the attacker to the top of the wall or bring the wall down|Engines are slow to build under the defenders' eyes and burn well
steelmaking|Iron bends and cast metal cracks|Adding and controlling a little carbon gives a metal both hard and tough|The margin between good steel and useless lumps is narrow and poorly understood
military drill|A crowd of brave individuals breaks at the first shock|Endless practice makes movements together so habitual that they survive fear|Drilled troops do what they were taught, even when the ground calls for something else
military logistics|Armies starve long before they are beaten|Depots, wagons and reckoning deliver food where the army will be, not where it was|A supply line is a long soft target behind the hard front
watermills|Grinding by hand takes the best hours of the day|A wheel in a stream turns millstones without rest|Drought stills it, and whoever owns the weir controls the bread
engineering|Large works were built by trial, and some trials collapsed on their builders|Calculating loads and using levers, pulleys and arches lets a structure be planned before it is raised|Calculation trusts the materials to be what they are claimed to be
paper|Skins are costly and tablets are heavy|Beaten fibres dried in thin sheets give a cheap surface to write on|It burns, moulds and tears far sooner than stone
public sanitation|Filth in the streets finds its way into wells and bodies|Removing waste and guarding water as a public duty protects those who cannot protect themselves|Its success is invisible, so the money for it is the first to be cut
surgery|Some injuries will kill unless somebody cuts|Knowledge of where vessels and organs lie, with clean sharp tools, lets damage be repaired|Without a way to stop rot, a skilful operation may still end in fever
herbal pharmacology|Village remedies vary from healer to healer in strength and in truth|Recording which plant, which part and what dose turns folklore into prescription|The same leaf differs with soil and season, and the line between cure and poison is a measure
astronomy|The sky was watched for omens rather than understood|Patient records of positions reveal cycles that can be predicted years ahead|A model may predict well and still be wrong about what moves around what
navigation|Out of sight of land, a ship is nowhere in particular|Reckoning speed, heading and the height of the stars places the vessel on the sea|Cloud hides the stars and currents deceive the reckoning
bureaucracy|A ruler cannot personally see to every field and toll|Offices with written duties and records carry on whoever holds them|Offices grow to serve themselves, and a petition can be lost between two desks forever
quarantine|Sickness travels with travellers|Holding arrivals apart for a fixed time lets hidden illness show itself before it spreads|It starves trade, and it fails against any disease that travels by water or vermin
universities|Learning died with its master|Teachers gathered under lasting rules examine students and argue in public|A school can defend its old texts more fiercely than it seeks new truths
banking|Coin in a chest earns nothing while a good venture goes unfunded|Deposits are lent onward at interest, with the lender trusting that not all depositors will return at once|If they do all return at once, the bank and its town are ruined together
mechanical clocks|Sundials fail at night and water clocks freeze|A falling weight released tooth by tooth by a swinging regulator counts equal intervals|It gains and loses, and needs a skilled hand to set it right
heavy cavalry|Light riders could not break a determined line|Armoured men on large horses deliver a shock few infantry will stand to receive|The cost of one knight would arm a company, and soft ground undoes him
castles|A lord's strength vanished when the field army left|A stone keep within curtain walls lets a few hold a district against many|They protect their owners as readily from their subjects as from foreigners
crossbows|A strong bow takes years of practice to draw|A mechanism holds the drawn string, so a new recruit can pierce armour|It is slow to reload and leaves its bearer exposed while doing so
three-field system|Leaving half the land idle each year wastes it|Two fields are sown at different seasons while one rests, raising the share under crop|It works only if neighbours agree which field is which
lenses|Eyes weaken with age and cannot see the very small or very far|Curved clear glass bends light to enlarge or bring to focus|Flaws in the glass put colours and shapes into the view that are not in the world
guilds|Anyone could sell bad work under a good trade's name|Masters bound together set standards, train apprentices and answer for one another|The same rules that guard quality keep out the newcomer with a better way
hospitals|The sick poor lay where they fell|A house with beds, attendants and routine gathers care where it can be given|Gathering the sick also gathers their sicknesses
cog ships|Open boats could not carry bulk goods through northern seas|A deep, flat-bottomed, high-sided hull holds much cargo and needs few hands|It handles poorly against the wind
printing|Every copy of a book cost as much labour as the first|Movable or carved type, inked and pressed, repeats a page without fresh error|It repeats errors and slanders just as faithfully
chemistry|Recipes for transforming substances worked without anyone knowing why|Weighing what goes in and what comes out shows that matter is rearranged, not created|Many of the substances studied poison those who study them
gunpowder|Muscle limits how hard anything can be thrown|A mixture that burns in an instant releases gas enough to hurl stone and iron|It is as ready to destroy its maker as its target
musketry|Archers took a lifetime to raise|Volleys from simple firearms let ordinary recruits kill armoured men|Accuracy is poor and damp powder silences a whole line
bastion forts|Tall walls crumble under cannon|Low, thick, angled works absorb shot and leave no blind ground at their feet|They swallow the revenue of a province
microscopy|The causes of rot and fever were too small to suspect|Fine lenses reveal living things in a drop of water|Seeing a creature is not the same as proving it does harm
anatomy|Physicians quoted old authorities on the inside of a body they had never opened|Dissecting and drawing shows what is actually there|The dead do not show how the living parts move
scientific method|Clever argument was taken for proof|A claim must risk being wrong in an experiment that others can repeat|It says little about questions no experiment can reach
ocean ships|Coasting vessels could not stay out for months|Stout hulls, mixed sails and large holds carry crews across open ocean|Long voyages bring hunger and wasting sickness aboard
joint-stock companies|One merchant could not survive the loss of one great venture|Many buy shares, divide the profit and lose no more than they put in|Those who manage other people's money are tempted to take large risks with it
crop exchange|Each land fed itself only from what happened to grow there|Plants carried across oceans fill gaps in soil and season|Pests and blights travel in the same crates
steam power|Mills had to stand by rivers and obey the weather|Steam expanding in a cylinder drives a piston wherever fuel can be brought|Boilers burst, and the engine consumes fuel without pause
railways|Heavy goods crawled by cart or waited for water|Flanged wheels on iron rails let one engine draw what would need hundreds of horses|It goes only where the track goes, and whoever lays the track chooses which towns thrive
steamships|Sailing ships kept no timetable|Engines turning screw or paddle drive against wind and tide|Coal takes the space that cargo would fill
germ theory|Disease was blamed on bad air and bad character|Particular living agents cause particular diseases and pass from host to host|Knowing the cause does not by itself supply the cure
vaccination|Survivors of a plague were safe, but survival had to be bought with the disease|A weakened or related agent teaches the body its enemy without the full illness|Protection fades or misses new strains, and a frightened public may refuse it
public health|Each household guarded itself and failed its neighbour|Inspection, clean water and drains treat the health of a town as one thing|It asks people to accept rules in their own kitchens
rifled firearms|A smooth barrel could not be aimed at any distance|Spiral grooves spin the shot so that it flies true|Tactics built for short range turn such weapons into slaughter
artillery|Old guns were slow, heavy and uncertain|Rifled, breech-loaded pieces drop heavy shells accurately from far away|The gunner seldom sees whom the shell finds
fertilizers|Fields gave back less than the towns took from them|Nitrogen and other foods for plants are made or mined and spread on the soil|Run into streams, the same riches choke the water
electricity|Power had to be used where it was made|Current along a wire carries energy and messages at once over great distance|It kills silently and needs a whole system before the first lamp lights
factory system|Work scattered among cottages could not be timed or matched|Machines and hands under one roof, each doing one step, multiply output|The worker sells hours rather than work and has little say in either
seed gathering|Wild grain shatters and is lost to birds|Gathering at the right moment and keeping some back gives food in hand and seed to hope with|A camp that depends on wild stands starves when they fail
fishing nets|A line takes one fish at a time|Knotted mesh strains a whole shoal from the water|Fine mesh takes the young as well, and next year's catch with them
smoking and drying|Fresh meat and fish spoil within days|Removing moisture and coating with smoke starves the causes of rot|It costs much fuel and fails in a damp spell
fire making|A fire that went out had to be begged from lightning or neighbours|Friction or struck stone raises a spark that dry tinder can feed|A tool that warms a hut can take the whole camp
bone tools|Stone is too brittle for fine work|Bone and antler can be ground into needles, hooks and awls that flex without breaking|They wear quickly on hard materials
oral tradition|What one generation learned the next had to learn again|Stories with rhythm and repetition carry knowledge that can be recalled whole|Each teller changes it, and a sickness that takes the old takes the library
cave painting|Words vanish as they are spoken|Pigment on rock fixes an animal or a sign where many can return to it|The meaning does not survive with the picture
burial rites|Death left a hole that the living did not know how to close|A shared ceremony gives grief a form and reminds the group who its members are|Rites can harden into duties that the poor cannot afford
thatched huts|Windbreaks and caves give poor shelter|Bundled reeds laid in overlapping courses shed rain over a light frame|It harbours vermin and catches fire from a single ember
wooden palisade|A camp asleep is open on every side|Sharpened stakes set close make a barrier that must be climbed or broken|Timber rots at the ground line and burns
counting|More than a handful cannot be judged by eye|One mark or pebble for each thing lets herds and days be compared|A tally says how many and nothing about what
herb lore|Wounds and fevers were left to luck|Remembering which plants ease which complaint puts help within reach|Look-alike plants kill those who mistake them
midwifery|Birth was the most dangerous day of a life|Experienced attendants turn a child, stop bleeding and keep the mother warm|Some labours defeat any pair of hands
slings and bows|A spear must be carried one by one and thrown from close|Stored tension or a whirled pouch sends small missiles far|Against shields and thick hides their effect is slight
tribal council|Quarrels settled by strength never stay settled|Elders hear both sides before the group and speak a judgement all have witnessed|Elders remember their own grudges too
dugout canoes|Rivers were barriers|A trunk hollowed by fire and adze floats people and loads|It is heavy, narrow and limited by the size of the tree
barter|No camp has all it needs|Goods are exchanged face to face where each has what the other lacks|It fails when wants do not meet or seasons do not match
charcoal burning|Wood burns too cool for metal|Wood smothered and baked leaves a fuel that burns hot and clean|It takes several loads of wood to make one of charcoal
kiln firing|Open fires bake unevenly|An enclosed chamber holds a high, even heat so that pots and bricks harden through|A cracked kiln or a hasty firing wastes a month of shaping
mud brick|Wattle and thatch do not last|Earth mixed with straw and formed in moulds makes uniform blocks that stack true|Persistent rain turns the wall back to mud
smelting|Metal lay locked in stone|Ore heated with charcoal gives up its metal, which flows or gathers at the bottom|The fumes sicken the workers
prospecting|Ore was found only by accident|Stained rock, odd springs and the plants that tolerate metal show where to dig|Promising signs often lead to thin veins
priesthood|Sacred duties done by whoever was free were done badly|People set apart learn the rites and keep the feast days|A group that alone may speak to the gods is hard to contradict
temple building|The sacred had no fixed home|A house raised above ordinary ones gathers offerings and people|The labour it takes is taken from fields
epic poetry|Short songs could not hold a people's long memory|A fixed measure and stock phrases let a singer carry thousands of lines|It remembers heroes and forgets those who fed them
weights and measures|Every seller's sack was a different size|Agreed standards, kept and checked, let goods be compared without quarrel|A standard is only as honest as its keeper
caravan routes|A lone trader is easy prey and cannot carry far|Regular companies with known halts and wells move goods across deserts and passes|Sickness rides with them from town to town
ard plow|Digging sticks limit a family to a garden|An animal drags a pointed share that opens a furrow faster than any hoe|It scratches without turning the soil
orchards and bees|Grain alone makes a dull and uncertain diet|Trees pruned and hives tended give fruit, honey and wax for years|The planter may wait several seasons for the first return
salt curing|Smoking fails in wet weather|Salt draws water out of flesh so that nothing can live in it|Salt is dear, and too much of it brings its own ills
healing shrines|The sick had nowhere to go for hope or rest|A sacred place where the ill are received, washed and prayed over|Cures claimed by faith crowd out cures that could be tested
watchtowers|An enemy was seen only when he arrived|Height and signal fires carry warning faster than any runner|A bored watchman is worse than none
war chariots|Foot soldiers cannot be everywhere at once|A light platform drawn by horses brings archers to the weak point and away again|It needs level ground and breaks on rough
reed boats|Good timber is scarce beside many waters|Bound bundles of reed float light craft that any village can make|They soak, sag and must be replaced
coastal pilotage|Rocks and shoals lie where no eye can see them|Remembered landmarks and a weighted line give the channel|The knowledge is local and useless on a strange coast
city planning|Towns grew as tangles that trapped fire, filth and carts|Streets, squares and drains are laid out before the houses|People build where they like once the planner has gone
tax collection|A realm lived on whatever its ruler could seize|Assessments recorded against names bring regular revenue|The collector stands between law and purse, and often favours the purse
kingship|A council cannot act quickly in danger|One person with recognised right commands and judges|Succession is a crisis that returns every generation
forging|Cast iron is brittle|Repeated heating and hammering drives out slag and shapes a tough edge|Each piece is only as good as the smith's eye
mining shafts|Surface ore runs out|Timbered shafts and galleries follow the vein downward|Roofs fall, air fouls and water rises
wheelwrights|Solid wheels are heavy and split|A rim, spokes and hub fitted under tension carry loads lightly|A broken spoke far from a wright strands the cart
glassmaking|Clay hides what it holds|Sand and ash melted very hot can be blown or cast into clear vessels|It shatters, and the furnace is never allowed to go cold
arches and vaults|A stone beam snaps under its own weight if made long|Wedge-shaped stones press against one another and pass the load to the sides|The sides must hold, or the whole comes down
paved roads|Earth roads turn to bog|Layers of stone with a crowned surface shed water and bear wheels|Laying them costs more than most districts can pay
harbors and docks|Ships beached on open shore are lost to storms|Breakwaters calm the water and quays let cargo cross dry|Silt fills a harbour as fast as neglect allows
sundials|The day was divided by guess|A shadow crossing marked lines tells the hour|It is silent at night and under cloud
philosophy|Custom answered every question before it was asked|Reasoned argument examines what is taken for granted|It multiplies questions faster than answers
drama and theater|Stories told by one voice hold a small circle|Players speaking as the persons let a whole city see a choice and its cost|Rulers do not always enjoy what the city sees
sculpture|Gods and heroes had no faces|Stone and bronze are worked to the likeness of the living body|The likeness flatters whoever pays
state religion|Many cults divide a realm's loyalty|One faith, supported by law, binds ruler and ruled in common observance|Those outside it become suspects
phalanx|Loose warriors fall one at a time|Men with long spears and locked shields present a single bristling front|It cannot turn quickly and breaks on broken ground
iron armor|Cloth and leather do not stop a blade|Rings or plates of iron turn edges and points|Its weight tires the wearer before the day is done
clinical observation|Theories were trusted over the patient in the bed|Each case is watched and written down day by day, so patterns appear|Records of a few patients can mislead as confidently as theory
latrines and drains|Waste stayed where people lived|Pits and channels carry it beyond wall and well|A blocked drain is worse than an open yard
selective breeding|Herds and crops were left to mate and seed by chance|Choosing the best to breed from shifts the whole stock over generations|Narrowing the stock leaves it open to a single blight
olive and wine|Fruit is lost within weeks of picking|Pressing and fermenting turn it into goods that keep and travel|A vineyard planted in place of grain cannot be eaten in a famine
grain silos|Wooden stores admit damp and rats|Sealed stone chambers starve weevils of air|Damp grain sealed in heats and spoils
courts|Disputes were settled in private by the stronger|Judges hear both sides openly and give reasons|The litigant with the better speaker often has the better day
census|Rulers did not know how many they ruled|Counting households by name supports levies, taxes and relief|People who fear the levy hide from the count
minted coinage|Lumps of metal had to be weighed and tested at every sale|A stamp guarantees weight and purity|A ruler short of funds can quietly debase what the stamp promises
cast iron|Forged pieces are slow to make|Molten iron poured into moulds yields pots and parts by the hundred|It cracks under a blow
windmills|Flat country has no falling water|Sails turned into the wind drive millstones and pumps|Calm days grind nothing and gales tear the sails
coal mining|Forests could not feed the furnaces|Black rock dug from the ground gives more heat for its weight than wood|Bad air and fire follow the miners
concrete|Cut stone is slow to shape|Lime, grit and water poured into forms set as one mass|It is strong when squeezed and weak when pulled
sewers|Surface drains overflow in every storm|Vaulted channels beneath the streets carry waste and rain away unseen|What is unseen is left unrepaired
public baths|Few homes could heat water to wash|Shared halls of hot and cold water make cleanliness a daily habit|Crowded warm water passes sickness as well as it removes dirt
civil service|Offices went to favourites|Officials chosen by examination and promoted by record|They learn to answer examinations rather than petitions
historiography|The past was whatever the victor sang|Sources are compared and disagreements stated openly|The historian chooses what counts as a source
cartography|Travellers' directions could not be laid side by side|Measured bearings and distances drawn to scale show the whole country at once|Blank and guessed places look as certain as the rest
algebra|Each puzzle of quantity was solved as if it were new|Letting a sign stand for the unknown allows one rule to solve them all|The signs can be moved about without any thought of what they mean
mechanics|Machines were copied without being understood|Forces and distances are related by rules that hold for every lever and pulley|Friction spoils the neat figures
stirrups|A rider struck from the saddle at his own blow|Loops for the feet brace the body to strike with the horse's weight|A fallen rider may be dragged by them
catapults|Walls could only be attacked at arm's length|Twisted cords or bent arms hurl stones over the defences|Rope slackens in wet weather
legionary camps|An army asleep in the open can be destroyed in a night|Each evening the troops raise ditch and palisade to a fixed plan|It costs hours of marching every day
war galleys|Sailing ships cannot manoeuvre in calm|Banks of oars drive a ram where the captain wishes|The crew's strength and water run out quickly
lighthouse engineering|The hour of greatest danger is a night approach|A tall tower with a tended flame marks the harbour mouth|A light that goes out is worse than none, for pilots trust it
market regulation|Short measure and spoiled goods went unpunished|Inspectors with power to seize and fine keep sellers honest|Inspectors can be bought
imperial roads|Local roads did not meet|A network built to one standard ties provinces to the capital|Its upkeep outlasts the wealth that built it
heavy plow|Wet clay defeated light plows|A wheeled plow with coulter and mouldboard turns deep sodden soil|It needs a large team and a shared holding to keep it
monasteries|Learning and charity depended on a patron's life|Communities under rule keep books, fields and guests across generations|Their lands escape the burdens others must carry
classical architecture|Great buildings were heavy and ill-proportioned|Columns, arches and domes are sized by ratios that please and stand|The rules can be followed without understanding and produce dull copies
building codes|Builders saved money at the neighbour's expense|Rules on walls, spacing and materials are enforced before and after building|They raise the price of the cheapest house
blast furnace|Small hearths made iron a lump at a time|A tall stack with forced air runs continuously and taps liquid metal|Once lit it cannot easily be stopped
spinning wheel|Weavers stood idle waiting for thread|A wheel drives the spindle so one spinner does the work of several|The thread from a hurried wheel is weak
gothic architecture|Round arches forced thick walls and small windows|Pointed arches and outside buttresses carry weight so walls can open to light|Ambition outran calculation and some vaults fell
stone bridges|Fords drowned travellers and timber bridges washed away|Arches on solid piers span a river for centuries|The current gnaws at the piers unseen
dikes and polders|Good land lay under water part of the year|Banks hold the flood back and mills or gates remove what seeps in|The drained land sinks, and the bank must never fail
scholasticism|Authorities contradicted one another|Questions are set out, objections stated in full and answers defended|It can refine a question long past its usefulness
illuminated manuscripts|A plain page gave no aid to memory or reverence|Ornament and picture mark divisions and honour the text|One book may take a life's labour
chivalric orders|Armed riders answered to no ideal|Oaths and ranks bind them to conduct as well as service|The oath is often kept only among equals
troubadours|News and feeling travelled slowly between courts|Wandering poets carry songs that set manners as well as tell tales|They sing for whoever feeds them
longbows|Armoured charges overran ordinary infantry|A tall bow of yew in trained hands pierces at long range and looses fast|The archer takes half a lifetime to make
plate armor|Mail yields to a heavy point|Shaped plates of steel deflect blows and spread their force|Only the rich are wholly covered
pike formations|Infantry could not stand against horse in open field|Very long spears held in deep blocks keep riders out of reach|A dense block is a gift to anything that throws
trebuchets|Twisted-rope engines could not throw great weights|A heavy counterweight swings a long arm that flings boulders|It is immense and moves nowhere once built
magnetic compass|Cloudy skies left sailors without direction|A magnetised needle free to turn settles north and south|Iron aboard pulls it astray
customs houses|Duties were evaded wherever a boat could land|A post with officers and ledgers examines cargo and collects what is due|High duties make smuggling a good trade
bills of exchange|Carrying coin invited robbery|A written order is paid in another town in another money|It is worth nothing if the far party will not honour it
trade fairs|Buyers and sellers of distant goods rarely met|Fixed dates and protected grounds gather them together|Between fairs the district sleeps
representative assemblies|Rulers taxed without hearing those who paid|Delegates of estates and towns meet to consent and complain|Those not represented pay as before
common law|Each court judged by its own custom|Past decisions guide later ones, so like cases are treated alike|A bad early ruling binds its successors
medical schools|Healers learned only what one master knew|Set courses, texts and examinations make a physician's title mean something|Study of books can crowd out time at the bedside
pharmacies|Remedies were mixed from memory in any strength|A shop with scales and a written formulary prepares them the same each time|The shop sells what is asked for, useful or not
town water conduits|Carrying water took hours of labour daily|Closed pipes under pressure bring it to fountains and houses|A leak that draws in filth poisons a whole street
horse collar|A strap across the throat choked a pulling horse|A padded collar rests on the shoulders so the horse can use its full strength|Horses eat oats that people could have eaten
herring fisheries|Inland folk lacked food in fasting months|Fleets take the shoals and salt them in barrels for distant markets|Shoals move, and towns built on them decline
textile manufactories|Putting out work to cottages was slow and uneven|Hands gathered under one roof with timed tasks give uniform cloth|Household trades wither around them
precision instruments|Craftsmen could not measure finer than the eye|Screws, dials and ground glass divide length and angle very finely|An instrument out of true lends false authority to every reading
telescopes|The heavens were points of light|Two lenses in a tube gather light and magnify|The view is narrow and trembles with the air
natural philosophy|Nature was explained by quoting books|Measurement and mathematics test explanations against the thing itself|It is often slower to satisfy than a good story
insurance|A single wreck could ruin a family|Many pay a small premium and the few who suffer are made whole|A great disaster can strike all the insured at once
mercantilism|Coin drained abroad and left the treasury weak|The state favours exports, guards trades and gathers bullion|Neighbours do the same, and quarrels follow
perspective painting|Pictures showed importance rather than distance|Lines that meet at a point place figures in believable space|It shows only what one still eye would see
humanism|Learning served the next world chiefly|Old texts are restored and human dignity and speech are studied for their own sake|It was a pursuit of those with leisure
opera and theaters|Music and drama lived apart and out of doors|A house built for sound joins song, story and scene|Seats are priced so the city is sorted by purse
domed architecture|Wide halls needed forests of columns|A dome carries its load round to its rim and leaves the floor open|It pushes outward and cracks where not restrained
civil engineering|Canals, bridges and harbours were built piece by piece by local habit|Surveyed, calculated designs serve a whole region|Those in the path of the work are seldom asked
deep mining|Water flooded every pit below a certain depth|Great pumps lift it day and night so the seam can be followed|Deeper work means hotter air and worse falls
coke smelting|Charcoal was running short and raw coal spoiled the iron|Coal baked first loses its impurities and serves in the furnace|The ovens blacken the country round
flintlocks|Burning match gave away soldiers and failed in wind|A flint struck on steel fires the charge in an instant|The flint wears and misfires
field artillery|Heavy guns could not follow an army|Lighter carriages and standard shot let guns move and fire in battle|They must be guarded or they are lost
standing armies|Levies went home at harvest|Paid soldiers drill all year and march on command|They must be paid in peace too, or they will find their own pay
galleons|Merchantmen could not defend themselves far from home|Long hulls with gun decks carry both cargo and cannon|They are slow to turn and costly to lose
chronometers|East and west position could not be found at sea|A clock that keeps home time through heat and motion gives longitude|It is delicate and dear, and one fall blinds the ship
overseas trade posts|Traders arrived at distant coasts with no base|Walled stations store goods and repair ships|A guest with walls looks much like an invader
national treasuries|Public money was the ruler's private purse|Separate accounts, audited and able to borrow, serve the state|Easy borrowing postpones the reckoning
rights and liberties|A subject had no answer to a ruler's will|Written limits declare what may not be done to anyone|Words on paper need people willing to enforce them
inoculation|The great pox took one in several of those it reached|Matter from a mild case is introduced deliberately to give a light illness and lasting safety|A few die of the dose, and the inoculated can infect others
clinical medicine|Students graduated without having examined the sick|Teaching at the bedside with case records joins study to practice|The poor in the wards become the lesson
lazarettos|Ships brought plague with their cargo|Crews and goods wait in an isolated station until safe|Impatient merchants bribe their way out
scientific agronomy|Farming advice was inherited, not tested|Trial plots compare methods under the same sky|A result from one soil may fail on another
mass steel|Good steel was made in small dear batches|Blowing air through molten iron or working it in great hearths yields it by the ton|Hidden flaws are cast by the ton as well
machine tools|Parts shaped by hand never quite matched|Machines guide the cutting tool along a fixed path|The machine replaces the craftsman who understood the work
interchangeable parts|A broken lock or gun waited on a smith to make its piece|Parts made to gauges fit any example|It demands exactness that is costly to set up
petroleum|Lamp oil from animals and plants was scarce|Oil from the ground is distilled into fuels and lubricants|It fouls water and catches fire readily
power grids|Each works raised its own power|Stations linked by lines share load and serve whole districts|One failure can darken all of them together
telegraph networks|News travelled no faster than a horse|Pulses along wires spell messages across countries in moments|Whoever holds the wire can hold back the news
steel-frame buildings|Masonry walls grew impossibly thick as they rose|A skeleton of steel carries the floors and the walls merely clothe it|Without protection, fire softens the frame
reinforced concrete|Concrete cracks when pulled or bent|Steel rods inside take the tension while the concrete takes the load|Rust within can burst it unseen
modern sewers|Old drains emptied into the drinking river|Separate mains and treatment bring clean water in and waste out|The cost falls on a generation that the next will thank
refrigeration|Fresh food could not travel or wait|Machines move heat out of an insulated room|A failure of power spoils the whole store
canning|Preserved food was salty, smoked or dry|Food sealed in tins and heated keeps for years|A badly sealed can poisons without smell
steam reapers|Harvest demanded every hand in a few weeks|A driven machine cuts and gathers across wide fields|The hands it frees must find other bread
mass literacy|Reading belonged to the few|Cheap print and schooling put words before everyone|Cheap print spreads falsehood cheaply too
photography|Likeness depended on a painter's skill and honesty|Light changes treated plates and leaves the image of what stood there|The frame chooses what is not shown
museums and symphonies|Art lived in private halls|Public collections and orchestras open it to anyone who comes|Coming still requires leisure and a decent coat
public education|Schooling depended on a parent's purse|The treasury pays teachers and requires attendance|A state school teaches what the state wishes
constitutional government|Power changed hands by birth or force|A written frame and elections say who may govern and how they leave|It works only while the losers accept the count
labor laws|Workers bargained alone against hunger|Law limits hours, bars dangerous practice and protects the young|Employers evade what inspectors do not see
machine guns|A rifleman fires one shot at a time|The recoil or gas of each round loads the next|It turns courage in attack into slaughter
ironclads|Wooden hulls burst under shellfire|Armour plate and steam make a ship that shot glances off|It makes every older fleet worthless at once
antisepsis|Surgery succeeded and the patient died of rot|Cleansing hands, tools and wounds kills what would fester|It depends on people who are tired doing it every time
anesthesia|Pain limited what a surgeon could attempt|A measured vapour brings sleep without feeling|Too much stops the breath
medical imaging|Broken and foreign things inside were found by probing|Rays passing through the body cast its shadow on a plate|The rays harm those who take too many
bacteriology labs|Outbreaks were fought without knowing the culprit|Organisms are grown, stained and identified, and the source traced|A laboratory can also lose what it grows
bellows|A fire breathes only as fast as the wind allows|Pumped air raises the heat past what metal needs|It asks for labour as long as the fire burns
stone quarrying|Loose stones are the wrong size and shape|Wedges and channels split blocks along the grain|Dust ruins the lungs of those who cut
oil lamps|Work and study ended at dusk|A wick draws oil to a small steady flame|Oil burnt is oil not eaten
timber framing|Houses on posts in earth rot and sag|Jointed timbers make a rigid frame that stands on a footing|Good long timber grows scarce
scaffolding and cranes|Stones could be raised only by ramp and muscle|Braced platforms and pulleys lift great weights to height|A frayed rope kills those below
housing blocks|Towns ran out of ground|Stacked dwellings on shared foundations house many|Crowding brings noise, fire and fever
tide mills|Rivers near the coast are sluggish|The flood tide fills a pond that drives a wheel as it drains|Working hours follow the moon
gas lighting|Candles and lamps gave dim, dear light|Gas from coal is piped to fixed burners|A leak in a closed room is deadly
steam turbines|Pistons shake and waste power|Jets of steam spin bladed wheels smoothly at great speed|A thrown blade destroys the machine
horse domestication|People moved at the pace of their own feet|Tamed horses carry riders and draw loads|The horse gives raiders the same speed
potter's wheel|Coiled pots are slow and uneven|A spinning table lets the hands raise a true round vessel|Speed favours the workshop over the home potter
wheel|Loads were dragged or carried|A disc turning on an axle rolls weight instead of scraping it|It is useless without a passable track
star lore|Night travel and seasons had no guide|Known risings of stars give direction and time of year|Clouds withhold it
alloying|Pure copper is too soft to hold an edge|Melting metals together gives a harder stuff than either|The proportions are a secret easily lost
composting|Manure and waste piled up while fields thinned|Rotting them in heaps makes rich earth to spread|A badly tended heap breeds flies and disease
lime mortar|Dry stone walls shift|Burnt limestone slaked with water binds the joints and hardens in air|It sets slowly, and wet weather undoes it
surveying|Boundaries and levels were matters of opinion|Cords, sighting staves and reckoning fix lengths, angles and falls|Stakes can be moved by night
music and dance|A group needs a way to feel as one|Rhythm and pipe set many bodies moving together|It serves war drums as well as weddings
crucible furnaces|Metal touching fuel comes out uneven|Sealed clay pots in a fierce fire melt it cleanly through|Each pot holds little
lateen sails|Square sails cannot work against the wind|A slanted triangular sail lets a ship tack toward where the wind comes from|It is awkward to shift in a gale
alchemy|Substances changed in ways nobody had explored|Heating, dissolving and distilling yield new materials and careful apparatus|Its hope of gold leads it to secrecy and fraud
magnetism|Lodestone was a curiosity|Its pull can be passed to iron and its direction studied|Why it pulls remains unexplained
treaties and envoys|Every quarrel between realms had to be fought out|Accredited messengers and written terms allow bargains that bind|A treaty lasts as long as interest does
double-entry bookkeeping|A merchant could not tell profit from cash in hand|Each transaction is entered twice so that errors show as imbalance|Balanced books can still record lies
sternpost rudder|Steering oars fail on large ships|A hinged blade at the stern turns a heavy hull|A broken pintle at sea leaves the ship helpless
screw and lathe|Round and threaded parts could not be made true|A turning workpiece is cut by a guided tool|The first true screw is the hardest to make
seed drill|Broadcast seed is wasted on birds and stones|A machine sets it in rows at an even depth|It chokes on rough or wet ground
mine pumps|Buckets could not keep pace with water|Engines work rods that lift it from great depth|They burn much of the coal they help to win
ballistics|Gunners aimed by habit|Calculation of a shot's curve gives elevation for distance|Wind and powder vary from the table
iron hulls|Wooden ships could not grow past a certain length|Riveted plates make larger, stronger, roomier vessels|Iron fouls, rusts and confuses the compass
thermodynamics|Engines were improved by tinkering|The laws relating heat and work show the limit of any engine|It shows the limit and not how to reach it
`;

/** technique -> how it is done|where it goes wrong */
const TECHNIQUES = `
contour planting|Rows follow the level of the land, so each furrow holds rain instead of spilling it downhill|A badly traced line gathers water into one gully
seed selection|Seed is kept from the plants that did best rather than from whatever is left in the sack|Choosing for size alone can lose hardiness
composting|Waste is heaped, turned and kept damp until it crumbles into dark earth|A cold, airless heap only stinks
mulching|Straw or leaves laid over the soil keep moisture in and weeds down|The same cover shelters slugs and mice
drainage channels|Shallow cuts give standing water somewhere to go|Channels silt up unless cleared each season
water scheduling|Each plot takes water in turn for a set time|The plot at the tail of the line is cheated unless someone watches
intercropping|Two crops share one field so that each covers the other's weakness|Harvesting one can trample the other
fallow management|Resting ground is grazed or sown with cover rather than abandoned|The pressure to plough it early is strong in a hungry year
terracing|Slopes are cut into level steps held by walls|One failed wall takes those below it
soil amendments|Ash, lime or marl are added where the soil lacks them|Adding without testing can sour good land
drying racks|Food is spread on raised frames where air passes above and below|A damp week spoils the whole rack
salt curing|Layers of salt draw out the water that rot requires|Skimping on salt is discovered too late
smoking chambers|A closed room fed with slow smoke preserves evenly|Too hot a fire cooks what was meant to keep
sealed jars|Food is closed from air and pests in stoppered vessels|One cracked seal is not seen until opening
cool cellars|Stores are kept underground where heat and frost barely reach|Damp walls breed mould
fermentation|Allowing the right souring keeps out the wrong one|A spoiled starter passes to every batch
pest exclusion|Gaps are stopped, thresholds raised and stores swept|Vigilance lapses when nothing has been seen for a while
moisture checks|Samples are felt, weighed and opened before and during storage|Testing only the top misses the wet heart of the heap
stock rotation|The oldest goods leave first|New deliveries stacked in front defeat it in a week
raised storage|Floors stand on stilts or stones above damp and rats|A plank left leaning against it serves as a ladder
settling basins|Water rests in a pool until grit sinks|A basin never emptied becomes the source of the foulness
sand filtration|Water passes slowly down through graded sand|Hurrying the flow lets the dirt through
covered conduits|Channels are roofed against leaves, beasts and spite|A covered fault is harder to find
sluice gates|Sliding boards measure out or shut off the flow|Whoever holds the handle holds the neighbours
cistern lining|Plaster or clay seals the tank walls|Hairline cracks lose water unnoticed
leak detection|Levels are marked and compared, and wet ground investigated|Small losses are dismissed until the wall slumps
gravity channels|A constant slight fall moves water without labour|Too steep scours and too flat stagnates
overflow drains|A safe way out is provided for the flood|A blocked spill turns a full tank into a broken one
inspection shafts|Openings at intervals let a worker reach the channel|An uncovered shaft swallows children and rubbish
water lifting|Wheels, levers and ropes raise water above its level|The labour never ends
wound cleaning|Dirt and dead matter are washed out before anything covers the wound|Washing with foul water is worse than not washing
patient observation|The sick are looked at on a schedule and changes noted|An observer who expects recovery sees it
splint fitting|A broken limb is held straight and still while it knits|Bound too tight it starves the flesh
clean dressing|Fresh boiled cloth is applied and changed|Reusing cloth returns the rot
symptom recording|Complaints and signs are written with dates|Records nobody reads help nobody
rest scheduling|Sleep, food and movement are planned for the convalescent|Families send them back to work early
caregiver training|Those who tend are taught the signs of danger|Training fades without practice
instrument cleaning|Tools are scrubbed and boiled between patients|Haste skips the step
recovery monitoring|The recovered are seen again after they leave|Those who feel well do not come back
patient triage|The gravest who can be saved are treated first|Someone must be told to wait
waste collection|Carts take refuse away on fixed days|A missed week undoes a month
latrine maintenance|Pits are emptied, limed and moved|The work is despised and therefore neglected
water inspection|Wells are tasted, smelled and watched for sudden sickness among users|Clear water can still be deadly
case reporting|Healers send word of new illness to one place|Towns hide cases to keep their markets open
ventilation|Openings are placed so that air passes through|Shutters are closed at the first chill
food inspection|Sellers' goods are examined and the bad condemned|Inspectors accept a gift of the best cut
vermin control|Nests are destroyed and food denied to rats and flies|Poison finds the wrong animals
laundry routines|Bedding and clothes are boiled regularly|Fuel for hot water is the first economy
isolation planning|Rooms and attendants are chosen before the sickness comes|Families will not give up their sick
burial safeguards|The dead are handled with care and laid away from water|Custom resists haste with the dead
standard gauges|Every worker checks parts against the same measure|A worn gauge misleads the whole shop
tool sharpening|Edges are dressed on a schedule, before they fail|Grinding too eagerly eats the tool
jig fixtures|A frame holds the work so each piece is cut alike|A crooked jig makes identical mistakes
quality sampling|A few pieces from each lot are tested hard|The untested piece may be the bad one
workshop scheduling|Tasks are ordered so no hand waits on another|A plan with no slack breaks at the first illness
material sorting|Stock is graded before use|Grades drift when supply is short
furnace insulation|Thicker, layered walls hold the heat in|A hidden hot spot burns through
pattern templates|Shapes are traced from a master|Copies of copies creep out of true
repair manuals|Faults and their remedies are written down|The book lags behind the machine
batch production|Many of one thing are made before changing over|A flaw is repeated through the whole batch
route surveying|The way is walked and measured before it is used|A survey in summer misses the spring flood
load balancing|Weight is spread evenly over beast and axle|Greed adds one more sack
waystation planning|Halts with water and fodder are spaced a day apart|A dry well breaks the chain
drainage maintenance|Ditches and culverts are cleared before the rains|Nobody thanks the man who clears a ditch
distance markers|Posts tell how far has been come|Moved or fallen posts mislead
traffic scheduling|Narrow stretches are used by turns|The impatient ignore the turn
cargo records|Loads are listed at departure and checked on arrival|The list is altered along with the load
repair depots|Spare wheels and tackle wait at fixed points|Stores are pilfered
hazard mapping|Known slides, fords and ambush places are marked|Yesterday's map omits today's danger
relay services|Fresh beasts and riders take over at each stage|The cost mounts with every station
defensive surveying|The ground is studied for where an attack would come|The surveyor thinks like a defender and not like the enemy
supply accounting|Every ration and arrow is counted in and out|Officers inflate their rolls
equipment inspection|Arms and harness are examined on set days|Gear is borrowed to pass inspection
signal drills|Flags, horns and fires are practised until understood|A signal the enemy learns becomes his weapon
camp layout|Lines, latrines and gates sit where every man expects them|A fixed plan can be studied from a hill
bridge planning|Materials and sites are chosen before the river is reached|Flood changes the site
field entrenchment|Troops dig before they rest|Tired men dig shallow
reserve provisioning|A store is kept back that may not be touched|It is touched
evacuation routes|Ways out are chosen and kept clear|People flee by the road they know
unit coordination|Companies agree on who moves when|The plan fails at the first missed message
indexed records|Each document gets a mark that leads back to it|A misfiled sheet is as good as burnt
comparative observations|Like cases are set side by side|Cases are never quite alike
error checking|A second hand repeats the work|Both copy the same source and agree in error
worked examples|A solved case is shown step by step|Students memorise the example and not the method
standard notation|Writers agree on the same signs|Rival schools keep their own
translation glossaries|Terms of art are listed with their equivalents|A word rarely has one equal
teaching demonstrations|The thing is done in front of the learners|The demonstration that fails is remembered longest
catalog systems|Holdings are arranged by a scheme anyone can follow|The scheme cannot foresee new subjects
measurement tables|Results once calculated are set down for reuse|One misprint propagates for years
replicated trials|The same test is run several times and in several places|It costs several times as much
audited accounts|Books are checked by someone who did not write them|The auditor dines with the bookkeeper
standard contracts|Common agreements share fixed wording|Unusual cases are forced into usual words
duplicate archives|A second copy is lodged elsewhere|The copies diverge
public registers|Titles and obligations are entered where anyone may look|Errors become official
appeal procedures|A decision can be heard again by another|The rich appeal and the poor accept
scheduled inspections|Visits fall on known days|So does the tidying
budget forecasts|Income and need are estimated before the year|Hope is entered as income
inventory ledgers|What is held is written and counted against the writing|The count is skipped
receipt systems|Every payment leaves a mark with both parties|Those who cannot read are easily cheated
appointment records|Who holds which post, and from when, is written|Favourites appear in posts that do not exist
`;

/** application -> what is particular about working there */
const CONTEXTS = `
river farms|the ground is rich but floods without much warning
hillside farms|every shower tries to carry the soil downhill
dryland farms|water is the whole difficulty and every drop is counted
village gardens|plots are tiny and tended between other work
orchards|a mistake is not corrected until the trees bear again
pastures|animals trample and graze whatever is arranged for them
vegetable plots|crops are quick, thirsty and tender
grain fields|the scale is large and the harvest window short
seed nurseries|a loss this year is a loss of next year's crop as well
estate farms|the work is done by hired hands who do not own the result
grain depots|the quantities are great and a small fault multiplies
fishing ports|the catch arrives all at once and will not wait
market stores|goods turn over quickly and pass through many hands
army kitchens|hundreds must be fed on the march
village pantries|each household has little space and less fuel
fruit stores|one bad fruit ripens the rest
vegetable stores|damp and cold do as much harm as vermin
winter provisions|what is put by in autumn cannot be replaced until spring
caravan provisions|everything must survive jolting, heat and weeks on the road
public kitchens|those who eat there have nowhere else to go
town wells|thousands draw from the same shaft
village wells|upkeep falls on whoever is free to do it
market districts|crowds, animals and refuse share a few streets
bathhouses|warm water and many bodies meet all day
public fountains|the water is open to every hand and bucket
hill settlements|water must be raised or caught, for it runs away
fortresses|the supply must hold through a siege
river settlements|the source of water is also the drain
workshop districts|dyes, offal and slag find their way into the ground
farm settlements|houses are scattered and help is far off
rural clinics|there is one healer, if that, and few supplies
town clinics|the queue is long and the time for each patient short
field hospitals|the wounded arrive in numbers and in the dark
port clinics|patients bring ailments from places nobody knows
child care wards|the patients cannot say where it hurts
elder care wards|recovery is slow and several ills come together
traveler shelters|patients leave before anyone learns the outcome
mining clinics|crushed limbs and choked lungs are ordinary
workshop infirmaries|burns and cuts must be dealt with beside the work
public hospitals|the wards are full of those who came late
army camps|many sleep close and a fever moves through in days
port districts|every ship is a possible source
schools|children carry home whatever they catch
crowded housing|there is no spare room to put anyone apart
caravan stops|strangers share water and floor for one night
prisons|those inside have no power to protect themselves
mining settlements|the town grew faster than its drains
refugee shelters|people arrive weakened and with nothing
woodworking|the material moves with the season
masonry|pieces are heavy and errors are set in stone
metalworking|the work is hot and cannot pause
pottery workshops|faults show only after firing
textile workshops|long runs hide a slack thread until the end
leatherworking|no two hides are alike
shipbuilding|a single weak joint can sink the whole
cart building|the product must be mended far from where it was made
toolmaking|every flaw is passed on to the work the tool does
mill construction|the machine must run for years under strain
coastal routes|weather closes them without notice
river routes|the channel shifts between one season and the next
mountain routes|there is no room to pass and no second way
forest routes|the track vanishes under growth and fallen trees
grain routes|the loads are bulky and arrive all together
military routes|the traffic is heavy, urgent and watched
postal routes|speed matters more than weight
market routes|many small users share them and none will pay
mining routes|ore breaks axles and ruts the surface
frontier routes|help is days away and robbers are not
border garrisons|long boredom is broken by sudden alarm
river defenses|the enemy chooses the crossing
mountain defenses|a few can hold a pass but cannot be easily fed
coastal defenses|the attack may land anywhere
capital defenses|walls are long and politics is inside them
frontier patrols|small parties act alone for weeks
field armies|everything must move
siege forces|the camp stays long enough to breed sickness
convoy escorts|the guard is strung out along the whole column
militia formations|the men are farmers for most of the year
agricultural schools|the students already farm and doubt what is new
medical schools|error is paid for by a patient
navigation schools|lessons must hold on a rolling deck
engineering schools|students will one day be trusted with lives
astronomical study|observations accumulate across lifetimes
mathematical study|one slip spoils all that follows
craft schools|skill lives in the hands and resists writing
military schools|the examination is eventually a battle
merchant schools|the learner's own money will test the lesson
public libraries|readers of every sort must find things unaided
tax offices|everyone who comes would rather be elsewhere
grain boards|a wrong figure can mean hunger
market authorities|disputes must be settled before the stalls close
public works offices|money is spent long before anything can be shown
army supply offices|demand is sudden and fraud profitable
port authorities|papers come in many tongues and tides do not wait
village councils|everyone knows everyone and favours are remembered
land registries|a line in a book decides who eats from a field
relief offices|those in need arrive faster than they can be listed
trade courts|the parties may sail before the hearing
`;

const parse = text => new Map(text.trim().split('\n').map(line => { const [name, ...rest] = line.split('|'); return [name, rest]; }));
export const BASE_NOTES = parse(BASE);
export const TECHNIQUE_NOTES = parse(TECHNIQUES);
export const CONTEXT_NOTES = parse(CONTEXTS);
