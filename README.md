# Earth Voyagers: Antarctica

Earth Voyagers is a blocky 3D story game about Antarctica, made for The Earth Prize (TEF) community by Syed Ibraheem. This first chapter is set in Antarctica.

You make your own voyager, sail south on the cruise ship *Earth Voyager*, and get stranded on the ice when a blizzard hits the dock. Scared penguin chicks lead you through shipwreck debris and an ice arch into a hidden valley, where a whole penguin town lives. You belly-slide down an ice path into the valley with the chicks, meet the Great Emperor and his adviser the Elder, then fish plastic out of the pond and the bay with a fishing rod and run errands for the townsfolk. Every task ends with a real fact about Antarctica.

The game runs in any modern browser (tested on a Huawei MatePad in Edge). Nothing has to be installed.

## How to play

| | Keyboard | Touch |
|---|---|---|
| Move | W A S D or arrow keys | Joystick, bottom left (only shows on touch screens) |
| Talk | E or Enter | Talk button |
| Pet a penguin | Space | Pet button |
| Swim | Walk into the water (get out before the Warmth bar runs out!) | Same, with the joystick |
| Fish (reel in trash) | E or F near trash in the water, then tap Space or E fast | Fish button, then tap REEL fast |
| Map (after the igloo) | M | Map button |
| Pin a place on the map | Click it on the big map | Tap it on the big map |
| Inventory | I or Tab | Bag button |
| Task list | J | Tasks button |
| Pick hotbar slot | 1 to 9 | Tap the slot |
| Skip a cutscene | Esc | Skip button |

In the captain's cabin, tap the captain to make him laugh.

## Run it yourself

The game loads its 3D models with web requests, so opening `index.html` straight from your files won't work. It has to come from a web server:

- **GitHub Pages:** in the repository go to Settings › Pages, choose "Deploy from a branch", pick `main` and `/ (root)`, and save. The game appears at `https://<your-username>.github.io/<repository-name>/` a minute later.
- **On a computer:** run `python3 -m http.server` in this folder and open `http://localhost:8000`.

If the game is slow or shows a graphics error, add `?gfx=low` to the end of the address, or use the "Graphics" button in the character creator.

## Add your own captain art

Put a square picture named `captain.png` next to `index.html` (on GitHub: Add file › Upload files). It shows in the captain's pop-up dialogue and as the 3D captain's face. Without it, a pixel-art captain is shown.

## Files

| File | What it is |
|---|---|
| `index.html` | The page, menus, dialogue boxes and the pixel font |
| `game.js` | The whole game: world, characters, penguin town, story, tasks |
| `lib/` | three.js r128 and its glTF loader, kept here so the game works offline |
| `models/` | Snow and gravel blocks, wreck props and the old sailing ship, as glTF |

## Credits

- 3D engine: [three.js](https://threejs.org) r128, MIT licence (see `lib/LICENSE-three.js.txt`)
- Block and prop models: [KayKit](https://kaylousberg.com) by Kay Lousberg and [Quaternius](https://quaternius.com), CC0
- Font: [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans), SIL Open Font Licence
- Story, characters, penguin town and code: Syed Ibraheem, built with Claude
