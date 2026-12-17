# Wild World Zombie: research notes

Design research for an ORIGINAL game. Mechanics below are written as generic genre systems in our own words. No art, names, maps, text or UI from any game is copied.

Videos studied: 40 across 10 games. 33 were read in full from their transcripts; 7 more were studied through their chapter lists and descriptions. The video tool ran out of credits before the planned 60 to 70.

## Videos read in full (transcripts)

- **Project Zomboid:** mvCYWhSYS_k, 74g0Lb9-DY4, YTf3qnqc0mM, V3YoUDeXsvg, gmnkQ3ajYmY
- **7 Days to Die:** -eKSC5C7rE8, iN5obyAkSyw, AvzSHFDnho8, ToBtf1lqIDw, 1DWXq5Q-da0
- **State of Decay 2:** UXPU18QtVks, x05r-UZIzo8, gZ26nQ9T0us, VmP7QVfow7Y
- **DayZ:** LAQpzd6DQ84, 1z6FNOD0eJc, kZf-2xjMzjA, tgX_RpEpAx4
- **Last Day on Earth:** Ks79d2Hvo7U (almost no speech), Rd1r-x1d2uA, O6ZQ7hKyfP0
- **Unturned:** rjvVbcwj2sI, 7j-KJL-KuJM, QmnGL5zX18E
- **Into the Dead: Our Darkest Days:** MB2YUcZqlO0, WXj006W5cWg, Y-fCYqV-Nfc
- **Dying Light:** ZWjC394WPGw, zlJ9aV9BjWE
- **They Are Billions:** 1JJ9fiu5894, YzXeDDqywYo
- **Death Road to Canada:** D6xnLMouI9E, bTOdh3VZRww

## Videos studied through chapters and descriptions

- **Project Zomboid** (ETUHLVlcf38): Beginner day-1 guide: setting up a character build, early goals in the first week, new skill systems.
- **Project Zomboid** (WXwGeH6gKEQ): Teaching a brand new player: what confuses newcomers (UI, needs, first fights).
- **Project Zomboid** (if_QfqNo8DE): Full first-week supercut: priorities each day, decisions and mistakes in real time.
- **Project Zomboid** (HrvaIXggh1k): Complete beginner guide: sandbox options (population, power/water shutoff), occupations and traits, interface, stealth, looting, melee, needs, map reading, crafting a bag.
- **Project Zomboid** (Dxr7sHJR8N4): 50+ quick tips for the latest build.
- **Project Zomboid** (EVLlLlXVjGU): A total beginner surviving 7 days: typical early deaths and lessons.
- **7 Days to Die** (axnzB-CdVFQ): 80+ horde-base tips: structural stability, zombie pathing AI, ranged spitters, fighting position, electricity and traps, pathing shapes, rage mechanic, flying and dog enemies.


---

# Notes A: Survival-game systems from 9 video transcripts

Source set: 5 Project Zomboid videos, 4 7 Days to Die videos. All mechanics below are paraphrased as generic systems (no item, place or character names) for reference when designing an original zombie-survival game.

---

## 1. 74g0Lb9-DY4 (Project Zomboid)
Covers: a "no build, no perks" day-one playthrough arguing that survival comes from player knowledge and positioning, not character min-maxing.

- **Base placement by threat direction**: settle on the edge of a settlement so threats arrive mainly from one side; work outward in a radius from there.
- **Defer looting early**: keep carry weight low on day one because load reduces stamina and combat effectiveness; loot stays put and can be collected once the area is safe.
- **Body weight as a stat band**: there is a healthy weight range; under or over it gives penalties. Gaining weight is easier than losing it, so players overeat to the top of the band, then eat only to stop hunger and drift down.
- **Clothing vs heat**: in hot weather, fewer clothes slow fatigue and thirst; temperature directly scales water need and tiredness.
- **Shove and stomp**: a dedicated push knocks a zombie down; stomping or hitting a downed zombie's head kills it with no weapon wear. A downed zombie cannot rise while someone stands over it. Hits on prone targets land where the player's feet are, not where the weapon visually swings.
- **Weapon condition is visible and matters**: already-worn weapons are distrusted because a sudden break mid-fight causes panic; keep spares.
- **Pull enemies to cleared ground**: lure one or two at a time back to an area already cleared, instead of advancing into new groups and snowballing aggro.
- **Doors and fences as tools**: open a door and shove immediately so the zombie behind it falls; low fences make zombies climb and fall prone, giving free kills. Rule: one at a time, more than one means retreat (a second one lunges and knocks you down).
- **Exhaustion halves damage**: the first exhaustion tier cuts melee damage in half, so rest (even sitting in a car) before re-engaging.
- **Vehicles via keys + fuel**: keys found on zombies may belong to a vehicle far away; fuel is siphoned with a hose into any container and carried to a car.
- **Sleep quality modifiers**: placing a pillow on the bed improves sleep; sleep in a cleared perimeter after a last sweep.

## 2. YTf3qnqc0mM (Project Zomboid)
Covers: surviving the first in-game day in a recent major version, narrating decisions live, with focus on new systems (muscle strain, key weight, flyers).

- **Map available at spawn selection** shows key facility locations so new players can orient themselves.
- **Trait economy**: negative traits buy points for positive ones; strength raises damage, knockback and carry weight; a bravery-type trait reduces panic, which otherwise lowers accuracy and leads to more swings.
- **Muscle strain**: every swing, fence vault and strenuous action builds strain; strain is lower with higher weapon skill and lighter weapons. A health-panel indicator lets the player watch it; take smaller fights and rest.
- **Short day length**: one real hour per in-game day forces prioritising.
- **Timed broadcast XP**: TV shows at fixed in-game hours grant skill XP if the player is in front of the set; turn volume down because sound draws zombies.
- **Improvised backpack**: curtains can be crafted into a basic bag (+carry capacity); clothes rip into rags for bandages.
- **Keys have weight and can be renamed**; keys on wandering zombies may not match nearby buildings, so players name keys and mark them on the map.
- **Lower density near spawn, higher in loot-rich areas**: zombie distribution is tuned so starting suburbs are quiet and dense commercial strips are dangerous.
- **Harder-to-pull aggro**: zombies notice less readily, making sneaking viable; there is variation in zombie speed.
- **Discoverable flyers and annotated maps**: reading one permanently reveals a location on the world map, sometimes flagging a loot-rich stash house.
- **Bag stats**: each bag has capacity and an encumbrance-reduction percent; small belt pouches hold few items but reduce their weight heavily (good for meds).
- **House alarms**: entering some houses triggers an alarm that pulls zombies from a wide radius; leave instantly, break line of sight, use a basement.
- **Smell and corpse sickness**: a bad-smell indicator appears near corpses; staying too long causes sickness.
- **Auto-drink container**: a water bottle in the main inventory is sipped automatically; fridges and freezers slow spoilage, freezer slows it more.
- **Fatigue lowers damage** and alarms on a watch help keep a sleep schedule.

## 3. V3YoUDeXsvg (Project Zomboid)
Covers: a very long step-by-step "beginner from day one to first week" guide: spawn looting, a central meetup point, clearing a temporary base, first-week goals, skill grinding, water, power and base security.

- **Two-pane inventory UI**: personal inventory on one side, nearby containers (including a "floor" tile) on the other; fast scrolling through containers, multi-select, drag or double-click to move, a "loot all" button. Pausing is needed because time keeps running while the map is open.
- **Manual ground attack**: turning off auto-detection of prone vs standing attacks and using a modifier key to strike downward avoids misdirected swings.
- **Hotbar slots from equipment**: weapons attached to back or belt map to number keys for instant swapping; carrying several spare melee weapons is key since they break.
- **Kiting and herd "balling"**: zombies in the open cannot catch a walking player moving perpendicular or away; circle a group to bunch it, lead it a few houses away, then break line of sight behind buildings and trees to lose it. Short sprints shoulder-check a zombie out of the way.
- **Window and fence funnels**: opening every window of a large building makes zombies climb in one at a time and fall prone; always clear broken glass first (or be cut). Never vault blindly; a zombie may wait on the other side while you are locked in an animation.
- **Always have an exit plan** before opening a door; step back on opening to buy reaction time.
- **Doors as evidence**: zombies don't open doors, so leaving looted rooms open and personal rooms closed reveals intrusions.
- **Calorie deficit and weight**: starting underweight; ice cream and junk food recover weight fast; arrows on a weight readout show gain speed (fat-heavy food gives double gain).
- **Food spoilage tiers**: "fresh" items rot unless frozen; frozen food can be thawed in an oven; eating frozen food lowers mood; leaving a stove on starts a fire that can burn down the building.
- **Magazines vs books**: magazines read in minutes and unlock single recipes (e.g. generator use); skill books take hours and grant a large XP multiplier for a skill level band. Items show read/unread status.
- **XP grinding through disassembly**: dismantling furniture (beds best) gives carpentry XP and materials (planks, nails, scrap); failure still gives XP. Electronics skill comes from dismantling watches, gadgets and lamps.
- **Moodles**: icons for thirst, hunger, pain, boredom, sadness, anxiety (smoking craving), wetness from sweat, overweight load, tiredness. Being indoors too long breeds boredom.
- **Encumbrance**: severe overload causes ongoing health damage down to a floor, then regenerates.
- **Vehicles**: check ignitions and glove boxes for keys; smash the passenger window to keep the driver side intact; swap seats inside to trick zombies; siphon fuel; trunks hold far more than backpacks; towing moves blocking cars; horn pulls zombies from a very long range. Hotwiring needs minimum electrical and mechanical skill; failed attempts just cost time.
- **Mechanics XP via part swaps**: removing and reinstalling low-risk parts (radio, battery, lights) on junk cars gives XP, with a per-car cooldown of roughly a day; risky parts can be damaged at low skill. Repaired parts lose max condition each time.
- **Utilities shut off**: water and power fail some days in. Solutions: rain collector barrels (carpentry tier), plumbed into a sink below via a wrench, which also purifies water; raw rainwater is tainted. Generators need a magazine to connect, run on fuel, degrade slowly, must be outdoors (fumes), and make noise. A generator can also power fuel pumps.
- **Build rules**: floor tiles and stairs via carpentry; building only extends from certain wall sides; stackable storage crates; furniture can be picked up with a chance to break based on skill.
- **Base hardening**: barricade windows with up to four planks each side (more blocks vision); sheet ropes as climbable escape routes zombies can't use; removing stair-top floor tiles to make an upstairs unreachable.
- **Helicopter event**: a one-time event several days in that circles and drags zombies to a spotted player for hours; hide indoors or leave town by car.
- **Corpse management**: several corpses indoors cause sickness for the whole building; carry them out; flies indicate a dangerous pile outdoors.
- **Ambient gunfire/noises** in the world attract zombies to that direction and can pull them past your base.

## 4. gmnkQ3ajYmY (Project Zomboid)
Covers: a beginner build and long first-day tutorial explaining many hidden numbers: injuries, endurance, weapon categories, durability, world timers.

- **Injury lethality**: a bite is always fatal; a laceration and a scratch each carry a smaller chance of infection death. Philosophy: "don't get hit" beats healing traits.
- **Skill learning rate is fixed at character creation**: a starting point in a skill multiplies XP gain for the whole game; gaining a level in play doesn't raise the rate.
- **Nimble-style skill** governs movement speed while in combat stance, letting players back-pedal while swinging.
- **Endurance**: running drains it; once below a threshold the character is "out of breath" and melee damage halves, creating a death spiral; disengage at that point.
- **XP from damage**: weapon XP scales with damage dealt, so finishing downed zombies with the weapon (head strike) levels skill faster; stomp only to save rare weapons.
- **Vision cone + hearing radius**: the player sees only within a forward cone blocked by walls and trees, plus a short "sonar" awareness radius behind; aiming extends view distance; directional audio matters.
- **Panic**: zombies behind you increase panic; it falls as kills accumulate and over time.
- **Weapon categories**: long blunt (common, durable), short blunt (common, short reach), axes (strong, rare, one- and two-handed variants), short blades (fragile, short), spears (crafted, fragile), long blades (rare), guns (loud, two skills: aiming and reloading). Long-reach shovel-type weapons buy safety but swing slower.
- **Weapon parts**: some weapons have head and handle condition plus sharpness; a sharpening tool restores sharpness up to head condition, with a maintenance-skill roll that can damage the head.
- **One-handed vs two-handed + light**: once power fails, nights require a hand for a flashlight unless a chest-mounted light is found, which favours one-handed weapons.
- **Armor tradeoffs**: heavy protective jackets add bite/scratch defense by body part but slow running and attack speed and cause overheating.
- **Stimulant economy**: coffee from a machine restores fatigue more efficiently than improvised brewing; multi-charge consumables.
- **Mixing liquids** (e.g. diluting alcohol into water) to microdose mood benefits.
- **Infection treatment**: disinfect, then bandage; sutures for deep cuts.
- **Emergency radio frequency**: an hourly broadcast gives weather and warns of the helicopter event and of power failure a couple of days ahead.
- **World timers**: zombie population peaks around day 28; power cuts somewhere between days 14 and 30; building alarms die after power and battery fail; zombies migrate between adjacent cells roughly every 12 hours even with respawn off; houses increasingly appear pre-looted up to ~day 90; corpses despawn after ~9 days; vegetation "erosion" grows trees over dirt roads for ~200 days.
- **Lazy world generation**: buildings and zombies are generated when a tile is first entered and then persist, so exploring early locks in low density.
- **Drag-down**: being grabbed by two or three zombies at once is an instant kill.
- **Big fences can be broken** by large crowds (around 25+).
- **Time scale**: one in-game day lasts about 90 real minutes by default.

## 5. mvCYWhSYS_k (Project Zomboid)
Covers: a quick first-day starter guide on controls, priorities (bag, weapon, bandages), map notes and safehouse basics.

- **First priorities**: something to carry loot, a weapon, a way to bandage; then safehouse, stockpile, barricade materials, vehicle and fuel.
- **Curtains as sight blockers**: closing curtains stops zombies seeing you; the sheet can become a bag, rags or a rope.
- **Corpse looting**: drag a corpse's items to the floor tile, then pick what you need; worn clothing can be compared via a body protection screen.
- **Noise control**: a shout key pulls attention from a range (a whisper when crouched); crouching makes you stealthier and trains sneak skill.
- **Attached items weigh less** than carried ones; held items in hands also count less.
- **Dirty vs clean rags**: ripping dirty clothing gives unsafe rags; sterilising rags or finding real bandages is better.
- **Health panel**: shows each wound by body part; scratches need cleaning and bandaging; lacerations bleed faster; bites are fatal and incurable (multiplayer tip: spend the remaining time helping friends).
- **Map annotation**: with a pen, player places icons and text notes on the map (cleared houses, fuel cans, generators, stash houses); eraser removes them.
- **Vision**: things behind the character are not shown unless very close; turning to look reveals them.
- **Walk, don't sprint**: an unhurt, unencumbered player outwalks zombies; brief sprints only to avoid being grabbed; walk behind a couple of buildings to break pursuit.
- **Furniture can be moved**; washers clean clothes but are noisy.
- **Safehouse criteria**: two stories, open interior, fence or isolation; for the night keep one light on in the bedroom, close all windows, curtains and doors to buy waking time; loud nearby events wake you.
- **Vehicle check**: open the hood to see fuel level and part condition; low engine condition means unreliable starts; a specialist starting profession can hotwire immediately.

## 6. -eKSC5C7rE8 (7 Days to Die)
Covers: a long compilation of tip videos: first days, structural integrity, farming (sustainable and "burn-your-seeds"), resources and workstations, POIs and quests, perks, loot stage, temperature/storms/smell, zombie types, XP and money methods, best locations per tier.

- **Tutorial challenge pays skill points**: harvesting basic materials and crafting a primitive outfit unlocks four points; a challenge list continues to teach systems and pays XP and rewards.
- **Attribute-perk tree**: five attributes each gate a cluster of perks; sticking to one attribute early is stronger than spreading points. Perks raise weapon damage, knockdown and stun chances, stamina efficiency, and loot odds for related items.
- **Combat rules**: aim for the head; heavy attacks do more damage/knockdown but pause stamina regen; keep moving backwards; keep stamina above half; throw stones to distract unaware zombies.
- **Trader hubs**: safe compounds immune to zombie damage, closed at night; sell items for currency (each currency unit also grants XP); buy food, water, tools; quests by tier; trade inventory restocks every few days; traders buy only limited stacks per cycle.
- **Quests**: activate a marker to start; leaving the area fails it; quest types include dig-up-supplies (a shrinking search ring), fetch, clear and infested variants. Ten completions of a tier unlock the next and give a reward (e.g. a bicycle).
- **POI dungeons**: buildings are linear dungeons with a designed route, spawn triggers, trap rooms and an end loot room; skull icons show tier 1-5; harder biomes have their own difficulty icons.
- **Structural integrity**: blocks either provide vertical support or not; every block needs a chain to bedrock; horizontal support vs mass decides how far blocks can cantilever, per face; a placement ghost changes colour as a warning. Zombies target the weakest support pillars when they can't path to you.
- **Farming**: farm plot blocks need light above; crops take two in-game days; wild crops give one item, farmed crops more; seeds cost several crops; a perk is needed for sustainability; reuse free farm plots in existing buildings; "burning seeds" from loot into free plots for food without sustainability.
- **Resource nodes** shown as coloured dots on the map; eight mineable resources; harvestable wild plants differ by biome.
- **Workstation ladder**: forge (smelts scrap into forged iron, needs several magazines to unlock), workbench, mixer for concrete, chemistry station; tools add-ons (bellows speed smelting, anvil speeds crafting, crucible unlocks steel). Salvage tools come in three tiers.
- **Loot stage**: a number derived from level plus biome and building-tier modifiers plus gear/perk/consumable boosts decides quality of drops; item tiers unlock at thresholds; perks in a weapon skill raise that weapon's drop chance.
- **Temperature, storms, smell**: ambient and body temperature; cold raises food use, heat raises water use, both slow movement; fire sources, clothing liners and consumables add resistance. Storms make zombies faster and more aggressive but drop extra loot bags. Carrying raw meat or eating rich food emits a smell radius that draws zombies; bathing or going indoors removes or reduces it.
- **Zombie archetypes**: light (fast, weak), tough, heavy (double health/damage, slow), feral (glowing eyes, always run), radiated (regenerate, resist crowd control), charged/infernal (huge block damage), animals (dogs can't climb ladders; vultures attack when you're hurt), ranged spitters that explode at half health, biome specials (fire, bug spit, rock throw, radiation), demolition zombies with a detonatable chest charge, screamers spawned by heat/activity that summon hordes, wall-jumping spiders.
- **XP sources**: salvaging and selling, mining (most consistent), building upgrades, kills, quests; multiplier gear and consumables stack.
- **Money loops**: maximise discount buffs, salvage cars and craft components into higher-value parts, or farm a high-value crop.

## 7. iN5obyAkSyw (7 Days to Die)
Covers: a concise "first couple of days" guide: tutorial points, starting build, trader, food, water and shelter, questing toward the bicycle, prepping for the first horde night.

- **Primitive armor set** costs almost nothing and gives meaningful damage resistance at the start.
- **Exploit-like harvest order**: opening then breaking a nest yields both contents and extra material.
- **Risky harvestables**: stumps can spawn hostile insects but also yield a cure item for infection.
- **Gore piles** give bones for an early bone knife that also skins animals.
- **Stash crate near the trader**: building inside the safe hub is blocked and you're expelled at night, so drop non-essentials in a crate outside to avoid encumbrance (which slows you).
- **Mailboxes along roads** carry skill magazines.
- **Starter base**: take a tier-1 building, clear it along its intended route, then place bedroll, campfire and crate in a secure upstairs room; a bedroll or land claim adds a compass marker.
- **Night shift**: at 22:00 zombies start running and harder ones spawn; stay in, craft, sort storage.
- **Water loop**: empty jars filled at any water source, boiled at a campfire with a cooking pot into drinkable water.
- **Cooking unlocks via magazines**; grilled and baked staples are early food; dry foods cost water.
- **Smell icon after eating** makes zombies more aggressive; crouch in water to wash it off; bundle meat to hide its smell.
- **Seven-day horde cycle**: at 22:00 on every seventh day a horde comes until 04:00; prepare ammo and building materials or hold a stone rooftop.

## 8. AvzSHFDnho8 (7 Days to Die)
Covers: an expert's efficient day-one route: tutorial, targeted perks, looting specific building types, rushing forge, wrench and workbench by morning of day two.

- **Perk point banking**: delaying a spare point because spreading perks dilutes which skill magazines drop.
- **Lockpicking perk** raises odds of finding forge magazines; salvage perk raises tool drops.
- **Never dig straight down** on a buried-supply quest: zombies spawn after the chest is taken.
- **Storage drops in the road** to avoid stinking up the area and carrying weight.
- **Bleed damage on knife hits** lets you stab and back off while damage ticks.
- **Vehicles as loot containers**: searching wrecks yields mechanical parts, tape, rarely a wrench.
- **Target loot by building type**: daycares and offices for magazines and leather chairs; fire trucks for a specific book; gas stations for salvage magazines; high-tier buildings have a locked final chest.
- **Spike traps** placed in a doorway let tough zombies hurt themselves (no XP for trap kills).
- **Remove the ladder** to a rooftop hideout so zombies can't reach you at night.
- **Smelt overnight**: forge runs while you sort and craft inside; crafting progress continues in queue.
- **Screamer spawns** when activity/heat builds up; kill before it screams or it summons more.

## 9. ToBtf1lqIDw (7 Days to Die)
Covers: horde-base design theory: pathing, structural stability, rage mode, threat types, base archetypes, design elements, traps, and a live stress test.

- **Zombie pathing**: on the same level they take the path of least resistance, preferring the weakest blocks and doors (within reason); if you are above or below they seek the easiest route up/down, and if none exists they tunnel or attack your supports.
- **Bedrock support**: an uninterrupted column of solid material down to the indestructible bottom layer is needed for stability; a visualiser colours blocks green to red.
- **Rage/destroy-area mode**: zombies that fall a certain distance may start chewing the base for a few seconds; damaging them or a water pool at the bottom prevents it.
- **Threat types by horde stage**: regular zombies, birds that dive from above, jumping spiders, acid-spitting cops that see you through glass, armored demolition zombies with a large blast.
- **Base archetypes**: ground "turtle", tower on stilts, hybrid with a path up (best for melee funnel), underground bunker, and exploit "AFK loop" bases.
- **Fighting position**: at least two blocks between you and zombies; shoot-through and repair-through blocks; high-HP hatches; fallback positions and switch-powered hatches to regulate traffic.
- **Pits** catch falling zombies (combine with a grenade chute); steps shaped to stop zombies attacking ramp sides; obstacles that force jumps cause bottlenecks and falls.
- **Fall damage** starts around 10 blocks and caps as a percentage of max health.
- **Traps**: electric fences stun (the receiving post takes damage; wire posts individually), blade traps best where you can repair them, spikes thin the horde but give no XP, dart traps on triggers, switches, motion sensors or tripwires; turrets with alternate ammo.
- **Explosion shielding**: any block placed in front protects the block behind it from blast.
- **Vehicle use on horde night** spawns fast birds to stop players just driving away.

---

## Cross-video takeaways (for a small mobile-friendly 2.5D zombie survival game)

1. **Make the shove-then-finish loop the core of combat.** A cheap push that knocks a single zombie down, followed by a ground finisher, is readable on touch (two buttons) and creates skill expression without precision aiming. Standing on a downed zombie should pin it.
2. **Stamina is the real health bar.** A visible stamina ring that halves damage when empty (and recovers when resting or sitting) teaches players to pick fights, retreat and pace themselves, which both games rely on heavily.
3. **One bite ends the run; scratches are a gamble.** A clear wound ladder (scratch, cut, bite) with treatment items gives tension and a strong reason to avoid being surrounded. Offer a softer mode for casual players.
4. **Two or more grabbing at once is lethal.** Teach and enforce "one at a time" with a drag-down rule; funnels (fences, windows, doorways) should be the main tactical toy, since they naturally create one-at-a-time fights.
5. **Noise and sight should be simple, visible systems.** Show a noise ring when shouting, smashing glass, firing, running vehicles or triggering alarms; use a forward vision cone plus a small rear awareness radius. Breaking line of sight behind buildings should lose pursuers.
6. **Use weight + bags instead of slot grids.** Capacity plus an encumbrance-reduction percent per bag, auto-use items in the main inventory (water bottle sips), and a single "loot all/quick move" button keep inventory light on mobile. Overload should slow you, then hurt you.
7. **Day/night and a fixed horde calendar give structure.** Zombies running at night and a scheduled big horde every N days create a natural loop of scavenge by day, fortify and craft at night, survive the horde. Show a countdown on the HUD.
8. **Give the world a few timed "turning points."** Power and water failing after a random window, a one-off event that drags zombies to a spotted player, and population peaking after a few weeks make early days urgent and later days about self-sufficiency. Telegraph them through an in-game radio.
9. **Utilities as a mid-game goal.** Rain collectors plus a simple plumbing step for safe water, and a fuel-hungry, noisy generator for power, are great base-building goals that are easy to represent with a handful of placeable objects.
10. **Base defense = barricades + pathing logic.** Zombies should target the weakest barrier (doors, planks) on their path and attack supports if they can't reach you. Boarded windows with stacked planks, removable stairs/ladders and single funnel entries map well to a tile grid.
11. **Progression through reading and doing.** Skill XP from actions (dismantling, repairing, fighting) multiplied by found books or magazines, plus magazines that unlock single recipes, creates a satisfying "find it, then grind it" loop that suits short mobile sessions.
12. **Weapons wear out; carry spares.** Durability with a visible bar, category trade-offs (reach vs speed vs durability vs noise), and stomps as a durability-free option keep looting meaningful.
13. **Map notes and discoveries.** Let players drop icons on the map (fuel, generator, cleared house) and reveal locations by reading found maps or flyers. It is cheap to build and makes the world feel personal.
14. **Tiered buildings with an end loot room.** Skull-tier difficulty labels, a designed route through each building and a reward room at the end turn exploration into short, mobile-sized dungeon runs; loot quality can scale with player level and location tier.
15. **Body needs stay simple.** Hunger, thirst, tiredness and a mood stat with clear icons ("moodles") and a weight band are enough. Food freshness (fresh, stale, rotten; slowed by fridge or freezer) and cooking add depth without micromanagement. Smell from food or meat drawing zombies is a neat optional twist.


---

# Notes B: zombie-survival game systems (from 8 video transcripts)

All mechanics below are paraphrased as generic systems. Names of items, places and characters have been left out on purpose.

---

## 1DWXq5Q-da0 (7 Days to Die)
**Covers:** a step-by-step guide to building a defensive base for the scheduled horde night: materials, structural rules, and how to steer zombies into a kill zone.

- **Scheduled horde night is the core pacing beat.** Every N days a large horde comes straight for the player, so the days in between are spent gathering and preparing. A clock everyone knows about creates tension and gives prep a purpose.
- **Tiered block upgrades.** A cheap frame block gets upgraded in stages (wood, then stone, then concrete, then steel). Each stage costs more material and adds more hit points. A better tool does each upgrade in fewer hits (crude tool 3 hits, hammer 2, powered tool 1), so tools are a progression path of their own.
- **Material chains.** Top-tier blocks need a crafted material made from three inputs, one of which comes from a rare crafting station found through a schematic or a perk. Basic inputs come from breaking world objects (trees, rubble, loot pallets) or from a pocket craft. Gather points in buildings, such as pallets at worksites, are a key source.
- **Structural integrity.** Each block has a weight and a support value. An overhang can only reach so far before the structure collapses. The game shows load with a colour tint on the block being placed (white, yellow, then pink means it will fall). Anything touching the ground counts as fully supported. Players read the colour instead of doing the maths.
- **Zombie pathfinding targets the weakest route.** The AI finds the single easiest way to reach the player and digs at it. The design answer is to give them exactly one deliberate path: a ramp up to a raised walkway that ends at a barrier the player can hit through. Zombies that cannot reach the player sometimes attack the building instead, so load-bearing pillars need the strongest material.
- **Put strong material only where zombies hit.** Spend scarce top-tier material on surfaces that face zombies and on the supports under them, including the ground under pillars. Leave everything else as cheap wood. Making players decide where to spend scarce material is a satisfying puzzle.
- **Barrier geometry matters.** Zombies can crawl through 1-block gaps and climb on each other. Offset half-plates leave gaps the player can hit or shoot through but are too small to crawl through. Angled pieces above the barrier push climbers back. Ladders that start 2 blocks off the ground keep zombies out, because they cannot jump to reach the first rung.
- **Special enemy types.** Flying horde members attack from above, so the roof needs spikes (a passive trap that kills them on contact) or a grate to shoot through. Dog-type enemies have small hitboxes. Vomiting or explosive types can do damage at range.
- **Melee-only base pattern.** A narrow raised corridor with hinged hatches in the floor. Open hatches act as barriers and leave gaps to strike through. If one breaks, step back to the next hatch. Staggered zombies fall off the edge, which clears space on its own.
- **Repair during the fight.** The player can repair barricades while the wave is attacking, which turns horde night into active maintenance instead of something the player just watches.
- **Quality of life:** a block-shape menu, copying a block's shape and rotation, and an escape exit at the back onto a vehicle.

## UXPU18QtVks (State of Decay 2)
**Covers:** about 46 lesser-known tips, mechanics and numbers: vehicles, special zombies, weapon noise, AI companions, community systems, outposts and healing.

- **Vehicles are weapons, storage and a risk.** Ramming kills most enemies, and reversing protects the engine. Zombies grab the doors and the engine, so the player parks with the engine against a wall. A burning car explodes on a fixed timer (about 15 s), which gives time to escape. A vehicle stuck-reset costs a share of its fuel. Fences and crops do no damage to vehicles.
- **Noise is a resource on hard difficulty.** Loud weapons draw large hordes, so suppressed weapons are the norm. All suppressor tiers muffle the same amount; higher tiers only wear the gun more slowly. AI allies make much less noise than the player, so loud guns are best given to base defenders.
- **AI companions follow simple rules.** Entering stealth makes followers stop fighting. AI allies take half damage and infection, and they use no ammo from the shared stock. That makes them helpful without adding micromanagement.
- **Health gates on bosses.** Tank-type specials cannot die to fewer than a fixed number of hits, and burst damage from explosives is capped per phase. Fast hunter specials regenerate quickly and go immune for a moment after each headshot. Fire stuns them but has to be kept up. Nest structures do not regenerate, but each one destroyed makes the remaining nests more heavily guarded.
- **Explosive damage does not stack on nests.** Multiple explosives used at the same time against a nest do not add up, so they must be used one after another. They do stack against tank specials. A rule like this rewards players who learn the system.
- **Community standing scales difficulty.** Missions and special kills raise standing, and higher standing spawns more specials and hordes. Experienced players delay the extra content to build the base first, which makes this a self-paced difficulty dial.
- **Outposts work as remote stash access points.** Several claimed buildings across the map let the player deposit loot, swap characters and get supplies without returning to the main base. Outposts in each corner of the map cut down on backtracking.
- **Infection has a pause button.** Putting an infected character in the base infirmary freezes the infection countdown until a cure exists. A stay in the infirmary also raises that character's morale.
- **Weapon durability:** every gun loses the same wear per shot, so a higher max durability only means a longer life. Some cheap weapon classes break 3x faster than their meter suggests. A skill specialisation allows endless free field repairs. Salvaging weapons gives parts, and each salvage-boosting facility mod stacks.
- **Stamina and carry weight are linked.** A light load costs less stamina, and specialisations raise the light-load limit or remove stamina drain. Crouching regenerates stamina faster. Injuries lower maximum carry weight.
- **Economy:** influence is the shared currency, used to recruit and call in supply drops. A leader-type perk unlocks a cheap supply drop on a short cooldown. A radio call spawns a new resource pack. Wandering traders appear on a schedule, and killing them has consequences. Shared resources (food, medicine, fuel, ammo) can all be produced at the base except building materials.
- **Day/night:** one in-game day lasts 90 real minutes, split roughly 48 min usable light and 42 min dark.

## x05r-UZIzo8 (State of Decay 2)
**Covers:** a beginner overview of 14 core systems: base management, resources, outposts, morale, skills, zombie types, infection, traders, leaders, vehicles, mutators and multiplayer.

- **Permadeath with a roster of characters.** There is no fixed hero. Survivors are generated at random, and if one dies the community goes on. This is what makes the game replayable and gives emotional weight to every run.
- **Two layers of inventory.** Bulk community resources (food, medicine, materials, ammo, fuel) arrive as heavy packs and are spent by the base each day. Personal items (weapons, consumables, parts) sit in a shared locker the player draws from. The two layers keep base upkeep apart from field kit.
- **Base facilities in slots.** Each base has fixed buildings plus open slots for facilities you build (workshop, garden, infirmary, kitchen and so on). Facilities can be upgraded and take mods (for example a generator mod to power one building). Tearing a facility down, or moving base, refunds 100% of its cost, so there is no penalty for experimenting.
- **Moving up to a bigger base.** The player starts in a small free base and later claims a larger one with more slots as the community grows.
- **Outposts give passive income and safe zones.** Claimed buildings provide daily resources, block zombie spawns nearby, and give access to the locker. Outpost slots are limited and expand when the command building is upgraded.
- **Morale.** Each survivor has a morale value, and the community average affects build speed. Low morale causes waste, fights and threats to leave. Morale goes up with comfort facilities, food buffs and combat wins.
- **Skills.** There are 4 core skills plus an optional profession skill. Skills level up through use: cardio by running, fighting by melee and so on. A skill at max stars can be specialised into one of four branches. Some survivors have a hidden trait that caps a skill. A skill book can add a profession.
- **Weight bands.** Green means a light load (half stamina use), yellow is normal, and red is heavy (double stamina use). Past red there is no further penalty, and the real limit is slot count.
- **Infection and nests.** Some zombies carry an infection that fills a meter with each hit and then becomes a timed fatal illness, cured at the infirmary. Nest structures claim territory (no bases there) and wake up when disturbed: a warning fires at 75% disturbance, and staying away lets the nest cool off. Awake nests send out infestations that can besiege the base. The size of a siege depends on how many infestations are nearby and on base noise.
- **Scouting points.** Climbing towers or billboards reveals buildings worth looting nearby, which turns map knowledge into a resource.
- **Factions.** NPC groups can become allies (helping them often unlocks bonuses and cheaper trade), leave, or turn hostile. Recruitment chances fall off sharply after 9 members and stop at 12.
- **Hero bonuses, leaders and legacy.** A survivor who reaches hero standing gives a community-wide perk. A chosen leader unlocks missions and unique facilities. Clearing the map triggers an ending that grants a permanent starting bonus for new runs, a form of meta-progression.
- **Mutator system.** A random modifier rotates in over time and changes zombie senses, strength or community events. Players can see what is coming and customise it.
- **Co-op without a shared world.** Guests help the host in the host's world. They can use the host's crafting stations but not the host's storage, and they keep their own locker.

## gZ26nQ9T0us (State of Decay 2)
**Covers:** how to manage survivors on hard difficulty: judging traits and skills, synergies, whom to recruit and when to cut people loose.

- **Survivors are the main resource.** Each has stats (health, stamina), a profession, traits that can be good or bad, and a hero bonus that unlocks later. A trait can be big (+50% XP for everyone) or a drawback (more fatigue, less stamina).
- **Hidden traits that leave visible clues.** Traits are hidden at recruitment, but odd stats or capped skill stars hint at them. Players pick by reading stat bars. This is a light information puzzle.
- **There is no armour, only health and injury severity.** Survival comes from more max health and traits or skills that reduce injury severity (stacking to about 65% less). Injuries cut max health by an amount based on severity.
- **Food upkeep per head scales with difficulty.** Each survivor eats a set amount per day, and up to 1.5x on hard. Traits like eating half rations matter a lot. Every new member raises food use and the threat level, so a bigger community is not always better.
- **Exile is a real tool.** Dropping survivors who cost more than they give is part of the strategy. Players are encouraged to level a survivor to the first standing tier to reveal their hero bonus before deciding.
- **Early-game versus late-game professions.** Plumbing (morale through latrines plus stamina), cooking (a feast buff for morale and stamina) and gardening (food) pay off early. Medicine, munitions and electronics optimise late production. A small starter base has about 3 open slots, usually filled with infirmary, workshop and one flexible slot.
- **Stamina is the survival stat in melee.** Running out of stamina means taking hits you cannot avoid. Anything that raises the stamina cap or regeneration has outsized value.
- **Getting to know a survivor.** Taking survivors on missions and talking to them reveals their story or perks.
- **Carrying resources between runs.** Players can bring stockpiled cures and similar supplies into a new map or run, which changes which professions are needed early.

## VmP7QVfow7Y (State of Decay 2)
**Covers:** about 32 advanced tips: healing rules, stealth tricks, smoke, crowd-control melee, AI fire modes, nest-wake mechanics, explosive rules and boss phases.

- **Healing over time can be interrupted.** A bandage stops healing if an enemy interrupts the animation but not if the player cancels it with a dodge. Healing items stack when taken together. Cheap painkillers give the most healing per resource spent.
- **Breaking glass silently.** A quiet projectile can break a window without making map-wide noise, which opens a route in when the doors are locked.
- **Smoke as a stealth bubble.** Standing inside smoke makes the player invisible to all enemies, humans included. Smoke lasts about 33 s and is strong against nests and ranged humans. One clean counter-tool like this gives players a skill-based answer.
- **Grab-and-shove crowd control.** Grabbing a zombie from behind and pushing it knocks down everything in its path, and downed zombies can be executed. This costs no stamina. It is a skill trick that lets an early, weak character handle groups. The push follows the camera direction.
- **Funnelling the base defence.** Blocking some base entrances with vehicles funnels attackers into one door. Picking the wrong door (one that leads into a cramped area) makes the defence worse.
- **Beds are mostly cosmetic.** Tests show beds do not affect fatigue, and lacking beds gives only a small morale penalty. Designers should make every facility matter, or players will find out that it does not.
- **Wake mechanics for nests in detail.** Each nest starts dormant with a disturbance timer (about 56 minutes). Killing alerted zombies, screamer calls and destroying a nest nearby all add disturbance. Only the nearest nest is affected by kills. Noise alone does not wake nests. Stealth kills, crippling kills and kills by support snipers do not count. A map-wide disruptor building slows disturbance 5x. Once fully awake, a nest never goes back to sleep.
- **Infestation tiers carry loot.** Clearing a high-tier infestation before destroying its parent nest drops better loot. Siege waves give a fixed meta-currency reward.
- **Explosive rules.** Explosives deal the same damage across the whole blast radius, while fire must land directly on the target. Explosives do not go through walls, except one top-tier support strike that has a cooldown and is unlocked by facility tier plus a skill.
- **Boss health phases.** Tank specials have 4 health phases with gates that cap burst damage. Body shots with heavy calibre equal headshots. Fast hunters need exactly 3 headshots, with a short immunity after each.
- **Zombie vision is a narrow cone.** Zombies, screamers included, have a narrow forward field of view, so the player can approach from the side at 90 degrees while sneaking.
- **Melee against fast specials.** Attack until the enemy backs off, then dodge in place, and repeat. Animation cancelling (dodge then crouch) speeds up heavy-weapon swings, which raises the skill ceiling.
- **Logistics.** Bulk packs cannot be dropped at outposts. Players move them by switching characters or by loading a vehicle trunk. Trunk contents survive even if the vehicle is destroyed.

## LAQpzd6DQ84 (DayZ)
**Covers:** a full new-player run, from spawning to mid-game: HUD, movement noise, melee blocking, looting tempo, gear, stats, illness, hunting, cooking and fire.

- **Survival HUD.** Shows stamina plus a live noise meter that changes with gait and stance, hunger, thirst, body temperature, blood and health. Health or blood at zero means death. Hunger or thirst in the red only drains health slowly, with two warning stages: red, then flashing.
- **Temperature drives metabolism.** Being hot burns water faster and being cold burns food faster. Wet clothing adds weight, cools the body and raises the risk of illness. Players wring out clothes and dry them by a fire.
- **Clothing is both storage and insulation.** Each garment has an insulation grade and a slot count. Upgrading clothes adds inventory space and warmth. Bright colours make the player easier to spot. Hotbar slots grow with the clothing slots.
- **Grid inventory.** Items take up width x height cells and can be rotated. Double-click picks up, modifier-click drops, and drag-and-drop equips. Items held in the hands are blocked until there is room in the inventory.
- **Loot spreads out in tiers from spawn.** Players spawn on one edge (the coast), where nearby buildings are picked clean by other new arrivals. Loot tiers rise with distance inland (tier 1 handguns, then hunting rifles, then military, then elite). The building type sets the loot table: medical buildings hold medicine, police buildings hold armour and pistols, nearby sheds share the same table.
- **Melee: block, then strike.** Holding block stops all damage from a single zombie. Light hits go in between blocks, and a heavy hit staggers and stops the counter-attack. Two or more zombies at once is the real danger.
- **Zombies have three alert states:** unaware, curious, then locked on. They lose interest when the player breaks line of sight and goes quiet, for example by lying prone indoors. They cannot use doors, so shutting them in a building is the main way to escape. Shots without a suppressor pull every zombie nearby.
- **Hygiene and wounds.** Cuts bleed until bandaged, and using a dirty dressing or waiting too long causes a blood infection that needs specific medicine. Eating with bloody hands (after skinning) makes the player sick, so hands must be washed, wrapped or gloved. Rags cut from clothing make bandages, hand wraps and kindling.
- **Water is the scarcer need.** Food gives a little water, but water gives no food. Wells sit in town centres. Drinking until the stomach is full, then leaving and coming back, gets the most from a well. Over-drinking makes the player vomit and lose both stats. Unidentified food is safe only in small amounts.
- **Hunting yield.** One clean shot to the head gives the most meat, and more hits mean less yield. Butchering needs any blade.
- **Fire crafting chain.** Combine stick, kindling (paper, rags or bark) and an igniter. Wet matches fail, so a friction fire kit made from bark and a stick is the fallback. A fire dries clothes and matches, and its smoke gives the player's position away.
- **Cooking modes.** Fast cooking keeps food and water value but spoils sooner. Slow smoking preserves food but removes water. A pan or pot doubles cooking capacity.
- **Armour can be repaired.** A repair kit adds hit capacity but not protection. Repairing an item while wearing it (not holding it) keeps the player ready to fight.
- **Reading the world for player signs.** Spawn clothing left on the ground, dead zombies, used kits and fresh fruit or mushrooms on trees all mean another player passed by recently. Loot despawns 5-10 min after players leave.
- **Moving between towns.** Players follow roads but stay off them, since roads are sniper lines. Signposts name the towns. Well spots and fires get camped by other players.

## 1z6FNOD0eJc (DayZ)
**Covers:** a full two-hour run from spawn to late game: illness and immunity, water containers, the gear ladder (vest, then plate armour), fishing, cooking rotation, compass navigation, dynamic events, stashes and the late-game choice of goals.

- **Immunity sets illness risk.** Being cold, hungry or thirsty lowers immunity. A spawn on a cold, rainy day can lead straight to sickness. Getting all stats back to safe levels (white) cures minor illness on its own. Medicine is a shortcut. A comfort buff (up to 3 pips, earned by being warm, fed and alive for a while) pauses getting worse from exposure.
- **Containers multiply water.** A bottle or pot refills far faster than drinking by hand. Water found in the world is contaminated and must be emptied and replaced from a clean source. A cooking pot can also hold items and works like a pocket inside the bag.
- **Food temperature.** Cold food cools the body, hot food (marked red) burns the mouth, and food at the ready (orange) state warms the body. Heating food on a fire helps a cold character.
- **Gear ladder as the progression spine.** The ladder runs: blade, then water container, then stab vest (early armour from police-zone zombies or buildings), then mid tier, then heavy plate armour (around 70% damage reduction, found on military zombies in high-tier zones). Weapons must keep up with the armour tier, and early guns stop working against plated players. Helmets matter only at high tiers and muffle voice chat early on.
- **Gear on zombies takes damage from your weapon.** Hitting an armoured zombie with a blade damages the vest it wears, so players kill those zombies by headshot or fists to keep the loot intact.
- **Zombie types match their zones.** Police, civilian, industrial and military zombies drop loot from their zone's table. A screamer variant alerts every zombie around. Some variants are runners or lungers. Zombies sense less in rain.
- **Suppressed weapons are not silent.** One suppressed shot goes unnoticed, but quick follow-up shots alert zombies to where the bullets land. Gun jam chance depends on the condition of the gun and of the magazine. Pump or bolt guns need a manual rechamber after each shot. Magazines load one round at a time.
- **Fishing is the reliable food engine.** Rope comes from rags (6+6), a rod from a long stick plus rope, a hook from bone or wood, and bait from worms dug with a blade (slow) or a digging tool (4-5x yield). Improvised hooks yield less than real ones. Rivers give one fish type and the sea gives more.
- **Cooking rotation.** Cooking slots feed down from smoking slots, so players rotate items through the fire grid to work efficiently.
- **Injuries:** a broken leg is fixed with a splint (short stick plus rags). Players can make crossbow bolts from wood, which gives infinite ammo.
- **Navigation without a map.** Mountains lie inland and the coast is on the other side. The best loot is in one compass direction. Players use the sun, a compass item, power lines (bigger lines lead to bigger towns), and signposts that mark the town entrance and a crossed-out exit. Free-look and auto-walk locks help travellers keep a heading.
- **Dynamic events.** Helicopter crashes (heard as a boom, seen as smoke), and medical, police and military convoys spawn at random with top loot and zombie guards. They act as magnets for players.
- **Traps and ambush points.** Players leave bear traps in doorways and camp wells and stairs. Climbable stands give good loot but leave the player exposed.
- **Late-game goals the player picks.** Once the player has heavy armour and a strong gun, the game opens up: build a base, repair a vehicle (rare parts), bury stashes (containers buried underground leave a small mound), hunt other players, or make friends. Gear is saved on the character when logging off.
- **Social layer.** Voice chat and emotes are tools for making friends. Players get more hostile the more they have invested in their gear. Servers differ a great deal in culture.
- **Server restarts and loot cleanup.** Restarts clear items that have sat untouched for a long time and refresh loot.

## kZf-2xjMzjA (DayZ)
**Covers:** a short beginner run focused on the first 20 minutes: server choice, opening goals, looting priorities, stealth kills and early crafting.

- **Three opening goals.** Get a sharp tool, drink to full at a pump, and pick up a few scraps of food. Then leave the spawn town. Big spawn towns look like they hold more loot than they do and trap players there.
- **Choosing a server.** Low-population servers (about 15 or fewer) suit learning, and freshly wiped temporary servers have fuller loot. The character carries over between official servers.
- **Landmark recognition.** Players learn where they spawned from a large landmark or a town sign, and soon learn the common spawn points.
- **Zombie management.** Fight one at a time, only when needed, and split groups up. Zombies can drop food, so skipping all of them has a cost. Stealth kills from behind with a blade take a crouched approach and need the zombie to be unaware.
- **Blunt versus sharp.** Blunt weapons knock players out faster, while sharp weapons are better against zombies. Every item, the knife included, loses durability with use, so players carry spares.
- **Loot spill-over.** Buildings next to a police station share its loot table, and spots people often skip hold surprises. Cars hold food. Kitchens are the best place for knives. Some large building types have few loot spawns, so players skip them.
- **Improvised backpack.** Combining a sack and a rope makes a small bag, and adding 3 short sticks turns it into a large framed bag (about 42 slots). A spare jacket carried in the hand works as extra storage until then. Crafting a bag early is a key milestone.
- **Craft in cover.** Players craft inside a closed shed so a door opening gives a moment to react. Hand wraps also stop cuts while gathering sticks.
- **Body language.** Holstering a gun reads as less threatening to other players. Peeking through windows and side-stepping out of doors become habits against ambushes.
- **Water at the pump.** Drinking until the stomach is full means 2-3 towns of travel without water. Pumps in popular towns are camped.
- **Animal products.** Butchering gives meat, bones (for a bone knife or a fishing hook) and feathers (crossbow ammo).
- **Getting inland.** Players head away from the coast toward the better-loot compass direction, following roads, the treeline or power lines, and sort their loot in cover such as dense pines.

---

## Cross-video takeaways (for a small, mobile-friendly 2.5D zombie survival game)

1. **Give the game a clear clock.** A scheduled horde night or wave countdown turns gathering into purposeful prep. Show the countdown on the HUD, and make the threat grow each cycle.
2. **Keep stats few and readable.** Use 3-4 meters (health, hunger, thirst, stamina, plus maybe warmth) with colour stages (white, yellow, red, flashing). A red need should drain health slowly rather than kill outright, so mistakes can be recovered on a phone.
3. **Make noise a visible mechanic.** Show a noise meter that responds to movement, weapons and actions. Loud actions pull zombies from a radius, quiet tools have limits (a second quick shot still draws attention), and breaking line of sight plus silence drops their alert. This gives players a simple decision every turn.
4. **Use three readable zombie alert states.** Unaware, curious and hunting, with a narrow forward vision cone, so sneaking up from the side works. Show the state as an icon above each zombie, which fits a top-down 2.5D view well.
5. **Doors and chokepoints are the player's best weapon.** Zombies that cannot use doors, a single entry to the base, and ramps or barriers that steer attackers give players a spatial puzzle that suits tap-to-build placement.
6. **Build with tiered upgrades and show weak points.** Build cheap first, then upgrade blocks (wood, stone, metal). Show the weakest point as a colour tint, the way the load-colour system works, and have the AI attack the weakest point so where upgrades go actually matters.
7. **Make loot follow the map.** Use tiers that rise with distance from spawn and loot tables tied to building type (kitchens hold knives, clinics hold medicine, police posts hold armour). Leave a visible trail of looted spots so the map reads at a glance and pushes players outward.
8. **Use a short, legible gear ladder.** For example: blade, then water container, then bag, then light armour, then heavy armour, with weapon tiers that keep pace. Each rung should be an obvious milestone or quest goal.
9. **Use a small grid inventory with growth tied to clothing or bags.** Space pressure creates decisions. Allow simple crafted bag upgrades (sack plus rope, then add sticks) so early progress feels self-made.
10. **Keep crafting to short drag-to-combine chains** that are discoverable (cloth makes rags, rags make bandages or rope, rope plus a stick makes a fishing rod, bark plus a stick makes a fire starter). Show what an item can make when it is selected.
11. **Make survival chores into small mini-loops.** Drink until the stomach is full (over-drinking makes you vomit), cook on a fire in slots (fast for nutrition, slow to preserve), fish (wait for the bite, then release), and wash hands after butchering. Each takes seconds but adds texture.
12. **Use injuries and infection as soft timers, not instant death.** Bleeding until bandaged, infection from a dirty dressing, and a pausable infection timer in a base facility create tension while leaving room to recover.
13. **Treat survivors as resources (for a base or community mode).** Give randomly generated survivors 1-2 visible perks and one hidden trait, food upkeep per head, morale that boosts build speed, and the option to exile. Permadeath with a roster softens the loss of a character.
14. **Let threat sources wake up because of the player.** Nests or hives start dormant, fill a disturbance bar from loud kills, warn at about 75%, and cool down if left alone. Once awake they send out raids. This gives players control over difficulty.
15. **Every system has to pull its weight, and counter-tools should exist.** Players find out when a facility (like beds) does nothing, so make each building matter. Give a few strong, skill-based tools (a smoke bubble, a grab-and-shove crowd knockdown, an emergency spot zombies cannot reach) so tough moments can be handled with skill rather than grinding.


---

# Notes C: zombie-survival game systems (DayZ, Last Day on Earth, Unturned, Into the Dead: Our Darkest Days)

These notes describe systems in general terms. No item, place or character names are copied from the games.

---

## tgX_RpEpAx4: DayZ
**Covers:** a veteran's walk-through of the high-tier military loot sites on a large open map, and how to approach each one without getting ambushed by other players.

- **Loot tiers depend on location.** Civilian, industrial, police, military and "end-game" sites each spawn a different loot table. The strongest gear (heavy body armour, top rifles) only spawns in a few tagged zones, and the best of those sit far from where players spawn.
- **Remote spots fill up over time.** Loot respawns into containers and spots that nobody has visited. Far-off, rarely visited sites hold more loot, so risk and travel time act as the price of good loot.
- **Hazard zones guard the best loot.** Some top sites are often covered by a toxic-gas event that you can only enter with full protective gear. Players who own that gear get near-guaranteed loot there, and others camp the exits to ambush them. Gas can come and go, so a site is not always gated.
- **Some enemies carry set loot.** Special military zombies sometimes drop body armour, so killing the right zombie can be the loot source.
- **Sightlines decide fights.** The players talk about overwatch (high ground and tree lines above a site), funnels (valleys and gaps every player passes through) and kill corridors (central lanes covered from many angles). Good play means walking in from the side with the fewest windows looking at you and checking the tree lines first.
- **Approach in layers.** Watch one section from cover, loot it, then move to the next section. The site works like a series of small rooms you clear in turn, not one big area.
- **Noise draws a horde, and doors let you escape it.** Making noise pulls nearby zombies, including a special "screamer" that alerts others. To get away, run into a building with doors and an upper floor, wait for the horde to lose interest, or use narrow corridors to funnel and fight them.
- **Players leave things in the world.** People hide gear in sheds, so random caches show up. Players also set traps such as landmines in buildings and booby-trapped doorways.
- **Armour and hit zones matter.** A hit on armour can knock a player down instead of killing them, and a headshot kills outright. Downed players crawl away and heal, which leaves room for a comeback.
- **Navigation is learned, not shown.** Without a map overlay, players find their way by landmarks: towers, rivers, dams, ponds, churches, coloured foliage that marks a special region. The map itself becomes something you learn.
- **Camouflage is a real stat.** Clothing colour against the background (green in trees, grey against concrete) changes how easily other players spot you.

## Ks79d2Hvo7U: Last Day on Earth
**Covers:** a "zero to pro" beginner gameplay guide. **Almost no usable content:** after a 40-second spoken intro the transcript is only music and sound captions.

- The intro promises three pillars: farm resources efficiently, master combat technique, and don't waste loot. This confirms the core loop of gather, craft, fight and protect loot.
- Nothing else could be taken from the transcript. The other two videos from this game are covered below.

## Rd1r-x1d2uA: Last Day on Earth
**Covers:** a new free-to-play account played from the tutorial through the first base, first zones and first crafting stations.

- **A guided quest path drives onboarding.** A checklist of steps (kill a zombie, loot it, eat, build a wall, craft a tool) gives a reward at each step and unlocks blueprints, so new systems are revealed one at a time.
- **Home base sits on a grid next to a world map.** You start in a small fenced base built from tiles (floor, walls, then storage boxes and workbenches). You travel from the base to zones on a world map, and more zones unlock as you level up.
- **Zones have colour-coded risk and reset.** Low-risk gather zones (trees, rock, plant fibre, wolves, deer) reset on a timer. Story zones have scripted rescues and keys. Some zones only open at a minimum level.
- **Inventory is slot-limited, and you can't go back.** Your bag has a fixed number of slots, and leaving a loot zone can lose whatever you left behind. Every run is a choice of what to keep (cloth and rope yes, junk phones and gold bars no). Cheap storage boxes at home let you hoard and sort.
- **Simple ingredients chain upward.** Grass becomes cloth, which becomes bandages. Logs become planks. Planks burnt in a campfire make charcoal, which fuels a furnace that smelts ore into bars. Bars unlock a stone-cutting bench, which makes bricks for reinforced walls. Each station is a building that processes items over time.
- **Stations run on timers that ads or currency can skip.** Smelting and cutting take real time. You can skip with ads, about 10 a day, so the advice is to save them for slow, high-value jobs. There is also one ad a day to auto-clear a gather zone and an ad for a daily bundle of free wood.
- **Energy limits travel.** Trips to zones cost energy, which does not refill instantly, so you can't run back and forth to grab everything. This pushes you to value each trip.
- **Hunger, thirst and health drain over time.** Food heals and fills hunger at once, so eating while hurt saves bandages. Drying meat on a rack costs no fuel and heals as much as cooking it. Garden beds and a rain collector give food and water passively at home.
- **Weapons wear out fast.** They break quickly, and attacking from behind while sneaking does much more damage, so stealth saves durability.
- **Levelling offers perk picks.** Each level offers a choice of perks (more XP, slower hunger, more health, healing at home, an active self-heal on a cooldown). Taking the same perk again narrows the random pool.
- **Timed world events bring free loot.** Supply drops and crash sites appear on the map. Some are scripted only for beginners and stop after a few. Daily login calendars and a season pass add drip rewards.
- **Pets and side systems can distract.** A pet kennel unlocks early, but a useful companion is a very rare roll. Locked rooms need a perk level to open (a lock-picking skill), and one such room always holds an explosive.

## O6ZQ7hKyfP0: Last Day on Earth
**Covers:** five mid- and late-game loops for "getting rich": raiding player bases, a farm zone with a key trick, a multi-floor bunker dungeon, re-rollable expedition maps, and a wave-defence arena.

- **Raids on other players' bases are async.** From a high level you can raid another player's offline base, which is defended by traps and AI zombies. Most raids pay badly and a few pay hugely, so they work like a lottery. Raided loot can be scrapped into materials.
- **Extra carry comes from upgrades.** A vehicle with upgraded storage and a pet with a saddlebag add carrying slots, so upgrades directly raise loot per run.
- **Aggro can be gamed.** In one zone, placing the reward chest pulls every zombie to that spot, so the player can leave, come back and loot the rest freely. Zombies stop chasing at a leash distance and return to their posts.
- **Dungeons have floors, and the deepest floor pays best.** The bunker resets on a timer. Its deepest floor pays best, and its rewards are guaranteed (tiered crates of guns and armour). Players "kite" (lead) a whole floor of zombies into one room and throw grenades, which saves a lot of time and durability.
- **Tokens buy crates.** Zones drop coupon tickets in several colours (common, rare, top) that you trade for crates. Better crates give more guns and full armour sets, which makes loot exchangeable and predictable.
- **Repair by upgrading.** Wear armour down to almost nothing, then craft its upgraded version to get a full-durability piece cheaply. Worn items are still worth something.
- **Re-rollable expedition maps.** Separate maps cost fuel to reach. A crafted scanner shows whether a valuable weapon crate spawned before you commit, and you can re-enter until it does. Crates must be carried back to a vehicle and opened at home with a tool item such as a wrench. This makes "extraction" a physical task.
- **Bulk resource crates replace grinding.** Late zones drop crates of iron or hardwood, so the gather loop is replaced by a combat loop.
- **Different enemy types demand different tactics.** One spitter applies a "smell" debuff and you dodge by running at it, because its spit cone is narrowest up close. Some bosses have attacks with delayed timing that you read by sound. Fire and Molotovs clear packed groups.
- **A wave-defence arena turns surplus guns into better rolls.** Each wave of zombies gives card drops at different tiers, roughly one high tier every 10 waves. Players spend low-value guns there to gain cards, which works as a recycling sink.
- **An idle settlement pays daily.** A settlement unlocked through story gives daily resources just for logging in, which rewards habit without demanding play.

## rjvVbcwj2sI: Unturned
**Covers:** a beginner guide covering character skill presets, HUD bars, inventory, scavenging, salvage crafting, skills, and a first small base.

- **The HUD shows six bars:** health, hunger, thirst, immunity (infection), stamina and oxygen. Immunity drops from rotten food (any food under 50% quality), zombie hits and radiation zones. Under 50% it starts to kill you.
- **Food and water heal you.** When both are above 90%, health slowly regenerates, so keeping fed doubles as healing.
- **Clothing is your inventory.** Hands give a small base grid. Each piece of clothing (shirt, trousers, vest, backpack) adds its own grid. You have a primary and a secondary weapon slot, plus a "nearby" panel to drag ground items in and out.
- **Salvage feeds crafting.** Clothes break down into cloth and weapons into scrap. Cloth becomes rags, then bandages, then dressings (stronger tiers of healing). Scrap becomes sheets, then a saw, and the saw turns logs into planks and planks into sticks. Bows and arrows, a basic rifle and its magazine, a fuel can and a fishing rod are all early crafts.
- **The crafting menu only shows what you can make.** Recipes appear only when you hold at least one ingredient, so carrying an item is how you discover recipes.
- **Ammo is managed by hand.** You take a magazine out, refill it from an ammo box and put it back. Carrying several full magazines makes reloads fast.
- **Fuel and vehicles.** Fill a can at a fuel tank or pump, then pour it into a vehicle. The can's capacity depends on what it was crafted from. Bicycles need no fuel.
- **Skills cost XP and are lost on death.** XP comes from kills and chopping trees and is spent across offence, defence and support trees. Crafting level gates higher recipes, cooking removes the immunity penalty from meat, and fishing improves catches. Death costs half your XP and some skills, and your chosen class keeps more of its own speciality.
- **Zombies are leashed to towns.** They spawn only in towns and stop chasing at the town boundary, so the edge of town is a safe place to fight.
- **Loot respawns, and opened containers show it.** Containers you opened stay open until their contents respawn, at which point they close. This gives a visual cue for when to come back.
- **Bedrolls set respawn points, and bases sit outside town.** A bedroll you claim becomes your spawn point. Building outside towns avoids zombie spawns. Pick materials that blend in with the terrain, or build a tree-house and remove the ladder.
- **Locks work through groups.** A base is made of floors, pillars, walls, a doorway and a roof. Only metal doors lock, and access goes to the player's group, not a code. Storage tiers go from crate to chest to locker as skills allow.

## 7j-KJL-KuJM: Unturned
**Covers:** a longer beginner tutorial covering map difficulty, the HUD, stealth, food, skills priority, base pieces, group locks, attachments and vehicles including helicopters.

- **Maps and difficulty modes.** There are several maps, ranked from easy (dense loot, easy to get around) to hard (scarce loot, freezing cold). Difficulty modes such as easy turn off rotten food.
- **You have to find the map.** You start without a map item and must find one before you get a minimap. Your spawn point is random among many.
- **Stance changes stealth.** Crawling and crouching cut how far zombies detect you, and standing up near one alerts it straight away. The advice is to pull zombies one at a time.
- **Players farm XP at the boundary.** Lure zombies to a town's leash edge and hit them freely. The game's own rule creates a farming exploit.
- **Shop type tells you the loot.** The building type tells you its loot table (grocery for food, pharmacy for medkits, farm for chainsaws, campsite for axes, prison for prison clothes). Shop signs act as signposts.
- **Movement skills come first.** On servers, max cardio, exercise and parkour first, because stamina drains fast when sprinting and jumping. Support and crafting skills suit solo play.
- **Attachments use a radial menu.** You attach scopes, bipods and magazines through a quick menu on the weapon, so customising guns is a light inventory game.
- **Vehicles include land, sea and air.** Cars, boats, planes and helicopters exist, and helicopters need skill to fly. A third-person camera toggle helps with driving.
- **Social risk on servers.** Many players shoot on sight, so the advice is to stay on the edges of the map early.

## QmnGL5zX18E: Unturned
**Covers:** a story-driven solo run on a public PvP server: gifts from strangers, betrayal, cheaters, building a base, raiding with explosives, and teaching new players about airlocks.

- **Player reputation is visible.** Players carry a reputation score (very negative for habitual killers), which hints at who to trust.
- **Bases can be taken over.** A half-destroyed abandoned base can be repaired and claimed. Players also build an extension through another player's wall by placing pieces carefully.
- **Raids use crafted explosives.** Raiders need charges, which take an ingredient that gets scarce at the worst moment, plus a detonator. Charges blow storage lockers open, and the player picks a weak wall to blow into next to the entrance.
- **Defenders build airlocks.** Bases need a two-door entry so an ambusher waiting outside can't push in while the door is open. "Honeycomb" walls make raiders spend more explosives.
- **Claim flags limit building.** A claim flag stops other players building near your base. Raiders get around it with gliders and with platforms they place outside the claim radius.
- **Zombies can raid too.** Zombies can damage bases, so an offline base is not fully safe.
- **Logging off with loot.** Players log out holding their gear to keep it safe, and the server keeps running and changing while they're gone.
- **Hidden stashes back up your gear.** A small hidden cache apart from the main base saves you when your base or body is looted.
- **Gear wears and shows its condition.** A weapon at 47% condition does less damage, so a good find wears out.
- **Bleeding works over time.** Wounded players bleed out after a fight unless they bandage.
- **Groups can be handed over.** You can invite another player into your group to give them your base, which allows emergent "gifting" of a home.

## MB2YUcZqlO0: Into the Dead: Our Darkest Days (2.5D side-view)
**Covers:** about 100 tips from a long-time player covering stealth puzzles, noise tools, weapon tiers, deep-wound recovery, survivor roles, shelters, threat levels and the escape-plan endings.

- **Turn-based shelter over side-view raids.** Each day and night is a turn. During a turn you send one or two survivors out to a point of interest, which is a hand-built side-view level with rooms, doors, stairs, ladders, roofs and windows. The others stay at the shelter to sleep, cook, craft or dismantle.
- **Noise tools come in tiers.** A pebble wakes only the one zombie it lands near. Firecrackers, crafted noisemakers and an alarm clock have growing radii, and grenades are loudest. You use them to pull zombies one at a time, wake sleepers on purpose, or gather a horde for an explosive.
- **Zombies have readable behaviours.** Guard zombies face one way for about 6 seconds and then turn. Fixed watchers stare at you until disturbed. Sleepers wake to noise and break doors only if they can still locate you. Fast "runners" can't be stealth-killed by crouching, so you run up and press the kill key the moment they turn. Armoured big zombies can't be stealth-killed at all.
- **Players get through rooms in several ways.** Thrown bricks stun and allow a kill. Taking one step makes zombies move along their path. Climbing onto roofs or furniture lets you get behind a watcher. Doors and stairs break line of sight. Some zombies can be lured off ledges to fall to their deaths. Some furniture collapses through floors, which works as a trap.
- **Weapons balance damage against noise and speed.** Melee tiers are knife, then hatchet, then machete. Speed matters: a one-hit, quick animation finishes a kill before the next zombie turns round. Broken bottles are the quietest weapons. Guns cost "weapon parts" to craft ammo, so the efficient pick is the best kills per part (a revolver over a fast-firing pistol). Pipe bombs beat armoured zombies, and grenades suit small groups. Headshots now do more damage.
- **Durability scarcity sets the difficulty.** On hard, weapons are rare, so most zombies must be stealth-killed. Throwables save durability.
- **Wounds and infection run as a recovery system.** A deep wound can turn a survivor into a zombie. Recovery depends on keeping every stat in the good range: hunger, sleep and mental state at full, a bandage and a healing kit, and no medicine during the fever. Very rarely, a survivor gives up on their own.
- **Mental state and grief.** A survivor's death adds grief to the others. A communal building at its top level clears grief and nightmares in one turn, so two expendable survivors dying in the same turn costs only one recovery turn.
- **Survivors have perks.** Each survivor has traits such as cheaper crafting, extra parts from dismantling, more damage with blunt or sharp weapons, less damage taken, a bigger inventory, or needing half the wood for barricades. Players split roles into a "killer" (tough, armed) who clears a level and a "looter" (big bag) who visits later.
- **Rescues unlock content.** Rescuing an NPC unlocks new map locations or loot, and some NPCs only help you if you go back to them after walking away. Telescopes at levels reveal new shelters and points of interest. Missing one can cut off the food or wood supply.
- **Shelters and stored loot.** A cleared point of interest can become a new shelter, and its loot is kept. Locked containers reset, so players move their contents into normal containers first. Stations such as dismantling, medical and communal buildings and the map table upgrade in levels. A map-table upgrade allows two expeditions per turn.
- **Threat level rises on a schedule.** The global threat level rises about every 40 turns and adds tougher zombies to levels you haven't cleared. Cleared levels only get the new special zombies.
- **Weather events.** A heatwave event makes daytime trips harmful, so you scavenge at night.
- **Random events and endings.** "Curveball" random events, which need you to stay in one place for some time, unlock secret locations. Several escape plans have good and bad endings that depend on items you collect, such as the right fuel versus ordinary fuel. The run is permadeath, with no manual saving. Players can pin a tracked objective on the map.
- **Hiding spots depend on facing.** A hiding spot only works if your character faces the incoming zombie.

---

## Cross-video takeaways (for a small mobile-friendly 2.5D zombie survival game)

1. **Pick one main loop and keep it short.** A good fit is a shelter turn followed by a short side-view raid, one level per session. Into the Dead shows that a day/night turn structure suits mobile sessions and still produces tension.
2. **Make noise the main stealth rule.** Give every action and tool a noise radius (step, melee hit, gunshot, thrown pebble, alarm). A small set of noise tiers yields many puzzle solutions without complex AI.
3. **Give each zombie type one clear rule the player can read.** For example: a guard turns on a timer, a watcher stares, a sleeper wakes to noise, a runner can't be crouch-stabbed, a brute can't be stealth-killed, a spitter applies a debuff. Let players learn them from animation and sound cues.
4. **Make durability and ammo the pressure, not reflexes.** Weapons that break fast and ammo crafted from scarce parts push players toward stealth and planning, which suits touch controls better than precise aiming.
5. **Fix slots and keep stakes per run.** A small slot grid, with loot that is lost if you leave it behind (or that a "looter" has to come back for), turns every raid into choices. Clothing or bags as inventory expansion is an easy progression hook.
6. **Use short ingredient chains that reveal themselves.** Salvage items into basics (cloth, scrap, planks), then upgrade (bandage to dressing, scrap to sheet to tool). Show only recipes the player has started, so discovery comes from carrying things.
7. **Place loot by type of location.** The building or level type should tell the player its loot (pharmacy for meds, police for guns, hardware for parts), and the best tier should sit behind danger or distance. This makes a hand-made map readable and worth learning.
8. **Keep stats few and linked.** Hunger, thirst, health, infection and morale are enough. Link them (being well fed regenerates health, rotten food lowers immunity, grief needs a rest turn) so the player looks after one picture, not five separate meters.
9. **Let the base grow through stations.** Workbench, furnace, medical, communal, map table and garden should each upgrade and each unlock a capability (two expeditions a turn, faster recovery, passive food), not only bigger numbers.
10. **Escalate on a clock.** A global threat level that rises on a schedule (or a horde night every N days) adds urgency and gives a reason to clear levels early versus save them.
11. **Be careful with timers and energy.** Energy limits and skippable crafting timers work in free-to-play mobile games, but they draw complaints. A fair version is generous daily energy, few hard walls, and optional rewarded skips that save time, never power.
12. **Use guaranteed rewards for progress and random ones for excitement.** A dungeon with guaranteed tiered crates next to lottery-style supply drops or raids gives both reliable progress and big surprises. Tokens that buy crates turn surplus loot into choice.
13. **Make extraction and carrying physical.** Carrying a crate to a vehicle, needing a tool to open it, and having limited vehicle storage are cheap ways to add tension and upgrade goals.
14. **Leave multiplayer for later, and make it async if you add it.** Full-time PvP with raids, airlocks and claim flags needs servers and moderation. Async raids on AI-defended offline bases, or co-op trips with a friend, keep the social thrill at a fraction of the cost.
15. **Give the 2.5D side view vertical routes.** Ladders, roofs, windows, collapsing floors, ledges to lure zombies off, doors to break line of sight, and hiding spots that depend on facing make one side-view room feel like a puzzle with several solutions.


---

# Notes D: zombie survival game systems (8 videos)

Notes on how each game's systems work, written in my own words. No item, place or character names are copied over.

---

## WXj006W5cWg: Into the Dead: Our Darkest Days
**Covers:** A long livestream of a hard-difficulty run with a stealth-focused starting pair. It runs from a rough start (no weapon, a bad spawn spot, running out of wood) to death just short of the story goal.

- **Two layers, shelter turns and side-view runs.** Each phase, survivors are sent out one at a time to a side-scrolling location on a map. Back at the shelter, players spend the turn on barricading, crafting, eating, sleeping and morale. The shelter loses barricade wood every turn. If the barricade breaks while a weak survivor is home, that survivor takes heavy damage, so wood is a constant drain.
- **Moving shelter is a resource decision.** A new shelter starts with zero barricades, so you need at least two planks before moving. Moving every few turns stops one spot from bleeding your wood dry. Wood use per turn also rises with the threat level.
- **Threat level goes up over time.** The world gets more dangerous in stages, from level 1 to 4. The streamer's advice is to finish objectives before the later stages, because one mistake late on can be fatal. The early stages are for building a safe stockpile.
- **Sleepers wake if you stand still.** Each location has dormant zombies that all wake up after a set time of standing still (much shorter on hard). This keeps players moving and stops them overthinking in place. Guards are a separate type: they patrol on a fixed timer (turning around after a set count), so players can learn their rhythm and time a sneak attack.
- **Noise depends on weapon and character.** Sneak kills on unaware zombies kill in one hit. Bladed weapons are quiet and blunt ones are loud. Loud weapons are only safe when no sleepers are nearby, and one survivor trait lowers the noise of walking, looting and fighting. Thrown objects like bricks, bottles and stones work as distractions and as a panic button, with a visible throw arc while aiming.
- **Doors and darkness as tools.** You can peek through a door, but a zombie that is already alerted will break the door down. Dark rooms can be scouted by opening the door, shining a flashlight in and closing it again. Closing doors can block your own escape route, so plan your exits first.
- **Durability and inventory limits.** Weapons have hit counts and break, sometimes mid-fight. Unarmed combat is a last resort. Backpack space forces choices (food versus parts versus weapons), and big locations take more than one trip to clear. Clearing a place first and sending a second survivor to loot it is a common pattern.
- **Wounds and permadeath.** On hard, any hit can cause a deep wound that can kill the survivor. Healing items take a full day to work. Other status effects include nightmares and trauma when hit (for some traits), tiredness and hunger. A bar for unhappiness or mental state can become fatal.
- **Base stations unlock crafting.** Cooking, weapon, medical, dismantling and distilling benches are built from parts like gears, screws, cloth and wood. The first priority is a cooking station, then a weapon bench. Survivors you rescue each bring a trade bonus.
- **Group size limit on morale.** Having more than about four survivors in the shelter makes everyone unhappy. That pushes you to pick a small team whose skills don't overlap.
- **Story chain of clues.** A late-game objective sends you through a series of locations in order, ending in a hard set-piece area packed with enemies. Some areas need tool items to get in, such as lockpicks and bolt cutters.
- **The UI was a big source of frustration.** Clunky weapon swapping (needing one or two taps) caused deaths. The lesson: weapon switching needs to be instant and reliable in a permadeath game.

## Y-fCYqV-Nfc: Into the Dead: Our Darkest Days
**Covers:** A comparison of all the starting survivor pairs: their traits, how well they work together and which play style each suits.

- **Trait template.** Most survivors have two positive traits and one negative trait. Traits touch combat, noise, crafting cost, crafting output, morale, hunger, rest and carry space.
- **Team roles.** An "opener" goes into an unexplored location to fight and take damage. A follow-up looter comes in afterwards to collect items. A base worker stays home to cook, heal, craft and repair. Good pairs fill different roles.
- **Combat trait types:** less damage taken, more melee damage, more damage with one weapon class (blades or firearms), a small chance to dodge, more damage at low health (a risky trait to rely on), and an attack penalty for a pacifist.
- **Economy trait types:** cheaper melee weapons, cheaper guns, cheaper barricades, extra parts from dismantling, extra lockpicks, extra food from cooking, extra medical items, and making alcohol at the cooking station.
- **Downside trait types:** can't drink alcohol, gets hungrier faster, gets tired faster, sleeps badly, recovers morale slowly, bad at repairs, cooks poorly, smaller backpack, loses morale when kept home, and gets trauma from hits.
- **Alcohol only delays debuffs.** It holds off the effects of low morale but doesn't cure them. A shared room or activity is the real fix.
- **Dismantling junk is a key economy loop.** Bulky items you find break down into more parts than one inventory slot of raw materials would hold.
- **Weapon roles:** a short stabbing weapon for sneak kills, a one-handed axe for one-on-one fights, and a reinforced bat for groups (it lasts long, hits several targets, stuns, and has good reach and speed).
- **Guns come late.** They need parts and an upgraded bench, or a trip into heavily guarded spawn points. Melee is plentiful early on.
- **Trait value fades as resources pile up.** Economy perks matter most early on. Late game is about plenty, so combat traits for gun builds become the main ones.

## ZWjC394WPGw: Dying Light
**Covers:** 50 tips for the open-world parkour zombie game. Topics include movement, the day/night cycle, noise, safe houses, XP risk, scrapping, vendors and weapon-mod blueprints.

- **Stay off the ground.** Moving across rooftops is safer and also levels up the agility skill tree faster. Movement itself is the progression system.
- **Day/night cycle.** A short night (about 7 minutes) against a long day (about an hour). Night brings stronger, faster zombies but doubles skill XP, which tempts confident players out. The full cycle only starts after an early tutorial step, so the opening has constant daylight.
- **Noise spawns fast hunters.** Explosions and loud noises call in fast runner zombies almost right away. One enemy type carries a tank that explodes and also draws runners.
- **Exploding zombies.** Best handled from range with a noisemaker or a grapple pull. Firecracker-style distractions and fire bombs are cheap ways to handle crowds.
- **Safe houses.** Claiming them sets your respawn point. Sleeping there skips time (to day or night) and heals you, which saves medkits.
- **Death costs XP.** Dying takes away some survival XP. Quest rewards you have collected but not turned in are kept on death, so you can bank them until you're about to level up. Quests show a difficulty rating so you can judge the risk.
- **Scrapping and durability.** Every melee weapon can be broken down into parts, and certain items give a different part type. Broken weapons can still be thrown for damage. Supply drops are timed events that send players rushing for them.
- **Fall damage.** You take less if you land on an enemy, and the grapple tool can cancel it. Deep water is a safe zone because zombies can't swim. Camouflage makes you nearly invisible to zombies.
- **Weapon mods.** Blueprints found in the world add effects like electric, toxic, bleed, fire and impact to set weapon types. Some come from hidden, interactive secrets.
- **Vendors and a free supply giver.** Stock refreshes every in-game day. A free supply giver resets during story events.
- **Idle expedition side system.** A companion mode sends AI runners on timed missions that bring back crafting items. It's a good model for a mobile idle loop.

## zlJ9aV9BjWE: Dying Light
**Covers:** Tips for playing the player-controlled night predator in the asymmetric invasion mode (zombie player against human players).

- **Asymmetric roles.** One fast, very mobile predator hunts a small group of humans. The humans fight back with UV light, flares and grappling. Being the predator is harder than being a human.
- **Momentum-based movement.** A tendril dash keeps sprint speed, and jumping can lose momentum (on gamepad). Carrying momentum off ledges is rewarded, and higher turn sensitivity lets you feint.
- **Spit ability kit.** Abilities include summoning a horde on a target, turning off the enemy's UV light, a longer-range charged shot, a slam that spends two charges, a knockdown, and a pool of damage over time. Charges are limited, so they shouldn't be wasted.
- **Combos and lock-in animations.** Slam then claw, instant chained claws, and chained tackles all trap the victim in animations. They cost stamina and health to keep going.
- **Choosing upgrades matters.** Some upgrades that sound good, like knockback on slam and tackle, actually ruin the follow-up combos. The upgrade tree needs anti-synergy warnings.
- **Fight with the environment.** Knock targets off rooftops for full fall damage, set off explosive barrels, and lure humans into rooms. Underwater attacks follow their own rules.
- **Pick the right target.** Go for the most vulnerable or marked human first, and expect their teammates to counter.

## 1JJ9fiu5894: They Are Billions
**Covers:** A beginner tutorial for the colony-building RTS. It covers settings, economy, power, building, defenses and how one gap in the walls loses the game.

- **Survive a set number of days, then a final siege.** You choose how many days to survive. The last days bring massive waves from every direction, so the whole game is a countdown to prepare.
- **Lose if the command center falls.** The headquarters produces starting money, workers, food and power.
- **Infection chains.** Buildings that zombies overrun turn their residents into zombies. A couple of zombies can become hundreds within seconds. One undefended side ended the tutorial run.
- **Resource network.** Gold, workers, food, power, wood, stone, iron and oil. Housing gives workers and gold but needs food. Farms need fertile land and should only go on that land. Gathering buildings show a yield preview based on the tiles around them, so placement is a mini-game.
- **Power-pylon build radius.** You can only build within range of power pylons, which keeps you expanding outward. Resource storage has a cap, warehouses raise it, and you can't speed up gathering except by adding more buildings.
- **Upgrade in place.** Tents become cottages and then stone houses (double-click selects every building of one type). Research buildings unlock tiers and can never be demolished.
- **Defense toolkit.** Walls (build two or three layers deep, with gates), towers you can garrison with ranged units, and automated bolt turrets. Patrol orders and control groups help. Zombies don't route around walls; they just batter the nearest one.
- **Random lucky perks.** Electing a leader at population milestones offers a random bonus, such as more workers or more power.
- **The minimap is your threat radar.** Red dots warn of incoming zombies.

## YzXeDDqywYo: They Are Billions
**Covers:** An advanced walkthrough at high difficulty: core rules, economy priorities, clearing timing, wonders and holding the final wave.

- **Core rules.** The map holds a fixed number of zombies, and dead ones don't respawn. New zombies only arrive from timed mini-waves at the map edges and from nests. Wave zombies take the most direct route to the command center. Never let resources sit at the cap.
- **Order of priorities.** First get wood and stone running and rush the first research building. Then farms (more houses means more gold), a market (sells surplus automatically and cuts food demand), and a bank (a large gold boost to the houses around it). Plan housing as a dense block around the market and bank.
- **Noise draws runners.** Gunfire attracts fast runners. Shooting near a nest makes it release more zombies, and a runner turning up unexpectedly means a nest is nearby.
- **Defend the path, not the whole border.** Put turrets plus a short wall in front of them on the routes from the nests and wave edges to the command center. No need to wall everything.
- **Kiting.** Use a fast scout to pull zombies into turret range.
- **Army timing.** Aim for a clearing army by around day 30, with tanky melee units in front of snipers at roughly 1:1. Don't queue more than one unit at a time, because it locks up resources. Parking an army near a nest drains its fixed count of zombies.
- **Mobile defense.** Splash-damage heavy units sent to wherever a wave hits cost less than building turrets everywhere. Aim them into the middle of the crowd.
- **Wonders.** Late-game megastructures solve whole problems at once: food, power, or map reveal.
- **Final wave.** Clear the whole map first, because leftover zombies join the attack. Pause and check every wall. Spam extra walls behind the front line as a backup. Garrison the towers, and pull damaged units back to heal (show health bars with a hotkey).

## D6xnLMouI9E: Death Road to Canada
**Covers:** A full run of the random road-trip roguelite: making characters, scavenging maps, sieges, text events, traders, recruits, running out of fuel, and reaching the final border fight.

- **Run structure.** A fixed number of days to the goal. Each day you choose one of 2 or 3 locations to scavenge (with a preview of horde size, how aggressive they are and the time of day). Then come random text events and camping. Food and fuel are the main clocks: each person eats a set amount per day, and fuel use depends on the vehicle.
- **Character builds.** Perks and traits give starting gear and skill points. Fighting skills are strength, shooting and fitness (stamina). Support skills are composure, wits, mechanics and medicine, used for event skill checks. Some stats start hidden and are revealed by events or bonding scenes.
- **Party control.** You play the leader and AI controls the companions. Party-wide stance options: melee only, melee or shoot, shoot, and run / defend / fight. Switching stance at the right time is a core skill, for example using melee only to save ammo.
- **Melee and throwing.** Furniture and objects can be picked up and thrown, but heavy items need a minimum strength. Swinging uses stamina, and a tiredness indicator shows on the character's face. Many weapons break. Some unbreakable ones are prized, like a returning thrown weapon.
- **Three scenario types.** Normal looting maps, sieges (survive a timer before you can escape) and escape maps (find the exit; staying put is fatal). Darkness after evening shrinks your view, and zombies get faster at night.
- **Sparkle cues.** Glinting points mark containers with loot. Odd spots like toilets hide small amounts of fuel and ammo.
- **Morale and leaving.** Low food, gross choices or bad events lower morale. Very low morale means a member may leave or steal supplies. Rest, good meals and sieges you survive raise it.
- **Text events with choices.** Hazards (a bridge guard, bandits, wildlife, roadblocks), oddities, training chances (lose sleep to gain a skill, or win a contest), traders that use food as currency, and recruitable survivors, some of them joke characters with useless stats. Results depend on the chosen member's skills.
- **Vehicle failure.** Running out of fuel or a breakdown means traveling on foot. On foot, bad events happen far more often until you find a new car. A trait can reduce bad events while walking. Each vehicle type trades off fuel efficiency, durability and ease of repair.
- **Milestone rewards.** Every few days you pick a reward for the whole group (strength, healing, or morale plus a random skill) and earn meta-points that unlock perks for future runs.
- **Healing.** The highest medicine skill heals the party each day and uses supplies. At max skill, no supplies are needed.
- **Final stretch.** A last trader, then a long siege, then a final crossing map packed with enemies.

## bTOdh3VZRww: Death Road to Canada
**Covers:** A casual, comedic run showing the same systems from a new player's view: chaos, betrayals, abandoned teammates and playing on as an animal after everyone dies.

- **Funny writing as a retention hook.** Silly event text and surprise outcomes (a recruit betraying you, an animal companion with a weapon) make runs memorable and worth sharing.
- **Personality clashes.** Two recruits demand that the other be kicked out, so you have to choose one. Members have personalities that suggest event choices (some always reckless), and those suggestions affect morale.
- **AI party mistakes cause drama.** Leaving a slow teammate behind at the exit means they're gone for good, so you need a clear "everyone in the vehicle" check.
- **Consumable summon allies.** A bought robot fights until its battery runs out, and a thrown item spawns a temporary helper.
- **Defense quests can backfire.** Helping defend a settlement without enough skill means everyone gets hurt and there's no reward.
- **Siege readability.** The player wanted a visible timer for sieges. An open-street siege with no cover was the hardest.
- **Last survivor fallback.** When the human party dies, a surviving animal can carry on the run in a limited mode. It's a gentle way to soften the fail state.
- **Furniture-throwing is fun in itself.** It's the main source of fun for a new player, so physical, readable melee is worth investing in.

---

## Cross-video takeaways (for a small mobile-friendly 2.5D zombie survival game)

1. **Two layers in a short loop.** A turn-based shelter screen (assign jobs, craft, eat, barricade) plus short side-view scavenging runs of 2 to 5 minutes. That fits mobile sessions and keeps the tension in the runs.
2. **Few resource clocks, always visible.** Food, fuel or wood, and barricade health, each draining per turn. Show next turn's cost in the HUD so the trade-offs are clear without menus.
3. **Noise as the main system.** Weapon class (quiet blades versus loud blunt weapons and guns), character traits and actions all make noise. Noise wakes sleepers or calls fast hunters. Throwables are distractions with a visible arc. On a 2D plane, a simple ring that expands from the noise source reads well.
4. **Punish standing still.** A soft timer that wakes dormant enemies, plus patrollers that turn on a learnable rhythm, keeps players moving and makes stealth a skill rather than a waiting game.
5. **Side-view layout tools.** Doors (peek, close, get broken down), dark rooms you scout by peeking, and vertical floors. Ladders or rooftops as safe paths give the parkour-style "stay off the ground" feel in a flat 2.5D space.
6. **Survivors with two strengths and one flaw.** Use roles (opener, looter, base worker) and keep the team small with a morale penalty for overcrowding. That makes every rescue a real choice.
7. **Durability and limited carry space.** Weapons break, backpacks are small, and junk can be scrapped. This forces "clear now, loot later" return trips and makes the crafting bench meaningful. Broken weapons can still be thrown for one last hit.
8. **Danger rises on a schedule.** Threat levels that climb over days, more dangerous nights that pay double rewards, and a big final siege give the run an arc. Show the next escalation in advance.
9. **Morale with counterplay.** Hunger, tiredness and bad events lower it. Quick fixes like alcohol or snacks only delay the effects; rest and social activities cure them. At the bottom, members leave or steal, which is a dramatic failure without instant death.
10. **Defense is about paths.** If there's a base-defense mode, enemies should take the most direct route and batter walls rather than path around them. Players place a few turrets and short walls on lanes, plus a way to fall back. Avoid infection chains that snowball unless they're telegraphed very clearly.
11. **Random events as text cards.** Short choice cards (hazards, traders, recruits, oddities) checked against a party member's skills. Add humor and the occasional ally betrayal. Cheap to make, and they make runs memorable.
12. **Permadeath, but soften it.** Wounds that can turn fatal, plus a fallback (a last survivor or companion continues), and meta-points that unlock perks between runs. Keep hits rare and readable so deaths feel fair.
13. **Responsive one-thumb controls.** Instant weapon switching, a reliable dodge, and an auto "everyone to the exit" button. Clunky swaps and AI teammates left behind were the most-cited frustrations.
14. **Previews before you commit.** Location cards show danger, loot type, time of day and travel cost. Gathering spots show a yield number. These cut down on menu reading and support quick decisions.
15. **Optional idle expeditions.** Send a spare survivor on a timed off-screen run for items. It suits mobile check-ins and gives benched characters a use.
