# Wild World Zombie: game plan (خطة اللعبة)

An original zombie survival game for DINOSPEAR. It is built on genre mechanics studied in RESEARCH.md
(40 long videos from 10 games), mixed in a new way, with its own world, story, characters, names and UI.
Nothing is copied from any game: art, names, maps, text and layout are all made here.
Look: the paper 2.5D style of aser's own SOMBIE ("mix" mode): flat paper characters standing in a 3D world.

## Story (القصة)
A green meteor fell on the Wind Valley. Its mist turned people into "the Greens" (الخُضر).
You are a wanderer (رحّال) who lives in the wild with a hawk. Survive as many days as you can,
build a camp, and hold it through the Green Storm that comes every fifth night.

## The four wanderers (الرحّالة) – two strengths and one flaw each
- Salma (سلمى) the ranger: starts with a bow, quiet steps. Flaw: weaker melee.
- Karam (كرم) the smith: strong hits, tools last longer. Flaw: slow stamina.
- Nouh (نوح) the healer: bandages heal more, slower infection. Flaw: carries less.
- Reem (ريم) the scout: fast runner, the hawk comes back faster. Flaw: less health.

## Core loop
Day: go out from camp, loot places, hunt, gather wood and stone, avoid or fight the Greens.
Night: the Greens get faster and more numerous; stay near the camp fire or move carefully.
Every 5th night: the Green Storm horde walks to your camp. Walls, spikes and the fire decide if you live.

## Systems (from research, made our own)
- Stats: health, hunger, thirst, stamina and an infection meter (green). A bite fills infection;
  a herbal tonic brings it down. Empty stamina halves damage.
- Combat: shove (knocks a Green down) and strike; strikes on a downed Green hit much harder.
  Weapons wear out and each has reach, speed and noise. Being held by two Greens hurts fast.
- Noise and sight: a noise ring shows how loud you are (walk, run, fight, break). Greens have a
  view cone and three states shown above them: calm, "?" (heard something), "!" (chasing).
- Loot: places have tiers (farm, ranger hut, fuel stop, caravan camp, watch tower). Search takes
  a moment. Weight-based bag; better bags carry more.
- Crafting: a short list of recipes (bandage, torch, spear, bow, arrows, planks, wall, spikes,
  fire, rain barrel, tonic, cooked meat). The list only shows what you can make or almost make.
- Camp: place a fire (its light slows Greens), walls, spiked walls, a gate, a chest and a rain barrel.
  Greens attack the weakest piece in their way.
- World: a new map every game from a seed: forest, desert, swamp and rocky hills, a river and places.

## Features that are only ours (المختلف)
1. The hawk (الصقر): send it to scout. For a short time it shows loot and Greens near you on the
   mini map, and its cry can pull Greens away from you.
2. Green rain: storms make the Greens faster but fill your rain barrels with clean water.
3. A wild world: deer and rabbits to hunt, boars that fight back.
4. Fire light circle at camp: the Greens are slower and weaker inside it.
5. Daily valley: everyone gets the same map for the day (daily seed) and a best-days record.

## Zombie types (أنواع الخُضر), original
- Wanderer (الهايم): slow, common.
- Jumper (النطّاط): fast, only at night and in storms.
- Bloater (المنفوخ): bursts into green gas when it dies.
- Whistler (الصفّار): when it sees you it calls the others.
- Brute (الجبّار): strong, breaks walls fast; Green Storm only.
- Diver (الغطّاس): waits in swamp water.

## Controls
Phone and iPad: stick on the left; buttons on the right (hit, shove, use, run, hawk) and a bag and build bar.
Laptop: WASD or arrows to move, J or click to hit, K or Space to shove, E to use, Shift to run,
Q for the hawk, I for the bag, B to build, Esc to pause.

## Parts and releases
1. Part 1: world, wanderers, Greens, combat, loot, stats, day and night, hawk, HUD, Arabic and English, save.
2. Part 2: crafting, camp building and the Green Storm horde nights.
3. Part 3: animals and hunting, the rest of the zombie types, daily valley, polish.
