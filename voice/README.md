# Voice lines

Put your friends' recordings in this folder. When a line of dialogue shows in the game, the game looks in here for a file with the matching name and plays it. If there is no file, the line just shows as text like before, so you can add the voices a few at a time.

## How to record

1. Record one file per line. Phone voice-memo apps are fine.
2. Name the file exactly as in the table below, for example `captain_intro_1.mp3`. Lower-case letters, no spaces.
3. Use `.mp3` if you can. `.m4a` (iPhone and most Android voice memos) and `.wav` work too.
4. Upload the file into this `voice` folder on GitHub (Add file > Upload files), then commit.
5. Keep each recording close to the written line and trim the silence at the start, so it lines up with the text box.

Players can turn voices down or off in Options > Voices.

## Who reads what

| Character | Lines |
|---|---|
| The Captain | 8 |
| The Great Emperor | 2 |
| The Elder | 7 |
| Fin | 5 |
| Bram | 5 |
| Nora | 4 |
| Logbook narrator (optional) | 3 |

## Every line

| File name | Character | Line |
|---|---|---|
| `captain_intro_1.mp3` | The Captain | Ahoy, voyagers! Welcome aboard the Earth Voyager. I'm your captain: best sailor on the seven seas, and the only one who remembered snacks. |
| `captain_intro_2.mp3` | The Captain | This voyage is backed by The Earth Prize: people who help young voyagers like you bring good change to the world. And Antarctica is only our first stop. We're sailing all around the globe, helping wherever we're needed! |
| `captain_intro_3.mp3` | The Captain | First stop: Antarctica, the coldest place on Earth. A research station there once measured -89.2 °C. Bring a jacket. Actually, bring three. |
| `captain_intro_4.mp3` | The Captain | And yet it's packed with life! Emperor penguins raise their chicks right through the dark winter, out on the sea ice. Tough little birds. |
| `captain_intro_5.mp3` | The Captain | Aaand here's the dock! Everybody off. I'll swing back to pick you up later... probably. |
| `captain_intro_6.mp3` | The Captain | Off you hop! I'll toot the horn when I'm back. Probably. Don't pet anything with teeth! |
| `captain_goodbye.mp3` | The Captain | Have fun out there! I'll toot the horn when I'm back. Probably! |
| `captain_radio.mp3` | The Captain | (over the radio) Captain here, on the radio! Word travels fast: the whole ship heard what you did for the penguins. Rest up, voyager. When I'm back, we sail on. The world is big, and plenty of places need a hand! |
| `giant1.mp3` | The Great Emperor | Who are you? And why are you here? |
| `giant2.mp3` | The Great Emperor | Hmph. The storm threw your ship's junk all over my valley. If you want to stay, you will help clean it. |
| `elder1.mp3` | The Elder | Easy, Your Majesty, easy! Hm? A two-legged visitor on our ice... and the little ones brought you straight to us. Curious. Very curious. |
| `elder_who.mp3` | The Elder | Forgive the welcome. That is the Great Emperor, head of every penguin in this valley. And I am the Elder, his adviser. |
| `elder2.mp3` | The Elder | Good. Take my old fishing rod: most of the junk is floating in the pond and the bay, so reel it out. Then see if Fin, Bram or Nora need a hand. Press M for the map. |
| `after.mp3` | The Elder | Keep at it, young voyager. The Great Emperor is watching. Bag: I. Tasks: J. Map: M. |
| `final.mp3` | The Elder | The whole colony is talking about you. The pond is clean, the shore is clear, Pip is fed, and Bram is actually smiling. Even the Great Emperor smiled. You have earned your place among the emperors. |
| `end.mp3` | The Elder | Rest now, young voyager. You can stay with us as long as you like. Hm? Listen... is that a ship? |
| `rest.mp3` | The Elder | The Earth Voyager will come for you soon. Until then, the valley is yours: swim, slide, fish... and mind the little ones. |
| `fin_intro.mp3` | Fin | Oh! A two-legs. You're not here to scare my fish, are you? A ghost net is caught at the edge right next to me. If I dive in, I'll get tangled. |
| `fin_what.mp3` | Fin | Fishing nets that got lost at sea. They drift for years and keep catching things. Fish. Seals. Penguins. |
| `fin_wait.mp3` | Fin | It's still floating right at the edge, just next to me. Hook it with your rod and reel it in from the ice! |
| `fin_give.mp3` | Fin | You got it out! Now I can fish again. Here, take some of my catch... and my lucky shell. |
| `fin_done.mp3` | Fin | The fish are biting again! Come back anytime, two-legs. |
| `bram_intro.mp3` | Bram | Hmph. The wind howls through here and the fathers take the worst of it. I'm building them a windbreak, but I'm short on wood. That old wreck by the bay has planks. Bring me three. |
| `bram_why.mp3` | Bram | They stand out here for about two months keeping the eggs warm, and they don't eat a thing the whole time. Least I can do. |
| `bram_wait.mp3` | Bram | Three planks. The wreck is south-west, near the water. Don't dawdle. |
| `bram_give.mp3` | Bram | Now that's good wood. Hmph. Thank you. Here, you've earned this badge. |
| `bram_done.mp3` | Bram | The windbreak's holding. The fathers say thanks... in their own quiet way. |
| `nora_intro.mp3` | Nora | Shh, the little ones are napping. Well, most of them. Pip here is too hungry to sleep, and the mothers are still out fishing. Could you find a fish for Pip? |
| `nora_wait.mp3` | Nora | Fin at the ice edge might share one. Or try the fish store by the water. |
| `nora_give.mp3` | Nora | A fish! Pip, look! ... Oh, Pip wants you to have this. That's chick for thank you. |
| `nora_done.mp3` | Nora | Pip has been following your footprints around all day. |
| `tef1.mp3` | Logbook narrator (optional) | A logbook hangs on the board. 'Earth Voyager crew, Antarctic stop. The Earth Prize backs young people who want to fix things, so here we are: counting penguins and cleaning the shore.' |
| `tef2.mp3` | Logbook narrator (optional) | 'Next stops: the Arctic, coral reefs, rainforests, rivers, big cities... anywhere people and animals need a hand. Whoever reads this: welcome to the crew!' |
| `tef_who.mp3` | Logbook narrator (optional) | A scribbled note: 'Did you know? Scientists find emperor colonies from space, by spotting the brown penguin droppings on the white snow in satellite photos!' |

## Credits for the voice cast

Open `credits.json` (in the main folder of the game) and replace `coming soon` with your friend's name next to their character. Save and commit, and the names show up in Credits on the main menu.
