# Earth Voyagers: Antarctica

Earth Voyagers is a blocky 3D story game about Antarctica, made for The Earth Foundation (TEF) community by MocaCad. This first chapter is set in Antarctica.

You make your own voyager, sail south on the cruise ship *Earth Voyager*, and get stranded on the ice when a blizzard hits the dock. Scared penguin chicks lead you through shipwreck debris and an ice arch into a hidden valley, where a whole penguin town lives. You belly-slide down an ice path into the valley with the chicks, meet the Great Emperor and his adviser the Elder, then fish plastic out of the pond and the bay with a fishing rod and run errands for the townsfolk. Every task ends with a real fact about Antarctica.

Every house in the town can be visited: walk in through the door to find beds, stoves, furnaces and more, and the Great Emperor's igloo is open too. Homes show as little igloo and house icons on the map and the minimap. In the wardrobe you can dress your voyager up with sunglasses, a gold chain, a dog tag, a scarf, a backpack and more.

The game runs in any modern browser (tested on a Huawei MatePad in Edge). Nothing has to be installed.

## The main menu

The game opens on a little blocky Earth turning in space. Press **Start** and the camera dives at it: the Earth turns its white south side to you, you fall through the clouds, and the region cards come up out of them. With **Continue** you drop all the way down to where your voyager is standing.

- **Start** begins a new game on the region screen: one card per region (The Snow Areas, The Forest Areas, The Tropical Areas, The Desert Areas), with the next region peeking in from the side. Swipe, tap the arrows or use the arrow keys to look around, and press **Play** to set sail (the first time, you make your voyager first). Only The Snow Areas (Antarctica) is playable so far. Once you have played, **Continue** carries straight on from your save, and **Start again** opens the region screen for a brand-new voyage (it asks before wiping your save). While you play, the **Menu** button pauses the game.

  To add a region, add an entry to `REGIONS` at the top of the regions code in `game.js` (title, place, blurb, theme) and set `ready: true` with a `play` function once it can be played.

Your progress is saved on your device. The story saves at checkpoints (the start, waking up in the snow, the ice slide and the Great Emperor's igloo). In the valley, your tasks, bag, map pointers and where you are standing are saved every few seconds. If the page reloads, you carry on straight away.
- **Wardrobe** changes your voyager's look, including accessories. Your look is remembered on that device. To change clothes mid-game, press Menu, then Wardrobe.
- **Options** has graphics, sound effects, music, voices, the film look (grain and vignette) and animations. If your device has animations switched off in its own settings, the menu tells you so once and offers to turn them on for this game.
- **Credits** lists everyone who made the game, including the voice cast.

## How to play

| | Keyboard | Touch |
|---|---|---|
| Move | W A S D or arrow keys | Joystick, bottom left (only shows on touch screens) |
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

## The screen

| Where | What it is |
|---|---|
| Top left | A square minimap that turns with you. Tap it and it flies up and grows into the full map, with your tasks beside it |
| Top middle | The task board. It drops down on its chains when your task changes and goes back up after five seconds. Pop-ups show here too |
| Top right | One board with the time, the sun or moon, sunrise and sunset, and a black gear. The gear opens a drawer with View and Menu |
| Beside the clock | The full screen button. It hides the browser's own bars, and pressing it again brings them back. It is in the corner of the main menu too. A browser that cannot do full screen, such as Safari on an iPhone, does not show it |
| Bottom right | The item wheel. Tap it and it grows into the whole bag |

A gold **!** over someone means a new quest, and a gold **?** means you have what they asked for. The yellow badge on the map is where to go next.

## Weather and the southern lights

The weather changes by itself: clear skies, clouds, snowfall, mist, rain and blizzards. In a blizzard the colony crowds together and you should look for shelter. In the rain the chicks press up against their mothers, because their down isn't waterproof. On clear nights the southern lights ripple over the bay and shine back from the water.

On **Low** graphics the game draws less detail far away, so it stays smooth on a tablet. **High** adds more glow, shadows and reflections.

## Day and night

A day lasts 10 real minutes, then night falls for 10 more, with a sunset and a sunrise in between. At night the lantern posts glow and stars come out. Buy a headlamp at the market to light your way.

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
| Ice skates | Glide fast on ice (the frozen pond, the sea ice, the slide path), slow on soft snow |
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

When the Elder is done thanking you, he points you to a cabin: press **Sleep** at the bed. Something visits in the night. Next morning, wave to the Elder and go to see the chicks playing on the ice at the end of the big blue bay. The glacier is melting: meltwater pours off it, there are pools on the sea ice, and a sheet of sea ice has already cracked off and floats in the water. While the chicks' parents tell you about it, the sheet drifts away: an icequake. Everyone jumps back as the shaking breaks a giant icicle off the glacier; it drops, hits the ice tip first and topples across it like a wall, cutting the chicks off behind it, with a strip of open water in front. Two seconds later the parents turn to you for help. Grab the ice axes, jump the water and climb the wall. Lumps of ice break off the top of the icicle and slide down at you (the last one falls while you're still about 5 blocks from the top): time slows down and a round button pops up for about ten seconds on the side you should dodge to. Hold Q to dodge left or E to dodge right (on a tablet, hold the button). Rest on top, climb down the far side, tie the chicks with rope and haul them up, then loosen the rope: they slide into the water and swim to their parents. Then watch what happens by the junk from the shipwreck, outside the ice arch, where something with red eyes has company.

The valley also has a cave inside a rocky, snow-capped mountain (on the map). Three treasure chests in its chamber hold pebbles, rope, planks, squid and a TEF pin; walk up to one and press **Open**. The path where you chase the chicks runs through a canyon of icicles.

At the west end of the valley, past the small igloo, a road climbs through the hills to a closed gate. It leads to the next lands, which are coming soon.

The colony is busy, but nobody walks through anybody: penguins step round each other, the stalls, houses and the ice pillar in the market, and you can't walk through them either. South of Fin's fishing grounds, the bay's long arm runs past the glacier and out to the open sea between gentle snowy slopes. The hill from the ice arch down into the valley has swells, gullies and boulders now, the hills beside the top of the slide come down to it instead of standing over it as sheer walls, and the old shipwrecks are full size: one is jammed against the icicle canyon by the arch, one lies on the open ice near the dock, and one ran aground by the crèche.

## The TEF Station and its quests

The TEF Station is the orange hut on stilts with the green flag, at the foot of the hill on the north side of the colony. Go up the stairs and inside: the old computer on the desk gives out the quests, with the TEF globe flickering on its screen and a friendly voice. A gold **!** floats over the station when it has a new quest, and a **?** when you can hand one in. Walk up to it and press **Use**. Quests show up in Tasks, at the top of the screen and on the map, and you can have more than one going at once.

The camera tells the story of every quest: it pulls back and shows you where to go, leans in at your side while you work, swings round when you find something, and each part ends with its own little scene. Any of them can be skipped.

| Quest | Kind | What you do |
|---|---|---|
| A feast for the colony | Main | Catch silverfish, squid and krill at the bubbling fishing spots by Fin's fishing grounds, on a shelf under the hills on the far west shore of the bay (take the path marked FISHING GROUNDS off the road out of the valley), then lay them out on the long table by the market and ring the bell. The whole colony comes running, and so does somebody who never leaves his igloo |
| The penguins' problems | Side | Pump up the buoy at the end of the chicks' slide, press snow blocks into the holes of three igloos, feed two hungry fishers, and find five lost chicks. Walk up to a chick and it follows you: lead them home to the crèche in a line |
| Fix the station radio | Main | Find an antenna at the old wreck, a battery in the ice cave and wire by the builders' ice pile, fit them to the radio inside the station, then turn the dial on the TEF computer until the two waves match. You may hear a few others on the way to TEF Headquarters |

More quests are on the way. Each one is written into `QUESTS` in `game.js` (search for `QUESTS.push`): a title, what the station says, the steps and what it says when you come back. The step types are listed in a comment above `const QUESTS`.

## Run it yourself

The game loads its 3D models with web requests, so opening `index.html` straight from your files won't work. It has to come from a web server:

- **GitHub Pages:** in the repository go to Settings › Pages, choose "Deploy from a branch", pick `main` and `/ (root)`, and save. The game appears at `https://<your-username>.github.io/<repository-name>/` a minute later.
- **On a computer:** run `python3 -m http.server` in this folder and open `http://localhost:8000`.

If the game is slow or shows a graphics error, add `?gfx=low` to the end of the address, or choose Options › Graphics › Low on the main menu.

## Add your own captain art

Put a square picture named `captain.png` next to `index.html` (on GitHub: Add file › Upload files). It shows in the captain's pop-up dialogue and as the 3D captain's face. Without it, a pixel-art captain is shown.

## Voice acting

The dialogue can be voiced, including the player's own answers when they play as the girl voyager. Put recordings in the `voice` folder, named after each line, and the game plays them when that line shows. `voice/README.md` lists every line, who says it and the file name to use. Add the voice cast's names to `credits.json` and they appear in Credits.

## Files

| File | What it is |
|---|---|
| `index.html` | The page, menus, dialogue boxes and the pixel font |
| `game.js` | The whole game: world, characters, penguin town, story, tasks |
| `lib/` | three.js r128 and its glTF loader, kept here so the game works offline |
| `models/` | Snow and gravel blocks, wreck props and the old sailing ship, as glTF |
| `credits.json` | The names (and logos) shown in Credits on the main menu |
| `img/` | The Earth Foundation logos and the TEF globe (`globe-*.png`, in turquoise, cream, white and dark) used on the cape, chest prints, station, menus and screens |
| `voice/` | Voice recordings for the dialogue (see `voice/README.md`). The TEF computer's lines are already in there |
| `audio/` | Music, such as the song for the secret party (see `audio/README.md`) |

## Credits

- 3D engine: [three.js](https://threejs.org) r128, MIT licence (see `lib/LICENSE-three.js.txt`)
- Block and prop models: [KayKit](https://kaylousberg.com) by Kay Lousberg and [Quaternius](https://quaternius.com), CC0
- The TEF computer's and TEF Headquarters' voices: made with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M), an open text-to-speech model, Apache 2.0 licence
- Font: [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans), SIL Open Font Licence
- Story, characters, penguin town and code: MocaCad, built with Claude
