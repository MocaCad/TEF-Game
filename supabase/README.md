# Playing with friends: Supabase and Vercel

The game has a job called **The heavy sledge** (main menu, **Team up**). Four friends open a gate, build a bridge and push a sledge to the TEF flag, and nobody can do it alone. With helpers it works right away, without the internet. The **Valley of the Beginning** can be visited together too, on a public server or in a party. This folder is what both need to work **with friends**.

## Switch it on (once, about five minutes)

If you are not old enough for your own account, ask an adult to help.

**Supabase**

1. Open the project **earth-voyagers** at [supabase.com/dashboard](https://supabase.com/dashboard).
2. The tables: open **SQL Editor**, paste everything from `migrations/20261231120000_foundations.sql`, and press **Run**. Then do the same with `migrations/20270102020000_valley.sql`. Skip this if **Table Editor** already shows `rooms`.
3. Guests: open **Authentication**, then **Sign In / Providers**, and switch on **Allow anonymous sign-ins**. Players then get a random number instead of an e-mail and a password.
4. Private rooms only: open **Realtime**, then **Settings**, and switch off **Allow public access**.
5. Try it: open the game with `?friends=1` at the end of the address, press **Team up**, then **Make a room**. On a second device, type in the code. For the valley: walk through the gate, press **Party**, then **Make a party**.
6. Works? Then open it for everybody: in `online.json`, change `"on": false` to `"on": true`.

**Vercel** (a second home for the game, next to GitHub Pages)

1. Open [vercel.com/new](https://vercel.com/new), press **Install** beside GitHub and allow the repository TEF-Game.
2. Pick **TEF-Game** and press **Deploy**. There is nothing to fill in: `vercel.json` has the settings.
3. From now on Vercel updates itself after every merge, and every pull request gets its own test address.

GitHub Pages keeps working exactly as before.

## How it works

| Part | What it does | Where |
|---|---|---|
| Supabase Auth | Gives every player a random number, without an e-mail or a name | the game, `supaGuest` |
| Supabase database | Keeps the rooms and their codes, and checks who may do what | `migrations/` |
| Supabase Realtime | Carries the messages between the devices, in private channels | the game, `supaLink` |
| The host's device | The player who makes the room runs the rules for everybody. The others send what they press, not where they are | `Room` in `server/shared.js` |
| Vercel or GitHub Pages | Hands out the website | `vercel.json` |

**When the host leaves.** In the valley the database keeps the order in which everybody came in. When the host goes, or has not been heard of for a few seconds, the next one in line asks the database for the room, and the database gives it to one device only. That device carries on, and the others follow it. A party closes when the last one leaves.

There are two kinds of channel. In `room:<id>` the host speaks and everybody listens. In `up:<id>:<player>` one player speaks and only the host listens. The database refuses everybody else.

## What is saved

| Table | What is in it | Who can read it |
|---|---|---|
| `profiles` | Two words from a list ("Brave Penguin") and the look of the voyager | Only that player |
| `saves` | A saved game, for later: to go on playing on another device | Only that player |
| `rooms`, `room_members` | The open rooms and who is in them | Only the players in the room |
| `team_results` | How fast teams were, without names | Every player |
| `private.reports` | Reports about unkind messages | Only you, in the dashboard |

No real names, no e-mail addresses, no ages. The chat goes through the same word filter as before, and every device checks it again.

`profiles` and `saves` are ready but the game does not use them yet.

## How big can it get for free?

| Free plan | What it means here |
|---|---|
| 200 players connected at once | Plenty |
| 100 messages a second | One full room at a time, or two or three small ones |
| 2 million messages a month | About nine hours of play in full rooms, more in small ones. Nothing is sent while everybody stands still |
| A project without visitors for a week goes to sleep | Open the dashboard and press **Restore** |

For bigger worlds with many players there is the server in `server/`, which does not count messages.

## Safety

- `online.json` holds the address and the **publishable** key. That key is made to be public; the database rules protect the data.
- Never put a **secret** or **service_role** key into this repository.
- The rules are tested in `tests/` (`npm test`). `npm run valley` plays the valley with several devices at once and lets hosts leave in every way: by the door, by closing the page and by losing the connection.
