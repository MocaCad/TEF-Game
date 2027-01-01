# Earth Voyagers: Antarctica

Earth Voyagers is a blocky 3D story game about Antarctica, made for The Earth Foundation (TEF) community by MocaCad. This first chapter is set in Antarctica, in two parts: the Valley of the Emperors, and behind its gate the Valley of the Beginning.

You make your own voyager, sail south on the cruise ship *Earth Voyager*, and get stranded on the ice when a blizzard hits the dock. Scared penguin chicks lead you through shipwreck debris and an ice arch into a hidden valley, where a whole penguin town lives. You belly-slide down an ice path into the valley with the chicks, meet the Great Emperor and his adviser the Elder, then fish plastic out of the pond and the bay with a fishing rod and run errands for the townsfolk. Every task ends with a real fact about Antarctica.

Every house in the town can be visited: walk in through the door to find beds, stoves, furnaces and more, and the Great Emperor's igloo is open too. Homes show as little igloo and house icons on the map and the minimap. In the wardrobe you can dress your voyager up with sunglasses, a gold chain, a dog tag, a scarf, a backpack and more.

The game runs in any modern browser (tested on a Huawei MatePad in Edge). Nothing has to be installed.

## The main menu

The game opens on a little blocky Earth turning in space. Press **Start** and the camera dives at it: the Earth turns its white south side to you, you fall through the clouds, and the region cards come up out of them. With **Continue** you drop all the way down to where your voyager is standing.

- **Start** begins a new game on the region screen: one card per region (The Snow Areas, The Forest Areas, The Tropical Areas, The Desert Areas), with the next region peeking in from the side. Swipe, tap the arrows or use the arrow keys to look around, and press **Play** to set sail (the first time, you make your voyager first). Only The Snow Areas (Antarctica) is playable so far. Once you have played, **Continue** carries straight on from your save, and **Start again** opens the region screen for a brand-new voyage (it asks before wiping your save). While you play, the **Menu** button pauses the game.

  To add a region, add an entry to `REGIONS` at the top of the regions code in `game.js` (title, place, blurb, theme) and set `ready: true` with a `play` function once it can be played.

Your progress is saved on your device. The story saves at checkpoints (the start, waking up in the snow, the ice slide and the Great Emperor's igloo). In the valley, your tasks, bag, map pointers and where you are standing are saved every few seconds. If the page reloads, you carry on straight away.
- **Team up** opens *The heavy sledge*, a job for four that nobody can do alone. See [Team up](#team-up).
- **Wardrobe** changes your voyager's look, including accessories. Your look is remembered on that device. To change clothes mid-game, press Menu, then Wardrobe.
- **Options** has graphics, sound effects, typing sound, music, voices, the film look (light, colour and grain) and animations. If your device has animations switched off in its own settings, the menu tells you so once and offers to turn them on for this game. The music has a slider, which starts at 39%. **Hear the maths** (under Music) plays every tune and maths sound with its graph and its formula.
- **Credits** lists everyone who made the game, including the voice cast.

## How to play

| | Keyboard | Touch |
|---|---|---|
| Move | W A S D or arrow keys | Joystick, bottom left. It shows while you play with your fingers and goes away as soon as you use a keyboard or mouse |
| Run | Hold Shift | Push the joystick all the way up for a moment. Push on up to **RUN** and let go to keep running by yourself; touch the joystick or tap **RUN** to stop. A tap on **RUN** also switches running on and off |
| Look around | Click the game to grab the mouse, then move it (Esc gives the cursor back). Dragging with the mouse works too. Leave it for a few seconds and the camera goes back behind you | Drag on the screen |
| Change the camera: behind you or first person | V, or the View button | The black gear on the clock board, top right, then View |
| Talk | E or Enter | Talk button |
| Pet a penguin | Space | Pet button |
| Swim | Walk into the water (get out before the Warmth bar runs out!) | Same, with the joystick |
| Fish (reel in trash) | E or F near trash in the water, then tap Space or E fast | Fish button, then tap REEL fast |
| Map (after the igloo) | M. Drag to move, scroll or + and - to zoom | Tap the minimap. Drag to move, pinch to zoom |
| Place your pointer | Click the big map | Tap the big map |
| Bag | I or Tab | Tap the item wheel, bottom right |
| Task board | J | Tap TASKS, top middle |
| Pick an item on the wheel | 1 to 9, or scroll the mouse | Swipe the wheel, or tap an item |
| Go into a house | Walk through its door | Same, with the joystick |
| Pause / main menu | The black gear on the clock board, top right, then Menu | Same |
| Climb the ice (in the rescue) | W and S to climb, A and D to move sideways | Joystick |
| Dodge falling ice | Hold Q to dodge left, E to dodge right | Press and hold the round button |
| Tie a rope, fix things | Hold Space or E | Press and hold the round button |
| Tune the radio (last quest) | Left and right arrows, or A and D | Turn the dial with your finger, or hold the arrow buttons |
| Use the item in your hand (eat, feed, ride, cut a hole...) | Q | Use button |
| Move things in the bag | Drag an item to another slot, or click it and then click where it goes | Tap an item, then tap where it goes (or drag it) |
| Trade | E at any market stall | Trade button at a stall |
| Skip a cutscene | Esc | Skip button (the storm, the valley and the chick rescue can only be skipped after you have seen them once) |

In the captain's cabin, tap the captain to make him laugh.

## The loading screen

Every time the game loads something (the page, a new voyage, carrying on from a save, the way to the next map), the screen is black and only the logo is there, far down on the right. It breathes until the next place is ready.

## The screen

| Where | What it is |
|---|---|
| Top left | A square minimap that turns with you. Tap it and it flies up and grows into the full map, with your tasks beside it |
| Top middle | The task board. It drops down on its chains when your task changes and goes back up after five seconds. Pop-ups show here too |
| On the TASKS tab | How many metres it still is to the place you have to go. The board also shows one little square for every piece of the job |
| Top right | One board with the time, the sun or moon, sunrise and sunset, and a black gear. The gear opens a drawer with View and Menu |
| Beside the clock | The full screen button. It hides the browser's own bars, and pressing it again brings them back. It is in the corner of the main menu too. A browser that cannot do full screen, such as Safari on an iPhone, does not show it |
| Bottom right | The item wheel. Tap it and it grows into the whole bag |

If you have not come any closer to your goal for a good while, the board drops down once more by itself. Pieces of rubbish picked up one after another sound higher and higher.

A gold **!** over someone means a new quest, and a gold **?** means you have what they asked for. The yellow badge on the map is where to go next.

## Team up

Four friends bring a heavy sledge with a warm-air generator over the ice to the TEF flag.

1. **The gate** only stays open while two of you stand on the two plates. A third one runs through and pulls the lever.
2. **The bridge** needs four planks. Everybody carries one.
3. **The sledge** does not move for one alone. The more of you push, the faster it goes.

Play it with three helpers, who choose their own part, say what they are doing and leave the open one to you (a yellow arrow shows it). Or press **Watch them first** and see how a team solves it. At the end you see what everybody did.

Playing it with friends over the internet is prepared and gets switched on later: [supabase/README.md](supabase/README.md).

## Weather and the southern lights

The weather changes by itself: clear skies, clouds, snowfall, mist, rain and blizzards. In a blizzard the colony crowds together and you should look for shelter. In the rain the chicks press up against their mothers, because their down isn't waterproof. On clear nights the southern lights ripple over the bay and shine back from the water.

## Small things you notice

Everybody has a soft shade under their feet, and warm breath shows in the cold. Skates, sleds and the slide throw up little chips of ice, and the view opens up a bit when you go fast (not if your device asks for less motion). In the ice cave and the Emperor's igloo your steps echo.

On **Low** graphics the game draws less detail far away, so it stays smooth on a tablet. **High** adds more glow, shadows and reflections.

## Day and night

A day lasts 10 real minutes, then night falls for 10 more, with a sunset and a sunrise in between. At night the lantern posts glow and the real southern stars come out: about 100 bright stars at their true places, ten constellations, the Milky Way and the two Magellanic Clouds, as you see them from 64 degrees south. They turn slowly around the south pole of the sky. Keep your view on a constellation and its lines and name light up, with one thing to know about it. Buy a headlamp at the market to light your way.

At dusk the colony goes to bed. The townsfolk walk home and sleep in a little huddle beside their house, the crèche chicks pile up together with their mothers round them, and everyone else nods off where they stand, heads bowed. You get sleepy too: go into any cabin or igloo, walk up to the bed and press **Sleep** to rest till morning.

In the fathers' huddle, every few minutes an egg cracks open and a chick pops out on its father's feet. Hatched chicks stay hatched in your save.

## The market, pebbles and item uses

Penguins pay in pebbles. You earn them by recycling trash at the recycling bins (2 each), selling things at any market stall, feeding or tickling penguins, giving them shells, and finishing quests. Everything in your bag does something:

| Item | What it does |
|---|---|
| Fish, silverfish, squid, krill | Eat it to warm up, or feed it to a penguin |
| Bottle, can, bag, net | Recycle at the recycling bins for pebbles |
| Rope + planks | Craft a sled (2 rope, 4 planks), then ride it to zoom over the snow |
| Feather | Tickle a penguin |
| Shell | Give it to a penguin, which gives you pebbles back |
| Medal | Show it off, and the penguins clap |
| Antenna | Listen to TEF radio for facts about Antarctica |
| Battery | Light a little lantern on the snow |
| Wire | Make your fishing line stronger for a few minutes |
| Ice axes | Cut a fishing hole at the edge of any water: the frozen pond, the sea ice or any shore |
| TEF pin | Worth 10 pebbles, and the Thermal jacket needs one |

| Binoculars | Look far across the valley; steer the view with the joystick |
| Snow shovel | Dig where the snow sparkles: pebbles, shells, rope and more are buried there |
| Ice skates | Glide fast on ice and along the laid paths: let go and you flow round the bends. Slow on soft snow |
| Whistle | Penguins and chicks nearby follow you for half a minute |
| Ice sculpture | Put it down on the snow and the penguins come to admire it |

Every stall sells its own goods:

| Stall | Sells |
|---|---|
| Fresh Fish | Fish, silverfish, squid, the Lucky lure and the Pro reel |
| Krill Soup | Krill and Hot krill soup |
| Pebbles | Big pockets and the Thermal jacket |
| Wreck Finds | Rope, planks, batteries, wire, ice axes, the headlamp, and the new tools: binoculars, shovel, ice skates and whistle |
| Ice Art | Ice sculptures and Snow grippers |
| Shells | Glacier shells and Fishy perfume |

Buffs (soup, grippers, lure, perfume) last a few minutes; perks (jacket, headlamp, reel, pockets) are yours for good. You can sell things at any stall.

## After the Elder's story

When the Elder is done thanking you, he points you to a cabin: press **Sleep** at the bed. Something visits in the night. Next morning you wave to the Elder, and he has a job for you: **Catch Pip!** (below). When Pip is caught, he runs off to his friends, and you go to see the chicks playing on the ice at the end of the big blue bay. The glacier is melting: meltwater pours off it, there are pools on the sea ice, and a sheet of sea ice has already cracked off and floats in the water. While the chicks' parents tell you about it, the sheet drifts away: an icequake. Everyone jumps back as the shaking breaks a giant icicle off the glacier; it drops, hits the ice tip first and topples across it like a wall, cutting the chicks off behind it, with a strip of open water in front. Two seconds later the parents turn to you for help. Grab the ice axes, jump the water and climb the wall. Lumps of ice break off the top of the icicle and slide down at you (the last one falls while you're still about 5 blocks from the top): time slows down and a round button pops up for about ten seconds on the side you should dodge to. Hold Q to dodge left or E to dodge right (on a tablet, hold the button). Rest on top, climb down the far side, tie the chicks with rope and haul them up, then loosen the rope: they slide into the water and swim to their parents. Then watch what happens by the junk from the shipwreck, outside the ice arch, where something with red eyes has company.

The valley also has a cave inside a rocky, snow-capped mountain (on the map). Three treasure chests in its chamber hold pebbles, rope, planks, squid and a TEF pin; walk up to one and press **Open**. The path where you chase the chicks runs through a canyon of icicles.

At the west end of the valley, past the small igloo, a road climbs through the hills to a gate. It is closed, with a sign beside it, until your work in Antarctica is done. When you say goodbye the sign is gone and the gate stands open, with white mist right up to its posts. Nobody can see where the way goes. From then on it stays open.

The colony is busy, but nobody walks through anybody: penguins step round each other, the stalls, houses and the ice pillar in the market, and you can't walk through them either. South of Fin's fishing grounds, the bay's long arm runs past the glacier and out to the open sea between gentle snowy slopes. The hill from the ice arch down into the valley has swells, gullies and boulders now, the hills beside the top of the slide come down to it instead of standing over it as sheer walls, and the old shipwrecks are full size: one is jammed against the icicle canyon by the arch, one lies on the open ice near the dock, and one ran aground by the crèche.

### Catch Pip!

A short main quest between the clean-up jobs and the falling icicle. It takes about two minutes. Pip, the smallest chick, has sneaked off to the market and grabs everything he sees. You follow him round the six stalls. At each one a sign drops down with everything that stall sells, what it costs and what it is for (23 things in all), and you try one of them yourself:

| Stall | You | Pip |
|---|---|---|
| Fresh Fish | throw him a fish | swallows it whole, and then there is the burp |
| Krill Soup | drink a cup of hot soup (you really stay warm for 3 minutes) | falls head first into the pot and runs off with a bowl on his head |
| Pebbles | try on the big pockets | fills his own pair until they rattle, and loses pebbles all the way to the next stall. They are yours |
| Wreck Finds | dig in a heap of snow that breathes | is inside it, sneezes, and has the whistle |
| Ice Art | put down an ice penguin | falls in love with it and freezes to it by the beak |
| Shells | spray the fishy perfume | jumps off the roof into your arms |

The prize is 15 pebbles and the whistle. Where you are in the quest is saved. The code is in `p81d_pip` in `game.js` (search for `CATCH PIP`).

## The TEF Station and its quests

The TEF Station is the orange hut on stilts with the big screen on its roof, at the foot of the hill on the north side of the colony. When you first see it, it is dark: its last keeper left long ago, and only the screen blinks now and then. After the ice rescue the first main quest, **The Sleeping Computer**, starts by itself. You find the keeper's note, wipe the dust off the old computer, pull the generator back to life and switch it on. It checks itself, sets itself up with a loading bar, asks you two questions (one is the colour of your screen), and then the bar gets stuck, because somebody already lives in there.

That is **Teffy**: T, E, F, and a Y, because she always asks why. She is an AI, her face is two eyes on the screen, and they follow your finger. From then on she gives out the quests, and the big screen on the roof wakes up over the whole colony. A gold **!** floats over the station when she has a new quest. Walk up to the computer and press **Use**. Quests show up in Tasks, at the top of the screen and on the map, and you can have more than one going at once.

You never have to walk back to the station just to hear "thank you". When the last step is done, the sign with your prize drops down right where you are and tells you what comes next. Teffy does not call after every job: the next one waits for you at the station, under the gold **!**. Her card only comes up when every job is done and you have to wait.

The camera tells the story of every quest: it pulls back and shows you where to go, leans in at your side while you work, swings round when you find something, and each part ends with its own little scene. Any of them can be skipped.

| Quest | Kind | What you do |
|---|---|---|
| The Sleeping Computer | Main | Look inside the orange hut, read the note, wipe the glass with your finger, start the generator on the left side of the hut, and switch the computer on |
| A feast for the colony | Main | Catch 2 silverfish, a squid and 2 krill at the bubbling fishing spots by Fin's fishing grounds, on a shelf under the hills on the far west shore of the bay (take the path marked FISHING GROUNDS off the road out of the valley), then lay them out on the long table by the market and ring the bell. The whole colony comes running, and so does somebody who never leaves his igloo |
| The penguins' problems | Side | Pump up the buoy at the end of the chicks' slide, press snow blocks into the holes of three igloos, feed two hungry fishers, and find five lost chicks. Walk up to a chick and it follows you: lead them home to the crèche in a line |
| Fix the station radio | Main | Find an antenna at the old wreck, a battery in the ice cave and wire by the builders' ice pile, fit them to the radio inside the station, then turn Teffy's dial until the two waves match. You may hear a few others on the way to TEF Headquarters |
| The Keeper's Watch | Main | Starts when everything else is done. See below |

A quest only counts what you do yourself: the fish you catch and the parts you pick up while the quest is running, not what is already in your bag. You hand things over with the button (**Lay the table**, **Give the fish**). You can also ask Teffy to do a finished quest again, for a few pebbles.

More quests are on the way. Each one is written into `QUESTS` in `game.js` (search for `QUESTS.push`): a title, what the station says, the steps and what it says when you are done. The step types are listed in a comment above `const QUESTS`.

## The Keeper's Watch: the end of Antarctica

When every quest is done, Teffy's card pops up wherever you are: **Continue**, or **Stay for a while**. If you stay, a small clock at the top counts down one minute of free time (tap it to go on sooner). Then nine days fly by without any news, one bar of the music for each day. Then you stand beside the chicks in new clothes: a leather jacket in the colour you picked, rugged boots, a scarf and ear muffs instead of a cap. Your glasses and chains stay, and the jacket and the boots are in the wardrobe too. A siren goes off, and Teffy calls you.

1. Answer the call from Headquarters: other voyagers are close, and you will all meet at the Beginning of Everything. On the way, find the watch the last researcher left behind.
2. Ask the Great Emperor for it.
3. Give the watch to Teffy, who needs one night, and sleep in any bed. In the morning you pack your bag.
4. Take the watch. Teffy lives on your left arm from now on.
5. Say goodbye to everyone at the market, and walk up to the closed valley.

The last walk is filmed with moves from a film maker's list: a **worm's eye** view of your boots on the steps, a **crane up** along your back, **tracking** with you to the gate, and then four shots for the last look back, each with one slow move and no zoom. **Over the shoulder:** the camera rises a little and the valley opens up in front of you. **Over the valley:** it glides a little way out. **At your boots:** low on the ground, you turn round and walk past the camera. **Into the distance:** from behind, you walk away between the posts, smaller and smaller, until everything is white and quiet.

The pictures also follow rules of composition: the rule of thirds for you and the Elder, foreground when you wave, symmetry with a chick on each side, leading lines up the steps, a frame within a frame for the valley between its walls of ice, and negative space for the last one, with you small under all that white.

The sign comes down on its chains, **Task complete**, the white stays for a moment, the loading screen comes, and you are in the next map: the Valley of the Beginning.

## The Valley of the Beginning: part 2

Behind the white mist lies a second valley, with a town that has stood there since the very first story was told. About 300 seals live in it, and whales swim in its rivers. The land is as big as the first valley, and you can walk everywhere.

First you choose who you travel with: **Solo**, **Public server** or **Party** (see [Playing together](#playing-together)). Then the story starts:

1. **The arrival.** You walk out of the mist with snow on your shoulders, a red nose and your scarf over your mouth. The camera rises over your shoulder, dives into the gorge and flies over the town. Seals wave at you, and a whale leaps out of the river.
2. **Two seals** meet you at the gate and show you the way through the town to the palace.
3. **The palace.** The emperor of the seals sits on his throne, the emperor of the whales floats in a great pillar of water, and between them stands Darwin, the brother of the Great Emperor.
4. **Follow Darwin** through the town. He waits when you fall behind, and stops at six places.
5. **The guest house.** Other voyagers sit round the fire. Your room is in a caravan. You unpack, put the picture on the table and sleep.
6. **The next morning**: go and talk to Darwin. On the way your eyes keep getting caught by things: a whale that jumps, a race in the colosseum, whales that pass under the bridge.

There the story stops for now, with **To be continued...** You can keep exploring the whole valley.

| Place | What it is |
|---|---|
| The forum | The market square in the middle, with a statue of a whale |
| The library | Every story of the valley since the very first one |
| The cave homes | Seals live inside the cliff on the west side, over the river |
| The food street | Krill, warm bread and the catch of the morning |
| The colosseum | Races and ball games, and seals in all the seats |
| The lake of the whales | Towers with their front doors under the water, below a mountain of ice that floats in the air. A waterfall pours out of it |
| The guest house | The voyagers' house, with caravans beside it |
| The palace | At the end of the main street |

The minimap and the big map show this valley too, with the name of every place. To go home, walk back up to the gate and press **Go back**; the gate in the first valley brings you here again. Where you are in the story is saved.

The code is in the parts `VALLEY OF THE BEGINNING` in `game.js`: the land (`V2.h`), the town, its people (`FOLK`), the scenes (`v2Arrive`, `v2Walk`, `v2Court`, `v2Inn`, `v2Morning`), Darwin's tour (`TOUR` and `STOPS`) and playing together (`NEAR`).

## The music is maths

There are no music files for the voyage. Every tune is a set of functions, and the game works them out into sound on your own device the first time each one is needed.

- **x is time and y is how high the sound is.** Where the graph has a gap, there is silence.
- **Chords** are one line that jumps between its notes 24 times a beat.
- **Drums** are a pitch that drops very fast: `46 + 170e^(-32t)`.
- **Sung notes** start a little high and fall onto their pitch: `+ 2.5e^(-18t)`.

| Tune | Where you hear it | Its formula |
|---|---|---|
| Little Blue World | Main menu | `y = c(x) + p(abs(mod(2x, 8) - 4))` |
| The Captain's Waltz | On the ship | `mod(x, 3) = 0`: bass, else chord |
| Small Footprints | Walking in the valley | `y = c(x) + q(mod(2x, 8))`, each note `0.02(1 + sin(7x))` beats late |
| Count the Stars | Night | `y1 = c(mod(4x, 5))` and `y2 = c(mod(2x, 3))` |
| Valley Morning | Walking in the valley | `y = P(round(3sin(πx/8) + 2sin(3πx/8) + 1.6cos(πx/32)))` |
| Ice Breaker | When you stand still for 10 seconds | chords `(1 - e^(-6mod(x, 1)))`, so they duck away on every beat |
| Little Blue Rush | When you stand still for 10 seconds | the main theme at 174 beats a minute |
| Wait for Me! | Running after the chicks | a push where `mod(3k, 8) < 3` |
| One More Wave | Under the southern lights | `y = sin(x) + sin(2x)/2 + sin(3x)/3 + ...`, one wave more every bar. The bells ring only on prime numbers |
| Southern Lights | Night | `y = a + (b - a)(1 + tanh(1.6(x - 6.4)))/2` |
| Market Day | The market | `y = chord(mod(floor(24x), 3))` |
| Icequake | Storms and the cracking ice | `y = 62 + 5tanh(tan((0.38x)^3/20))` |
| The Climb | The rescue | `y = c(x) + 2abs(mod(4x, 6) - 3)` |
| The Big Slide | The slide down to the valley | `y = c(x) + 2floor(4mod(5x/4, 1))` |
| Crystal Cave | The ice cave | `y = P(round(3.4 + 3sin(10x) + 1.5sin(2x/7)))` |
| TEF Station | The station | `y = chord(mod(floor(24x), 4))`, and the high beeps spell T E F in Morse code |
| Dinner Is Ready! | The feast | three steps to every beat |
| Home Again | The end of the rescue | `y = c(x) + p(3 - abs(mod(3x, 6) - 3))` |

| Nine Days | Nine days without news | one bar for each day, a little faster every day |
| Headquarters Calling | The call from Headquarters | short, long, short, long, and T E F in Morse code |
| An Old Friend | The Emperor and the watch | the Emperor's song, but in major |
| Why Didn't He? | Teffy alone with the watch | a question, and one slow beep |
| Teffy on Your Arm | Teffy moves into the watch | ta-da on `x = 16` and `x = 16.75` |
| Until We Meet Again | Goodbye to the colony | the main theme, white on `x = 48` |
| The Beginning of Everything | Arriving in the second valley | horns on `4, 5, 6, 8, 9, 11`, and everything at once on `x = 24`, when the white opens |
| Town on the Rivers | Walking through the town | a boat song on `mod(x, 3)`: the left hand rows `0 4 7 9 7 4` |
| Before Two Thrones | In front of the two emperors | a slow step where `mod(x, 2) = 0`, and a low bell |

`c(x)` is the chord at that moment, `p` picks one of its notes, and `P` rounds to the nearest note of the scale. The music stays in the background while you are busy, and gets softer while people talk. Stand still for 10 seconds and a loud tune starts; the first move brings the quiet one back. It also takes a rest now and then so you can hear the wind. In the valley and at night two tunes take turns.

### Every scene has one tune

A scene keeps the same tune from its first picture to its last, softly, and softer still while somebody speaks. Only four scenes have a second tune, because there the story turns: when the blizzard reaches the dock, when the ice breaks, when you first see the Emperor, and after the silence in his igloo. A tune never changes while somebody is speaking.

| Scene | Tune |
|---|---|
| The ship and the goodbye at the dock | The Captain's Waltz |
| The blizzard | White Wall |
| Waking up | Two Small Faces |
| Into the valley | Valley of Emperors |
| The ice slide | The Big Slide |
| The Great Emperor | Before the Emperor, then His Majesty from the moment you see him |
| The night | Southern Lights |
| The talk about the melting ice | Meltwater |
| The icequake | White Wall |
| The end of the rescue | Home Again |
| The dark bear | Red Eyes |
| The computer wakes up | Someone Is Watching |
| Nine days without news | Nine Days, then only the siren |
| The call from Headquarters | Headquarters Calling |
| Asking the Emperor for the watch | His Majesty, a full moment of silence, then An Old Friend |
| Teffy alone with the watch | Why Didn't He? |
| Teffy in the watch | Teffy on Your Arm |
| Goodbye | Until We Meet Again |
| Arriving in the second valley | The Beginning of Everything |
| The walk with the two seals | Town on the Rivers |
| The two emperors | Before Two Thrones |
| The guest house | Southern Lights |
| The next morning | Valley Morning |

#### From one tune to the next

A tune is never cut off. It plays to the end of its phrase while it sinks away, gets duller and leaves an echo behind, and then the next one swells up. How long that takes depends on the feeling (`MSEG` in `game.js`): danger comes in quickly, calm comes back slowly.

- Walking along the edge of the market no longer flips the music. A new part of the valley gets its tune when you stay there for a few seconds and the last tune has had its time.
- Before the blizzard and the icequake the music sinks first, so the danger has room to arrive.
- Big moments land on the picture: the first beat falls exactly when the blizzard comes, when the ice breaks, when you first see the Emperor and when the dark bear appears.
- In the Valley of Emperors the pictures follow the tune. The tunnel is quiet, the first beat is the light in your eyes, the big theme starts when the valley opens, the small busy part belongs to the chicks and the town, and the theme comes back for the last wide view.
- While somebody talks the music goes down gently instead of stopping.

#### You build the music

The music behaves like a film trailer: it builds up, stops dead and comes back with a hit. Here it is the player who sets it off (`musLive` and `musSoft` in `game.js`).

Three tunes are made in three layers of the same length that play together: the pulse, the drums and the theme.

| Where | What the music does |
|---|---|
| Climbing the icicle | The pulse starts alone. The drums join after the sixth lump of ice, the theme after the eleventh. A lump over your head stops the music dead, and a dodge brings it back with one big hit on the next half beat. If the ice hits you there is no hit, and the theme stays away for four seconds. The bass goes before the top, so the last hit is the biggest |
| Running after the chicks | The closer you get to the ice arch, the more of the tune you hear. The bass goes just before the arch |
| The ice slide | The pulse, a held breath, a hit when you let go, then the theme. No bass while you look through your own eyes, and a hit in the snow drift |
| The blizzard, the falling icicle, the dark bear | A held breath, then a hit on the picture |
| A scene where time stands still | The music stops with it and comes back with a hit |
| Walking in the valley | The calm tunes stay as they are. While you run, skate, sled, reel in trash or push the heavy sledge, a light beat joins in, and it fades when you slow down |
| Catching Pip, pulling something out of the water | One hit, on the beat |
| In the water | The music gets duller the colder you are, and opens up when you climb out |

Every hit is a chord in the key of the tune that is playing, moved onto the chord of that moment. New layers always come in at the start of a bar. On low graphics the three tunes stay in one piece to save memory; the stops, the hits and the beat are the same.

**Hear the maths**, in the options, plays all of them, and a few more that are only there to listen to.

### The sounds of the valley

The other sounds are worked out from functions too, and each one comes from the place where it happens: softer and duller when it is far away, left or right of you, and muffled through a wall.

- **Penguins** say hello as you pass. Now and then one calls for its chicks, and a chick answers. A grown emperor penguin really has two voices at once, and so do these.
- **Chicks** cheep, whistle when they are happy, and call when they are lost. In the quest with the lost chicks, follow the sound.
- **Weather:** the wind comes in gusts that pass from one side to the other, louder in a storm and higher up. Falling snow is a very soft patter.
- **Footsteps** are quiet and muffled, and different on snow, the paths, ice, wood and stone.
- **Water** laps at the edge of the bay, penguins splash when they dive, and the stoves crackle.

## Playing together

The Valley of the Beginning is made to be visited with others. At the gate you choose:

| | Who you meet | Chat |
|---|---|---|
| **Solo** | Nobody. The voyagers in the guest house are played by the game | |
| **Public server** | Up to eight voyagers in one valley. When it is full, the next one opens | Ready-made phrases only |
| **Party** | Up to five friends, with a code of six letters and numbers | Phrases, or up to 12 words through the word filter |

One player's device runs the valley for everybody. If that player leaves or loses the connection, the next player's device takes over by itself and everybody stays where they are. Names come from a list, so nobody has to give their own. Everyone can be muted or reported from the list of voyagers.

**This has to be switched on once**, in Supabase: [supabase/README.md](supabase/README.md). Until then the two online choices are grey and Solo works right away.

For bigger worlds there is a server of its own in [server/README.md](server/README.md).

Options has a setting for the chat: everyone's messages, quick phrases only, or off.

## Run it yourself

The game loads its 3D models with web requests, so opening `index.html` straight from your files won't work. It has to come from a web server:

- **GitHub Pages:** in the repository go to Settings › Pages, choose "Deploy from a branch", pick `main` and `/ (root)`, and save. The game appears at `https://<your-username>.github.io/<repository-name>/` a minute later.
- **On a computer:** run `python3 -m http.server` in this folder and open `http://localhost:8000`.

If the game is slow or shows a graphics error, add `?gfx=low` to the end of the address, or choose Options › Graphics › Low on the main menu.

## Add your own captain art

Put a square picture named `captain.png` next to `index.html` (on GitHub: Add file › Upload files). It shows in the captain's pop-up dialogue and as the 3D captain's face. Without it, a pixel-art captain is shown.

## Voice acting

The dialogue can be voiced, including the player's own answers when they play as the girl voyager. Put recordings in the `voice` folder, named after each line, and the game plays them when that line shows. `voice/README.md` lists every line, who says it and the file name to use. Add the voice cast's names to `credits.json` and they appear in Credits.

## The film look

The whole game is drawn through one camera lens: light beams, haze that separates near from far, soft shade in the corners, glow and gentle colour. Every place and hour has its own look, in the block in `game.js` called THE LENS (`LENS`). By day the snow, the paths and the trail stay bright white and the ice stays blue. Sunset is warm, a blizzard is grey and thick, the night is blue.

Story scenes also get their own lights and sounds, in the block called THE FILM LOOK:

- `FLOOK` holds the lights: sunset, golden hour, cold, storm, dusk, noir. Each sets the sun, sky, fog, exposure and warmth.
- `FPLAN` says which light each scene has, from which step, and how slowly it changes.
- `FCUES` says which sound plays when (`audio/film/`), and where the music holds its breath (`hush`).

Options > Film look turns the picture part off. Sound effects sets how loud the sounds are. Low graphics keeps the colours and the haze but leaves out the beams and the glow, and a slow device drops them by itself.

## Achievements and secrets

Open the **Journal** from the main menu or the game menu to see what you have earned, your finds from the shore and what the colony has built. There are 24 achievements: common, rare and diamond. An achievement waits for a quiet moment, so it never talks over a scene.

There are also ten **secret** ones. The journal shows them as **???** with a small riddle, and the name appears when you find it. They are only for fun: *Legend of the Ice* does not need them.

## Why it stays fun (and what is left out on purpose)

| What keeps people playing | Where it is in this game |
|---|---|
| A clear goal that is close, and you can see how close | Metres on the TASKS tab, a square for every piece of the job |
| A prize the moment you finish, not after a walk back | The sign and the pebbles come down where you are |
| One job leads to the next | "NEXT" on the sign, and Teffy's card with the next job |
| Talking is short, and you can keep walking | The stall keepers and Teffy's card never stop you |
| Something new every few seconds, and a joke | Six stalls, six different things to do, six accidents |
| A trail to follow | Pip's pebbles, the bubbling water on the map |

Left out on purpose, because many players are children: streaks you lose when you miss a day, lucky boxes, "only today" offers, and anything that makes you feel bad for stopping. You can always say **Later**.

## Words that are typed

Whatever somebody says is typed out letter by letter, with the soft click of a keyboard. It is the same click for everybody, made in `game.js` (`keyMake`), so there is no sound file.

- Only people who speak are typed. Signs, the logbook and the storyteller's captions are simply there.
- Teffy and Headquarters type on the computer the way they always did, and you hear their own voices.
- Tap the box, or press Enter or E, to see the whole line at once.
- When a recording from the `voice/` folder plays, the keyboard is quiet.
- Options > Typing sound switches the click off. Sound effects sets how loud it is.

## Film clips

A finished clip from the cutscene pack can play in place of its live shot. The title, captions, music, black bars and Skip button stay the game's own.

1. Save the clip as `clips/clip_13.mp4`. If the voyager is in it, save two: `clips/clip_13_boy.mp4` and `clips/clip_13_girl.mp4`. Use 1080p MP4 (H.264), a few MB at most.
2. Add it to `CLIPS` in `game.js`, with `kid: true` if there is a boy and a girl version.
3. Put `clip:'13'` on its step in the cutscene.

Clips load when their cutscene starts. The live shot plays instead when a clip is missing, is not loaded in time or gets stuck, when the browser is set to save data, and when the player wears anything other than the standard boy or girl clothes, because the clip would show the wrong outfit.

## Files

| File | What it is |
|---|---|
| `index.html` | The page, menus, dialogue boxes and the pixel font |
| `game.js` | The whole game: world, characters, penguin town, story, tasks |
| `lib/` | three.js r128 and its glTF loader, kept here so the game works offline |
| `models/` | Snow and gravel blocks, wreck props and the old sailing ship, as glTF |
| `credits.json` | The names (and logos) shown in Credits on the main menu |
| `img/` | The Earth Foundation logos and the TEF globe (`globe-*.png`, in turquoise, cream, white and dark) used on the cape, chest prints, station, menus and screens |
| `voice/` | Voice recordings for the dialogue (see `voice/README.md`). Teffy's lines are already in there |
| `clips/` | Finished film clips that play in place of a live shot (see Film clips below) |
| `server/`, `render.yaml` | The multiplayer server and how to put it online |
| `online.json` | The address of the multiplayer server. Empty means there is none yet |
| `audio/film/` | Short film sounds for the story scenes: booms, risers, wind, heartbeats |
| `audio/` | Recorded music, such as the song for the secret party (see `audio/README.md`) |

## Credits

- 3D engine: [three.js](https://threejs.org) r128, MIT licence (see `lib/LICENSE-three.js.txt`)
- Block and prop models: [KayKit](https://kaylousberg.com) by Kay Lousberg and [Quaternius](https://quaternius.com), CC0
- The voices of Teffy and TEF Headquarters: acted with [Qwen3-TTS](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) (Apache 2.0 licence), one direction per line, and given their own sound with [Chatterbox](https://github.com/resemble-ai/chatterbox) (MIT licence). Their sound, and the voice of the last keeper, come from [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0 licence). No real person was copied
- Music and maths sounds: made from functions for this game. The idea comes from the maths videos by Sound Factory (@Sound-Factory-x8t), Sound Labs (@sound.labs8), theglobely, MathNovaTutor and offsrambledegg. The curves `tan(x³/20)` and `sin(8/x)` are after Sound Factory (@Sound-Factory-x8t), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Font: [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans), SIL Open Font Licence
- Story, characters, penguin town and code: MocaCad, built with Claude
