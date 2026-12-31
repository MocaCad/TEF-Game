# The multiplayer server

This folder is the server for playing together. The game works without it: everything else is a website, but a website cannot keep players in step with each other. That needs a program that is always listening, and this is it.

For small groups of friends there is an easier way that needs no server at all: [supabase/README.md](../supabase/README.md). This one is for bigger worlds with many players.

Players cannot reach it yet. The gate to the new valley is still closed, and only the creator can open the test ground.

## Put it online (from a phone or tablet)

You do this once. It uses [Render](https://render.com), which can run a small server for free. If you are not old enough for your own account, ask an adult to make it.

1. Sign in at [dashboard.render.com](https://dashboard.render.com) with GitHub, and give it access to the TEF-Game repository.
2. Press **New**, then **Blueprint**, and pick TEF-Game. Render reads `render.yaml` and fills everything in.
3. Press **Apply** and wait until it says **Live**.
4. Open the server and copy its address. It looks like `https://earth-voyagers-server-abcd.onrender.com`. Opening it in the browser should show `"ok":true`.
5. In the game's repository, open `online.json`, press the pencil, and put the address in with `wss` instead of `https`: `{"server": "wss://earth-voyagers-server-abcd.onrender.com"}`. Save it.
6. Open the test ground and press **Quick match**.

On the free plan the server goes to sleep after 15 minutes without players, and takes about a minute to wake up. The game waits for it and says so.

If the game moves to another address, add that address to `ORIGINS` in `render.yaml`. Only the websites in that list can connect.

## How it works

| Part | What it does | Where |
|---|---|---|
| WebSocket | One open line between each player and the server, for both directions | `server.js` |
| Authoritative server | Players send which way they push the stick, never where they are. The server moves everybody, 30 times a second, so nobody can fly, run faster or walk through walls | `Room` in `shared.js` |
| Client-side prediction | Your own step is shown at once, with the same rules as the server. If the server disagrees, the game goes back to the server's answer and repeats the steps since then | `Client.step`, `Client.snap` |
| Interpolation | Everybody else is drawn a moment in the past (120 to 280 ms), between two places the server really sent, so they move smoothly | `Client.see` |
| Clock synchronisation | The game asks for the server's time and takes half of the round trip off. Only the quickest answers count | `Client.ping`, `Client.pong` |
| Lag compensation | The server remembers the last second. A snowball is flown against where everybody was at the moment the thrower saw, up to 300 ms back | `Room.throwBall`, `Room.moveBall` |
| Matchmaking | Quick match picks the fullest open room with a free place, or opens a new one. Private rooms have a 6-letter code. A lost player has 20 seconds to come back to the same place | `Lobby` in `shared.js` |
| Chat | 20 quick phrases, or up to 12 words and 80 letters | `cleanChat`, `Room.say` |

`shared.js` is made from the same file as the game, so both always follow the same rules. Don't change it here.

## Keeping it friendly

Names are picked from two lists, so nobody types a real name. The server blocks bad words (English, Spanish, Arabic, and Hindi or Urdu in English letters), phone numbers, addresses, links and the names of other chat apps, and it stops people who send too much. Anybody can mute or report a player. After three reports from different players, that player can only use quick phrases for ten minutes, and the report is written in the server's log. A filter never catches everything, so look at the log now and then, and tell players to use Report.

## Try it on a computer

`npm install`, then `npm start`, then open the game from the same computer with `?net=ws://localhost:8787` at the end of its address. `npm test` runs all the checks, with a pretend 200 ms connection.

## Adding the new valley

A map is a list of numbers: `NETS.addMap('valley', {half, box, cyl, ice, spawn, max, need})`. `need` is how many players must be there before it starts; the countdown then ends at the same moment for everybody. Set `ONLINE.map` to the new name.

The word list comes from [naughty-words](https://github.com/LDNOOBW/naughty-words-js), CC BY 4.0, changed and stored as numbers. WebSockets: [ws](https://github.com/websockets/ws), MIT licence.
