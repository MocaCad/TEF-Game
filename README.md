# Earth Voyagers: Antarctica

Earth Voyagers is a blocky 3D story game about Antarctica, made for The Earth Foundation (TEF) community by Syed Ibraheem. This first chapter is set in Antarctica.

You make your own voyager, sail south on the cruise ship *Earth Voyager*, and get stranded on the ice when a blizzard hits the dock. Scared penguin chicks lead you through shipwreck debris and an ice arch into a hidden valley, where a whole penguin town lives. You belly-slide down an ice path into the valley with the chicks, meet the Great Emperor and his adviser the Elder, then fish plastic out of the pond and the bay with a fishing rod and run errands for the townsfolk. Every task ends with a real fact about Antarctica.

Every house in the town can be visited: walk in through the door to find beds, stoves, furnaces and more, and the Great Emperor's igloo is open too. Homes show as little igloo and house icons on the map and the minimap. In the wardrobe you can dress your voyager up with sunglasses, a gold chain, a dog tag, a scarf, a backpack and more.

The game runs in any modern browser (tested on a Huawei MatePad in Edge). Nothing has to be installed.

## The main menu

The game opens on a little blocky Earth turning in space.

- **Start** begins a new game on the region screen: one card per region (The Snow Areas, The Forest Areas, The Tropical Areas, The Desert Areas), with the next region peeking in from the side. Swipe, tap the arrows or use the arrow keys to look around, and press **Play** to set sail (the first time, you make your voyager first). Only The Snow Areas (Antarctica) is playable so far. Once you have played, **Continue** carries straight on from your save, and **Start again** opens the region screen for a brand-new voyage (it asks before wiping your save). While you play, the **Menu** button pauses the game.

  To add a region, add an entry to `REGIONS` at the top of the regions code in `game.js` (title, place, blurb, theme) and set `ready: true` with a `play` function once it can be played.

Your progress is saved on your device. The story saves at checkpoints (the start, waking up in the snow, the ice slide and the Great Emperor's igloo). In the valley, your tasks, bag, map pins and where you are standing are saved every few seconds. If the page reloads, you carry on straight away.
- **Wardrobe** changes your voyager's look, including accessories. Your look is remembered on that device. To change clothes mid-game, press Menu, then Wardrobe.
- **Options** has graphics, sound effects, music, voices and the film look (grain and vignette).
- **Credits** lists everyone who made the game, including the voice cast.

## How to play

| | Keyboard | Touch |
|---|---|---|
| Move | W A S D or arrow keys | Joystick, bottom left (only shows on touch screens) |
| Talk | E or Enter | Talk button |
| Pet a penguin | Space | Pet button |
| Swim | Walk into the water (get out before the Warmth bar runs out!) | Same, with the joystick |
| Fish (reel in trash) | E or F near trash in the water, then tap Space or E fast | Fish button, then tap REEL fast |
| Map (after the igloo) | M | Tap the minimap |
| Pin a place on the map | Click it on the big map | Tap it on the big map |
| Inventory | I or Tab | ≡ button, then Bag |
| Task list | J | ≡ button, then Tasks |
| Pick hotbar slot | 1 to 9 | Tap the slot |
| Go into a house | Walk through its door | Same, with the joystick |
| Pause / main menu | Menu button, top right | Menu button, top right |
| Skip a cutscene | Esc | Skip button |

In the captain's cabin, tap the captain to make him laugh.

## The TEF Station and its quests

The TEF Station is the orange hut up the slope with the green flag. At the foot of its stairs stands the quest terminal. Once you have helped the penguins and the Elder's story is done, a **!** floats over the terminal whenever it has a quest for you; walk up and press **Quests**. Quests show up in Tasks, at the top of the screen and on the map.

The quests themselves are still being written. Each one goes into `QUESTS` in the quest code in `game.js` (search for `const QUESTS`): a title, what the station says, the steps (walk somewhere, collect items, or talk to a penguin) and what it says when you come back. There is a copy-and-fill-in example right above it.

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
| `voice/` | Voice recordings for the dialogue (see `voice/README.md`) |
| `audio/` | Music, such as the song for the secret party (see `audio/README.md`) |

## Credits

- 3D engine: [three.js](https://threejs.org) r128, MIT licence (see `lib/LICENSE-three.js.txt`)
- Block and prop models: [KayKit](https://kaylousberg.com) by Kay Lousberg and [Quaternius](https://quaternius.com), CC0
- Font: [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans), SIL Open Font Licence
- Story, characters, penguin town and code: Syed Ibraheem, built with Claude
