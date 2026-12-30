# Cutscene pack for Earth Voyagers: Antarctica

Game, story and characters by MocaCad, made for The Earth Foundation (TEF) community. Use the name MocaCad in credits.

Made from version 46 of the game (the original cutscenes: clear daylight, no title cards, one tune per scene). Clips made from an older copy of this pack do not fit the game any more.

## The job
Turn the 55 rough game clips in `guide-videos/` into finished animated clips with whatever video tool is connected. Save each one as `finished/clip_XX.mp4`.

## What is here
- `prompts.json`: for every clip its length, its files in the right order, the full prompt, and a short prompt for each single shot. `boy` and `girl` are the two voyagers: ask MocaCad which one, then use the same one everywhere.
- `guide-videos/clip_XX.mp4`: clean film from the game (720p, 24 pictures a second, no text). It sets the camera, the movement, the timing and the cuts. It does not set the look.
- `characters/`: one picture per view of every character
- `single-shots/`: a start and an end picture of every shot (1080p), for tools that work with first and last frames
- `LOOK start.jpg`: the picture to make the look from
- `models/`: the characters as .glb and things as .gltf, for Blender or three.js
- `storyboard/`: storyboard PDF, shot list and narration. `sound/`: music and voices for a rough cut
- `node make-prompts.js puppet` (or `painted`, `blocky`) writes `prompts.json` again in another look

## How to work
1. Look at which tools are connected and what one clip costs. Tell MocaCad the price and wait for a yes before anything that costs credits.
2. Make the look picture: `LOOK start.jpg` with `lookPrompt` from `prompts.json`. When MocaCad likes it, save it as `LOOK.jpg`. Every prompt uses it.
3. Make clip 13 first, as cheaply as the tool allows. Show it before making more.
4. Then the clips with `bigMoment: true`, then the rest.

Tool takes a reference video: use the full prompt, with the files in the order given. The tags @Video 1 and @Image 1 count in that order; write them the way the tool expects.
Tool takes only pictures: redraw the start and end pictures in the look first, then go shot by shot with the short prompts.
Tool builds film from code or 3D (Remotion, Blender, three.js): use the .glb models and take the timing from the guide video.

## Rules
- 16:9, 1080p for the finished clip, MP4 (H.264), the length from `prompts.json`
- No words or letters in the picture, no music, no voices. The game adds those.
- Everything is original. Do not add characters, music or designs from other games or films.
- The computer screen with Teffy's words and the moments when the player presses something stay in the game
- This branch holds only the cutscene pack. Never merge it into the game.
