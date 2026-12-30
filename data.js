const WHO={
 "voyager": {
  "name": "the voyager",
  "desc": "one small kid with a big cube head",
  "file": "VOYAGER",
  "views": [
   "front",
   "side",
   "back"
  ]
 },
 "captain": {
  "name": "the captain",
  "desc": "a jolly man with a moustache, a white cap and a dark blue uniform with gold",
  "file": "Captain",
  "views": [
   "front",
   "three_quarter"
  ]
 },
 "friends": {
  "name": "the four friends",
  "desc": "four voyagers with a yellow, orange, blue and dark hat and coats in teal, purple, yellow and orange",
  "file": "Friends",
  "views": [
   "all"
  ]
 },
 "ship": {
  "name": "the ship",
  "desc": "a white cruise ship with a dark blue hull and red funnels",
  "file": "Ship",
  "views": [
   "three_quarter"
  ]
 },
 "chick": {
  "name": "the two chicks",
  "desc": "two identical small grey baby penguins, each with a red step-shaped hat that is too big",
  "file": "Chick",
  "views": [
   "front",
   "three_quarter"
  ]
 },
 "grey": {
  "name": "the grey chicks",
  "desc": "small identical grey baby penguins with dark heads, no hats",
  "file": "Grey chick",
  "views": [
   "front",
   "three_quarter"
  ]
 },
 "penguin": {
  "name": "the penguins",
  "desc": "dark blue blocky emperor penguins with white bellies and yellow cheeks",
  "file": "Penguin",
  "views": [
   "front",
   "three_quarter"
  ]
 },
 "mother": {
  "name": "the two penguin parents",
  "desc": "two grown-up dark blue emperor penguins that look the same",
  "file": "Penguin",
  "views": [
   "front",
   "three_quarter"
  ]
 },
 "elder": {
  "name": "the Elder",
  "desc": "an old penguin with a blue pointed hat with ice dots, white eyebrows and an orange scarf",
  "file": "Elder",
  "views": [
   "front",
   "three_quarter"
  ]
 },
 "emperor": {
  "name": "the giant penguin king",
  "desc": "a penguin as big as a house, almost black",
  "file": "Great Emperor",
  "views": [
   "three_quarter"
  ]
 },
 "bird": {
  "name": "the dark bird",
  "desc": "a dark brown bird with glowing yellow eyes",
  "file": "Bird",
  "views": [
   "front",
   "side"
  ]
 },
 "bear": {
  "name": "the dark bear",
  "desc": "a huge black bear with glowing red eyes",
  "file": "Bear",
  "views": [
   "front",
   "side"
  ]
 },
 "generator": {
  "name": "the generator",
  "desc": "an old yellow machine with an orange top",
  "file": "Generator",
  "views": [
   "three_quarter"
  ]
 }
};
const CLIPS=[
 {
  "id": "01",
  "title": "The ship at sunset",
  "scene": "Prologue: aboard the Earth Voyager",
  "num": "1",
  "dur": 7,
  "who": [
   "ship"
  ],
  "talk": "",
  "place": "The Southern Ocean at sunset: orange sky, dark calm water, white icebergs.",
  "beats": [
   {
    "a": 0.0,
    "z": 7.42,
    "text": "The white cruise ship glides past icebergs while the camera slowly rises along its side.",
    "n": 1
   }
  ],
  "sounds": "wind, water along the hull, one distant ship horn",
  "best": true,
  "screen": false
 },
 {
  "id": "02",
  "title": "Ahoy, voyagers!",
  "scene": "Prologue: aboard the Earth Voyager",
  "num": "1",
  "dur": 9,
  "who": [
   "captain",
   "voyager",
   "friends"
  ],
  "talk": "captain",
  "place": "A warm wooden captain's cabin at sunset: a ship's wheel, a globe, a swinging lamp, sea outside the windows.",
  "beats": [
   {
    "a": 0.0,
    "z": 9.29,
    "text": "Seen over the voyagers' shoulders. The captain tips his cap, then waves and talks cheerfully. The room rolls gently with the waves.",
    "n": 2
   }
  ],
  "sounds": "creaking wood, soft waves",
  "best": false,
  "screen": false
 },
 {
  "id": "03",
  "title": "The Earth Foundation",
  "scene": "Prologue: aboard the Earth Voyager",
  "num": "1",
  "dur": 14,
  "who": [
   "captain",
   "voyager",
   "friends"
  ],
  "talk": "captain",
  "place": "A warm wooden captain's cabin at sunset: a ship's wheel, a globe, a swinging lamp, sea outside the windows.",
  "beats": [
   {
    "a": 0.0,
    "z": 14.46,
    "text": "The captain waves everybody closer and talks proudly. The voyagers cheer and hop.",
    "n": 3
   }
  ],
  "sounds": "creaking wood, soft waves, small cheers",
  "best": false,
  "screen": false
 },
 {
  "id": "04",
  "title": "The coldest place on Earth",
  "scene": "Prologue: aboard the Earth Voyager",
  "num": "1",
  "dur": 9,
  "who": [
   "captain",
   "voyager"
  ],
  "talk": "captain",
  "place": "A warm wooden captain's cabin at sunset: a ship's wheel, a globe, a swinging lamp, sea outside the windows. The globe stands in front on the right.",
  "beats": [
   {
    "a": 0.0,
    "z": 8.67,
    "text": "The captain points at the globe and talks dramatically, with wide eyes.",
    "n": 4
   }
  ],
  "sounds": "creaking wood, soft waves",
  "best": false,
  "screen": false
 },
 {
  "id": "05",
  "title": "Tough little birds",
  "scene": "Prologue: aboard the Earth Voyager",
  "num": "1",
  "dur": 9,
  "who": [
   "voyager",
   "captain",
   "friends"
  ],
  "talk": "captain",
  "place": "A warm wooden captain's cabin at sunset: a ship's wheel, a globe, a swinging lamp, sea outside the windows.",
  "beats": [
   {
    "a": 0.0,
    "z": 8.54,
    "text": "Seen past the captain's white cap: the voyager listens with big amazed eyes.",
    "n": 5
   }
  ],
  "sounds": "creaking wood, soft waves",
  "best": false,
  "screen": false
 },
 {
  "id": "06",
  "title": "The dock is here",
  "scene": "Prologue: aboard the Earth Voyager",
  "num": "1",
  "dur": 11,
  "who": [
   "captain",
   "voyager",
   "friends"
  ],
  "talk": "captain",
  "place": "A warm wooden captain's cabin: a ship's wheel, a globe, a swinging lamp. Outside the windows a snowy coast slides by.",
  "beats": [
   {
    "a": 0.0,
    "z": 5.29,
    "text": "Side view. The captain waves the voyagers over; they look and point at the windows.",
    "n": 6
   },
   {
    "a": 5.29,
    "z": 11.38,
    "text": "Over the voyagers' shoulders. The captain tips his cap and waves goodbye; everybody cheers. Then the ship bumps the dock and the whole room shakes.",
    "n": 7
   }
  ],
  "sounds": "creaking wood, a dull bump, a low rumble",
  "best": false,
  "screen": false
 },
 {
  "id": "07",
  "title": "Goodbye",
  "scene": "The dock: left behind",
  "num": "2",
  "dur": 5,
  "who": [
   "captain",
   "ship"
  ],
  "talk": "captain",
  "place": "Bright cold daylight at a wooden pier. The white cruise ship towers above.",
  "beats": [
   {
    "a": 0.0,
    "z": 5.42,
    "text": "Seen through the voyager's own eyes, looking up: the captain stands at the rail, tips his cap, waves and winks. The ship slowly pulls away.",
    "n": 1
   }
  ],
  "sounds": "water, wind, ship engine",
  "best": false,
  "screen": false
 },
 {
  "id": "08",
  "title": "The white wall",
  "scene": "The dock: left behind",
  "num": "2",
  "dur": 8,
  "who": [
   "voyager",
   "friends"
  ],
  "talk": "",
  "place": "A wooden pier on a snowy coast with old wrecked sailing ships. The light turns grey.",
  "beats": [
   {
    "a": 0.0,
    "z": 3.17,
    "text": "Very close on the voyager's face: annoyed, not amused at all. Sudden fast zoom in, then the camera whips to the side.",
    "n": 2
   },
   {
    "a": 3.17,
    "z": 7.79,
    "text": "A huge blizzard, a white wall of snow as high as the hills, rolls over the ice ridge toward the pier. The four friends point at it and panic. The horizon tilts.",
    "n": 3
   }
  ],
  "sounds": "a whoosh, growing storm wind, a low rumble",
  "best": true,
  "screen": false
 },
 {
  "id": "09",
  "title": "Wait for me",
  "scene": "The dock: left behind",
  "num": "2",
  "dur": 6,
  "who": [
   "voyager",
   "friends"
  ],
  "talk": "",
  "place": "A wooden pier on a snowy coast with old wrecked sailing ships, in the first gusts of a grey storm. A tiny red hut far away in the snow.",
  "beats": [
   {
    "a": 0.0,
    "z": 3.62,
    "text": "The four friends run away over the snow toward the far red hut. The voyager stays behind.",
    "n": 4
   },
   {
    "a": 3.62,
    "z": 5.62,
    "text": "Close on the voyager's face, frightened and sad. He reaches out one hand after them.",
    "n": 5
   }
  ],
  "sounds": "running feet on snow, strong wind",
  "best": false,
  "screen": false
 },
 {
  "id": "10",
  "title": "Swallowed by the storm",
  "scene": "The dock: left behind",
  "num": "2",
  "dur": 9,
  "who": [
   "voyager",
   "friends"
  ],
  "talk": "",
  "place": "A wooden pier on a snowy coast with old wrecked sailing ships. A storm turns everything white.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.83,
    "text": "From low behind the voyager: far away the white wall swallows the friends one by one, then the hut.",
    "n": 6
   },
   {
    "a": 2.83,
    "z": 4.33,
    "text": "Fast pull back from his shocked face until he stands alone on the empty pier. The ground shakes.",
    "n": 7
   },
   {
    "a": 4.33,
    "z": 5.96,
    "text": "Low side view. He trips and falls flat on his face. The camera tips over with him.",
    "n": 8
   },
   {
    "a": 5.96,
    "z": 8.62,
    "text": "The whole picture rolls over sideways and disappears in white snow.",
    "n": 9
   }
  ],
  "sounds": "roaring storm, a deep rumble, a thump, then silence",
  "best": true,
  "screen": false
 },
 {
  "id": "11",
  "title": "Two small faces",
  "scene": "Waking up",
  "num": "3",
  "dur": 8,
  "who": [
   "chick",
   "voyager"
  ],
  "talk": "",
  "place": "Grey daylight and light snow between old shipwrecks.",
  "beats": [
   {
    "a": 0.0,
    "z": 5.21,
    "text": "Seen through the voyager's own eyes, lying on his back, blurry at first: two baby penguins with red hats lean over him, very close. They tilt their heads left and right.",
    "n": 1
   },
   {
    "a": 5.21,
    "z": 8.17,
    "text": "From behind the voyager, who is dizzy and gets up from the snow: the two chicks jump back in fright and run away.",
    "n": 1
   }
  ],
  "sounds": "soft wind, curious little chirps, quick small feet",
  "best": false,
  "screen": false
 },
 {
  "id": "12",
  "title": "Out of the tunnel",
  "scene": "Into the light",
  "num": "4",
  "dur": 10,
  "who": [
   "voyager"
  ],
  "talk": "",
  "place": "A dark ice tunnel with long icicles. Golden morning light burns at the far end.",
  "beats": [
   {
    "a": 0.0,
    "z": 6.04,
    "text": "The camera sits low in the dark tunnel. The voyager walks toward us as a small dark shape with the bright light behind him.",
    "n": 1
   },
   {
    "a": 6.04,
    "z": 9.75,
    "text": "Close on his face: white light floods the picture. He squeezes his eyes shut, opens them slowly, and his mouth falls open in wonder.",
    "n": 2
   }
  ],
  "sounds": "echoing steps, dripping water, a rising warm wind",
  "best": true,
  "screen": false
 },
 {
  "id": "13",
  "title": "The Valley of Emperors",
  "scene": "Into the light",
  "num": "4",
  "dur": 5,
  "who": [
   "voyager",
   "penguin"
  ],
  "talk": "",
  "place": "Golden early morning. A vast snowy valley between blue glaciers, with igloos, small wooden houses, lanterns and thousands of penguins.",
  "beats": [
   {
    "a": 0.0,
    "z": 5.0,
    "text": "Over the voyager's shoulder. The camera rises and pulls back, and the whole valley opens up below him, huge and beautiful.",
    "n": 3
   }
  ],
  "sounds": "wide mountain wind, thousands of penguins far away",
  "best": true,
  "screen": false
 },
 {
  "id": "14",
  "title": "Fathers and mothers",
  "scene": "Into the light",
  "num": "4",
  "dur": 11,
  "who": [
   "penguin"
  ],
  "talk": "",
  "place": "A vast snowy valley between blue glaciers in soft golden morning light, with igloos, small wooden houses, lanterns and thousands of penguins.",
  "beats": [
   {
    "a": 0.0,
    "z": 5.58,
    "text": "Slow flight to the right over a huge tight huddle of dark blue penguins, shoulder to shoulder.",
    "n": 5
   },
   {
    "a": 5.58,
    "z": 11.0,
    "text": "Slow flight along the edge of the ice. One penguin after the other dives into the dark blue water.",
    "n": 6
   }
  ],
  "sounds": "murmuring penguins, wind, splashes",
  "best": false,
  "screen": false
 },
 {
  "id": "15",
  "title": "Chicks and town",
  "scene": "Into the light",
  "num": "4",
  "dur": 11,
  "who": [
   "grey",
   "penguin"
  ],
  "talk": "",
  "place": "A vast snowy valley between blue glaciers in soft golden morning light, with igloos, small wooden houses, lanterns and thousands of penguins.",
  "beats": [
   {
    "a": 0.0,
    "z": 5.42,
    "text": "Half a circle round a group of small grey chicks, coming closer. A few grown-up penguins keep watch.",
    "n": 7
   },
   {
    "a": 5.42,
    "z": 11.21,
    "text": "High slow flight over the penguin town: igloos, market stalls with striped roofs, paths and lanterns.",
    "n": 8
   }
  ],
  "sounds": "chirping chicks, a busy small market, wind",
  "best": false,
  "screen": false
 },
 {
  "id": "16",
  "title": "The flight",
  "scene": "Into the light",
  "num": "4",
  "dur": 8,
  "who": [
   "penguin"
  ],
  "talk": "",
  "place": "A vast snowy valley between blue glaciers in soft golden morning light, with igloos, small wooden houses, lanterns and thousands of penguins.",
  "beats": [
   {
    "a": 0.0,
    "z": 8.0,
    "text": "One long fast flight without a cut, like a racing drone: down an icy path between ice walls, low through the market street, over the huddle of penguins, who look up. Then up toward the glacier.",
    "n": 9
   }
  ],
  "sounds": "rushing wind, chirps flying past",
  "best": true,
  "screen": false
 },
 {
  "id": "17",
  "title": "Here goes!",
  "scene": "The big slide",
  "num": "5",
  "dur": 5,
  "who": [
   "chick",
   "voyager"
  ],
  "talk": "",
  "place": "Bright day at the top of a long icy path that leads down into the valley.",
  "beats": [
   {
    "a": 0.0,
    "z": 3.04,
    "text": "From behind the voyager: the two chicks flop onto their bellies and shoot off down the path, one after the other.",
    "n": 1
   },
   {
    "a": 3.04,
    "z": 5.08,
    "text": "Close on the voyager's face. He takes a deep breath and jumps forward onto his belly.",
    "n": 2
   }
  ],
  "sounds": "two soft flops, a whoosh, a gulp",
  "best": false,
  "screen": false
 },
 {
  "id": "18",
  "title": "The ride",
  "scene": "The big slide",
  "num": "5",
  "dur": 8,
  "who": [
   "voyager"
  ],
  "talk": "",
  "place": "Bright day. A long icy slide between high blue ice walls.",
  "beats": [
   {
    "a": 0.0,
    "z": 8.21,
    "text": "Fast chase behind the voyager as he slides down on his belly. The camera leans into every curve. Snow sprays up behind him. For a moment we fly along right beside him, close, then behind him again.",
    "n": 3
   }
  ],
  "sounds": "ice rushing by, wind, happy laughter",
  "best": true,
  "screen": false
 },
 {
  "id": "19",
  "title": "Into the valley",
  "scene": "The big slide",
  "num": "5",
  "dur": 10,
  "who": [
   "voyager",
   "chick"
  ],
  "talk": "",
  "place": "Bright day. The icy slide ends on the flat snow of the valley, with the penguin town ahead.",
  "beats": [
   {
    "a": 0.0,
    "z": 8.17,
    "text": "Fast chase down the last part. The two chicks slide along beside him. For a moment we see through his own eyes at full speed: the whole town lies below. Then behind him again.",
    "n": 3
   },
   {
    "a": 8.17,
    "z": 10.38,
    "text": "He slides out over the flat snow and slows down. The two chicks hop happily round him, very close to the camera.",
    "n": 4
   }
  ],
  "sounds": "ice rushing by, wind, a soft puff of snow, chirps",
  "best": false,
  "screen": false
 },
 {
  "id": "20",
  "title": "The giant",
  "scene": "The Great Emperor",
  "num": "6",
  "dur": 6,
  "who": [
   "emperor",
   "chick",
   "voyager"
  ],
  "talk": "",
  "place": "Morning at the biggest igloo of the town, then in front of a giant.",
  "beats": [
   {
    "a": 0.0,
    "z": 3.75,
    "text": "From behind the voyager, slowly toward the entrance of a huge igloo. The two chicks hop in, he follows.",
    "n": 1
   },
   {
    "a": 3.75,
    "z": 6.38,
    "text": "Very low camera, turning round the feet of a penguin as big as a house, almost black. The two chicks stop at his feet. He slowly looks down.",
    "n": 2
   }
  ],
  "sounds": "small steps, a very deep breath, a low rumble",
  "best": false,
  "screen": false
 },
 {
  "id": "21",
  "title": "Who are you?",
  "scene": "The Great Emperor",
  "num": "6",
  "dur": 7,
  "who": [
   "emperor",
   "voyager",
   "chick"
  ],
  "talk": "great emperor",
  "place": "Morning, in front of the giant penguin king.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.96,
    "text": "Close on the voyager's face. He freezes. He keeps the same size while the room behind him stretches away.",
    "n": 3
   },
   {
    "a": 2.96,
    "z": 6.58,
    "text": "Side view: the giant's huge dark face on the left leans in until it almost touches the tiny voyager on the right.",
    "n": 4
   }
  ],
  "sounds": "a heartbeat, a very deep breath",
  "best": false,
  "screen": false
 },
 {
  "id": "22",
  "title": "The Elder",
  "scene": "The Great Emperor",
  "num": "6",
  "dur": 6,
  "who": [
   "elder",
   "voyager",
   "chick"
  ],
  "talk": "Elder",
  "place": "Morning outside, between the igloos.",
  "beats": [
   {
    "a": 0.0,
    "z": 3.12,
    "text": "From behind the voyager: an old penguin with a blue pointed hat and an orange scarf waddles round the corner. The voyager turns to him.",
    "n": 5
   },
   {
    "a": 3.12,
    "z": 6.33,
    "text": "Side view of both. The Elder talks kindly and slowly.",
    "n": 6
   }
  ],
  "sounds": "waddling steps on snow, a soft wind",
  "best": false,
  "screen": false
 },
 {
  "id": "23",
  "title": "Someone is watching",
  "scene": "Someone is watching",
  "num": "7",
  "dur": 7,
  "who": [
   "voyager",
   "bird"
  ],
  "talk": "",
  "place": "Night. A small wooden cabin with a warm lamp inside, deep blue snow outside.",
  "beats": [
   {
    "a": 0.0,
    "z": 3.96,
    "text": "Inside the cabin: the voyager sleeps in bed under a blue quilt. The camera moves slowly closer.",
    "n": 1
   },
   {
    "a": 3.96,
    "z": 6.79,
    "text": "Outside, from behind a dark bird on a wooden pole. First the small lit cabin far away is sharp, then the bird in front.",
    "n": 2
   }
  ],
  "sounds": "quiet breathing, night wind, an old wooden creak",
  "best": false,
  "screen": false
 },
 {
  "id": "24",
  "title": "The strange bird",
  "scene": "Someone is watching",
  "num": "7",
  "dur": 7,
  "who": [
   "bird"
  ],
  "talk": "",
  "place": "Night. Deep blue moonlight, a cliff of ice behind.",
  "beats": [
   {
    "a": 0.0,
    "z": 3.42,
    "text": "Close on the dark bird's face with glowing yellow eyes. The head snaps to one side, then to the other, like an owl.",
    "n": 3
   },
   {
    "a": 3.42,
    "z": 4.33,
    "text": "Side view: with two small hops it turns round on the pole.",
    "n": 4
   },
   {
    "a": 4.33,
    "z": 6.96,
    "text": "It crouches, opens its wings and flies off, head first, into the dark. The camera follows it up.",
    "n": 5
   }
  ],
  "sounds": "night wind, two small taps, heavy wings",
  "best": true,
  "screen": false
 },
 {
  "id": "25",
  "title": "Next morning",
  "scene": "Someone is watching",
  "num": "7",
  "dur": 11,
  "who": [
   "voyager"
  ],
  "talk": "",
  "place": "A small wooden cabin with a bed: first at night with one warm lamp, then in warm morning sun through the window.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.33,
    "text": "He still sleeps and has not noticed anything. The room goes dark.",
    "n": 6
   },
   {
    "a": 2.33,
    "z": 6.33,
    "text": "Morning. The camera starts at his pillow and pulls back. He opens his eyes.",
    "n": 7
   },
   {
    "a": 6.33,
    "z": 10.79,
    "text": "He stands next to the bed, looks at us and smiles.",
    "n": 8
   }
  ],
  "sounds": "quiet breathing, then morning birds and penguins far away",
  "best": false,
  "screen": false
 },
 {
  "id": "26",
  "title": "The Elder waves",
  "scene": "The Elder waves",
  "num": "8",
  "dur": 12,
  "who": [
   "elder",
   "voyager"
  ],
  "talk": "",
  "place": "A bright clear morning outside the cabin. White snow, blue ice cliffs.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.62,
    "text": "Wide side view: the voyager on the left waves. The Elder on the right notices him and turns round.",
    "n": 1
   },
   {
    "a": 2.62,
    "z": 5.25,
    "text": "Over the voyager's shoulder: the Elder hops and waves back with one flipper.",
    "n": 2
   },
   {
    "a": 5.25,
    "z": 11.54,
    "text": "Close on the voyager's face. He nods to himself and gets a brave little smile. He talks to himself.",
    "n": 3
   }
  ],
  "sounds": "soft wind, one happy penguin call",
  "best": false,
  "screen": false
 },
 {
  "id": "27",
  "title": "By the big blue bay",
  "scene": "The icequake",
  "num": "9",
  "dur": 9,
  "who": [
   "voyager",
   "mother",
   "chick"
  ],
  "talk": "penguin mother",
  "place": "A wide icy bay in evening light: pink and purple sky with soft green southern lights, a huge blue glacier, snowy shore.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.96,
    "text": "Over the voyager's shoulder: he waves to two penguin parents, they turn and wave back. Far behind them the two chicks play on the ice.",
    "n": 1
   },
   {
    "a": 2.96,
    "z": 9.0,
    "text": "Side view, sliding slowly: the penguin mother on the left talks to the voyager on the right.",
    "n": 2
   }
  ],
  "sounds": "dripping and running water, small waves, happy chirps far away",
  "best": false,
  "screen": false
 },
 {
  "id": "28",
  "title": "The father worries",
  "scene": "The icequake",
  "num": "9",
  "dur": 4,
  "who": [
   "mother"
  ],
  "talk": "penguin father",
  "place": "A wide icy bay in evening light: pink and purple sky with soft green southern lights, a huge blue glacier, snowy shore.",
  "beats": [
   {
    "a": 0.0,
    "z": 4.33,
    "text": "Close on the two penguin parents. The father looks down at the ice under his feet and talks quietly.",
    "n": 3
   }
  ],
  "sounds": "dripping water, small waves",
  "best": false,
  "screen": false
 },
 {
  "id": "29",
  "title": "The glacier melts",
  "scene": "The icequake",
  "num": "9",
  "dur": 9,
  "who": [],
  "talk": "",
  "place": "A giant blue glacier wall at the end of a wide icy bay. Evening light: pink and purple sky.",
  "beats": [
   {
    "a": 0.0,
    "z": 8.54,
    "text": "The camera rises slowly from the water up the glacier wall. Waterfalls of meltwater pour off the ice.",
    "n": 4
   }
  ],
  "sounds": "running water, dripping, far cracking ice",
  "best": false,
  "screen": false
 },
 {
  "id": "30",
  "title": "The cracked ice",
  "scene": "The icequake",
  "num": "9",
  "dur": 9,
  "who": [],
  "talk": "",
  "place": "Seen from above: a dark icy bay in evening light with a big white sheet of sea ice, blue puddles and a dark crack.",
  "beats": [
   {
    "a": 0.0,
    "z": 8.79,
    "text": "The camera drifts slowly over the cracked ice sheet. Water glitters in the crack.",
    "n": 5
   }
  ],
  "sounds": "small waves, soft creaking ice",
  "best": false,
  "screen": false
 },
 {
  "id": "31",
  "title": "The icequake",
  "scene": "The icequake",
  "num": "9",
  "dur": 13,
  "who": [
   "voyager",
   "mother",
   "chick"
  ],
  "talk": "",
  "place": "A wide icy bay in evening light: pink and purple sky with soft green southern lights, a huge blue glacier, snowy shore.",
  "beats": [
   {
    "a": 0.0,
    "z": 7.29,
    "text": "Side view of the voyager and the penguin parents. The ground trembles a little; they stop talking, look round and listen.",
    "n": 6
   },
   {
    "a": 7.29,
    "z": 12.71,
    "text": "High and wide, tilting and shaking hard: the big sheet of ice breaks off with a crack and drifts away. The two chicks stand on the ice near the glacier.",
    "n": 7
   }
  ],
  "sounds": "a low rumble that grows, a loud crack, breaking ice",
  "best": false,
  "screen": false
 },
 {
  "id": "32",
  "title": "They look up",
  "scene": "The icequake",
  "num": "9",
  "dur": 7,
  "who": [
   "voyager",
   "mother"
  ],
  "talk": "",
  "place": "A wide icy bay in evening light: pink and purple sky with soft green southern lights, a huge blue glacier, snowy shore.",
  "beats": [
   {
    "a": 0.0,
    "z": 4.96,
    "text": "Close, shaky, on the voyager's frightened face staring at the water.",
    "n": 8
   },
   {
    "a": 4.96,
    "z": 6.92,
    "text": "The two penguin parents and the voyager look up past us, jump back, arms and flippers up. The background stretches. Then the camera whips up.",
    "n": 9
   }
  ],
  "sounds": "rumble, a loud crack from above, frightened chirps",
  "best": false,
  "screen": false
 },
 {
  "id": "33",
  "title": "The giant icicle falls",
  "scene": "The icequake",
  "num": "9",
  "dur": 6,
  "who": [],
  "talk": "",
  "place": "A wide icy bay under a huge blue glacier. Evening light: pink and purple sky. An icicle as tall as a tower hangs from the glacier.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.62,
    "text": "Cracks race down the giant icicle. Chips and snow rain down. It jolts: it is loose.",
    "n": 10
   },
   {
    "a": 2.62,
    "z": 5.67,
    "text": "Wide from high up: it drops, its tip bursts on the ice, and it tips over, faster and faster, and crashes across the bay like a wall.",
    "n": 11
   }
  ],
  "sounds": "snapping ice, a falling whistle, one huge crash, sliding rubble",
  "best": true,
  "screen": false
 },
 {
  "id": "34",
  "title": "The chicks are cut off",
  "scene": "The icequake",
  "num": "9",
  "dur": 4,
  "who": [
   "chick",
   "mother"
  ],
  "talk": "",
  "place": "A wide icy bay in evening light: pink and purple sky. A huge fallen wall of bright blue ice lies across it. Ice dust hangs in the air.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.21,
    "text": "The camera rises over the fallen wall of ice: on the far side two tiny chicks with red hats huddle together.",
    "n": 12
   },
   {
    "a": 2.21,
    "z": 4.21,
    "text": "Very close and shaky at the water: the two penguin parents run up and down, flapping, calling for their chicks.",
    "n": 13
   }
  ],
  "sounds": "settling ice, desperate penguin calls, small scared chirps",
  "best": false,
  "screen": false
 },
 {
  "id": "35",
  "title": "Please save our chicks",
  "scene": "The icequake",
  "num": "9",
  "dur": 5,
  "who": [
   "mother",
   "voyager"
  ],
  "talk": "penguin mother",
  "place": "The shore of an icy bay in evening light: pink and purple sky. A huge fallen wall of bright blue ice behind.",
  "beats": [
   {
    "a": 0.0,
    "z": 4.54,
    "text": "Over the voyager's shoulder: the two parents turn to him. Then closer and closer on the parents, who look straight at us and beg him for help.",
    "n": 14
   }
  ],
  "sounds": "small waves, soft creaking ice",
  "best": false,
  "screen": false
 },
 {
  "id": "36",
  "title": "The jump",
  "scene": "The icequake",
  "num": "9",
  "dur": 10,
  "who": [
   "voyager",
   "penguin"
  ],
  "talk": "",
  "place": "The shore of an icy bay in evening light: pink and purple sky. Black water between the shore and a high wall of bright blue ice.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.83,
    "text": "Low, from behind a wooden crate with two ice axes on it: the voyager runs up and grabs both axes.",
    "n": 15
   },
   {
    "a": 2.83,
    "z": 9.58,
    "text": "Side view: he runs, raises both axes over his head and jumps over the black water. In the middle of the jump time almost stops and the camera swings half round him. Then he drives both axes into the ice wall. Close on his brave face.",
    "n": 16
   }
  ],
  "sounds": "running feet, a whoosh when time slows, two axes biting into ice",
  "best": true,
  "screen": false
 },
 {
  "id": "37",
  "title": "Finally at the top",
  "scene": "On top of the ice",
  "num": "10",
  "dur": 5,
  "who": [
   "voyager"
  ],
  "talk": "",
  "place": "On a high fallen wall of bright blue ice across an icy bay. Evening light: pink and purple sky with soft green southern lights.",
  "beats": [
   {
    "a": 0.0,
    "z": 1.0,
    "text": "Wide side view: the voyager pulls himself over the edge.",
    "n": 1
   },
   {
    "a": 1.0,
    "z": 4.88,
    "text": "Straight down from above, rising and slowly turning: he lies flat on his back on the ice, arms wide, out of breath.",
    "n": 2
   }
  ],
  "sounds": "ice axes, heavy breathing, wind",
  "best": false,
  "screen": false
 },
 {
  "id": "38",
  "title": "Down to the chicks",
  "scene": "On top of the ice",
  "num": "10",
  "dur": 7,
  "who": [
   "chick",
   "voyager"
  ],
  "talk": "",
  "place": "White sea ice behind a high wall of bright blue ice, at the foot of a glacier. Evening light: pink and purple sky.",
  "beats": [
   {
    "a": 0.0,
    "z": 3.79,
    "text": "Sudden fast zoom onto the two chicks huddled together, looking up and squeaking.",
    "n": 3
   },
   {
    "a": 3.79,
    "z": 7.25,
    "text": "Wide side view: the voyager climbs down the ice wall with his two axes and jumps the last bit.",
    "n": 4
   }
  ],
  "sounds": "a whoosh, small chirps, axes in ice",
  "best": false,
  "screen": false
 },
 {
  "id": "39",
  "title": "The rope",
  "scene": "On top of the ice",
  "num": "10",
  "dur": 6,
  "who": [
   "chick",
   "voyager"
  ],
  "talk": "",
  "place": "White sea ice behind a high wall of bright blue ice, at the foot of a glacier. Evening light: pink and purple sky.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.29,
    "text": "The voyager ties a rope round the two chicks. They look up at him.",
    "n": 5
   },
   {
    "a": 2.29,
    "z": 6.5,
    "text": "Wide side view, rising with him: he climbs back up the ice wall with the two chicks hanging on the rope behind him.",
    "n": 6
   }
  ],
  "sounds": "rope pulled tight, axes in ice, small chirps",
  "best": false,
  "screen": false
 },
 {
  "id": "40",
  "title": "Splash!",
  "scene": "On top of the ice",
  "num": "10",
  "dur": 7,
  "who": [
   "chick",
   "mother",
   "voyager"
  ],
  "talk": "",
  "place": "The shore of an icy bay in evening light: pink and purple sky. A high wall of bright blue ice stands in dark water.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.0,
    "text": "The two chicks slide down the wall of ice on their bellies and dive into the water.",
    "n": 7
   },
   {
    "a": 2.0,
    "z": 4.21,
    "text": "Low by the water: they paddle across and hop out to their parents.",
    "n": 8
   },
   {
    "a": 4.21,
    "z": 6.62,
    "text": "Wide: the voyager slides down the wall after them and jumps over the crack.",
    "n": 9
   }
  ],
  "sounds": "sliding on ice, two splashes, paddling, happy chirps",
  "best": false,
  "screen": false
 },
 {
  "id": "41",
  "title": "Together again",
  "scene": "On top of the ice",
  "num": "10",
  "dur": 10,
  "who": [
   "chick",
   "mother",
   "voyager",
   "penguin"
  ],
  "talk": "",
  "place": "The snowy shore of an icy bay in evening light: pink and purple sky with soft green southern lights. A high wall of bright blue ice behind.",
  "beats": [
   {
    "a": 0.0,
    "z": 4.21,
    "text": "One slow circle round the family: the two parents fold their flippers round the two chicks.",
    "n": 10
   },
   {
    "a": 4.21,
    "z": 6.88,
    "text": "Over the voyager's shoulder: the whole family looks at him, thankful.",
    "n": 11
   },
   {
    "a": 6.88,
    "z": 10.08,
    "text": "The camera pulls out and up. Penguins from all over have come and clap their flippers.",
    "n": 12
   }
  ],
  "sounds": "soft happy chirps, then many flippers clapping",
  "best": true,
  "screen": false
 },
 {
  "id": "42",
  "title": "The shadow",
  "scene": "The shadow",
  "num": "11",
  "dur": 9,
  "who": [
   "bear"
  ],
  "talk": "",
  "place": "Night at old shipwrecks: dark blue snow, broken planks, red barrels, torn ship sails.",
  "beats": [
   {
    "a": 0.0,
    "z": 6.0,
    "text": "Low between barrels and planks: a huge dark bear with glowing red eyes walks past us, slow and heavy, one paw after the other. More bears with red eyes wait behind him.",
    "n": 1
   },
   {
    "a": 6.0,
    "z": 9.12,
    "text": "From the ground up at his face, closer and closer. His jaw opens: he speaks in a deep growl.",
    "n": 2
   }
  ],
  "sounds": "heavy slow steps in snow, deep breathing, wind",
  "best": true,
  "screen": false
 },
 {
  "id": "43",
  "title": "Master, wait",
  "scene": "The shadow",
  "num": "11",
  "dur": 5,
  "who": [
   "bear",
   "bird"
  ],
  "talk": "",
  "place": "Night at old shipwrecks: dark blue snow, broken planks, red barrels, torn ship sails.",
  "beats": [
   {
    "a": 0.0,
    "z": 1.92,
    "text": "In front of the bear: the dark bird with yellow eyes glides in, flares its wings and lands on his shoulder.",
    "n": 3
   },
   {
    "a": 1.92,
    "z": 5.42,
    "text": "Closer on both: the bird leans to the bear's ear and whispers.",
    "n": 4
   }
  ],
  "sounds": "heavy wings, a small rasping whisper without words",
  "best": false,
  "screen": false
 },
 {
  "id": "44",
  "title": "Into the dark",
  "scene": "The shadow",
  "num": "11",
  "dur": 10,
  "who": [
   "bear"
  ],
  "talk": "",
  "place": "Night at old shipwrecks: dark blue snow, broken planks, red barrels, torn ship sails.",
  "beats": [
   {
    "a": 0.0,
    "z": 5.83,
    "text": "Wide: the bear turns his back and walks to his soldiers, who turn their heads as he passes.",
    "n": 5
   },
   {
    "a": 5.83,
    "z": 10.17,
    "text": "The camera rises slowly. The dark bears walk away in a line and disappear in the night.",
    "n": 6
   }
  ],
  "sounds": "heavy steps going away, wind",
  "best": false,
  "screen": false
 },
 {
  "id": "45",
  "title": "Nothing happens",
  "scene": "The Sleeping Computer",
  "num": "12b",
  "dur": 6,
  "who": [
   "voyager"
  ],
  "talk": "",
  "place": "Inside an old cold hut: dark blue light, a dusty computer desk, bunk beds.",
  "beats": [
   {
    "a": 0.0,
    "z": 0.92,
    "text": "From beside the monitor, looking up at the voyager: he presses a button twice. Nothing happens.",
    "n": 1
   },
   {
    "a": 0.92,
    "z": 5.71,
    "text": "Slowly closer: he thinks, looks at the door and gets an idea.",
    "n": 2
   }
  ],
  "sounds": "two dry clicks, wind outside",
  "best": false,
  "screen": false
 },
 {
  "id": "46",
  "title": "The generator runs",
  "scene": "The Sleeping Computer",
  "num": "12c",
  "dur": 5,
  "who": [
   "generator",
   "voyager"
  ],
  "talk": "",
  "place": "Bright day in the snow beside an orange hut on stilts.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.0,
    "text": "The old yellow generator shakes and rattles. Snow slides off its roof, a green light goes on. The voyager steps back, happy.",
    "n": 2
   },
   {
    "a": 2.0,
    "z": 4.92,
    "text": "The camera moves round to the front of the orange hut: the lamp over the door flickers, goes out, flickers, and stays on.",
    "n": 3
   }
  ],
  "sounds": "an old engine starting, snow falling, a buzzing lamp",
  "best": false,
  "screen": false
 },
 {
  "id": "47",
  "title": "Teffy opens her eyes",
  "scene": "The Sleeping Computer",
  "num": "12d",
  "dur": 8,
  "who": [
   "penguin"
  ],
  "talk": "",
  "place": "Bright day. A big dark screen on the roof of an orange hut, high over the snow.",
  "beats": [
   {
    "a": 0.0,
    "z": 3.42,
    "text": "The dark screen flickers with static. Then two big friendly eyes made of teal light blocks open on it, and a small smile. It looks round.",
    "n": 11
   },
   {
    "a": 3.42,
    "z": 8.12,
    "text": "From behind a group of penguins, then out and up over the town: the penguins turn round to the screen, jump and wave.",
    "n": 12
   }
  ],
  "sounds": "an old screen crackling, happy surprised penguins",
  "best": true,
  "screen": true
 },
 {
  "id": "48",
  "title": "Setting the table",
  "scene": "A feast for the colony",
  "num": "13",
  "dur": 5,
  "who": [
   "voyager"
  ],
  "talk": "",
  "place": "Bright day in the penguin town by the market. A long wooden table in the snow.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.92,
    "text": "The camera slides along the long table. Fish after fish lands on it. The voyager stands behind it, proud.",
    "n": 1
   },
   {
    "a": 2.92,
    "z": 5.12,
    "text": "Close on the voyager as he rings a golden bell three times.",
    "n": 2
   }
  ],
  "sounds": "small pops, three clear bell rings",
  "best": false,
  "screen": false
 },
 {
  "id": "49",
  "title": "Everybody comes",
  "scene": "A feast for the colony",
  "num": "13",
  "dur": 7,
  "who": [
   "penguin",
   "emperor"
  ],
  "talk": "",
  "place": "Bright day turning to a clear dark blue evening in the penguin town.",
  "beats": [
   {
    "a": 0.0,
    "z": 3.62,
    "text": "Straight down from above, slowly turning: penguins run in from every side and make a circle round the table.",
    "n": 3
   },
   {
    "a": 3.62,
    "z": 7.04,
    "text": "From the ground looking up: the giant dark penguin king walks into the picture. The ground shakes with every step.",
    "n": 4
   }
  ],
  "sounds": "many small feet, chirps, heavy booming steps",
  "best": false,
  "screen": false
 },
 {
  "id": "50",
  "title": "The feast",
  "scene": "A feast for the colony",
  "num": "13",
  "dur": 8,
  "who": [
   "penguin",
   "emperor",
   "voyager"
  ],
  "talk": "",
  "place": "The penguin town round the long table.",
  "beats": [
   {
    "a": 0.0,
    "z": 5.0,
    "text": "Once round the table: everybody eats, hops and claps. The fish disappear one by one.",
    "n": 5
   },
   {
    "a": 5.0,
    "z": 8.42,
    "text": "The camera pulls out over the whole town.",
    "n": 6
   }
  ],
  "sounds": "happy chirps, munching, clapping",
  "best": false,
  "screen": false
 },
 {
  "id": "51",
  "title": "Boing!",
  "scene": "Boing!",
  "num": "14a",
  "dur": 8,
  "who": [
   "grey",
   "penguin",
   "voyager"
  ],
  "talk": "",
  "place": "Bright day at a colourful slide for chicks in the snow.",
  "beats": [
   {
    "a": 0.0,
    "z": 1.33,
    "text": "Close on a small chick at the top of the slide, hopping and flapping.",
    "n": 1
   },
   {
    "a": 1.33,
    "z": 3.25,
    "text": "The camera runs along beside it as it slides down on its belly.",
    "n": 2
   },
   {
    "a": 3.25,
    "z": 6.17,
    "text": "It hits a big red round buoy, flies up and turns a somersault. In the air time almost stops.",
    "n": 3
   },
   {
    "a": 6.17,
    "z": 8.29,
    "text": "It lands in the snow and dances. Everybody is happy.",
    "n": 4
   }
  ],
  "sounds": "chirps, sliding, one big boing, cheering chirps",
  "best": false,
  "screen": false
 },
 {
  "id": "52",
  "title": "Warm again",
  "scene": "Warm again",
  "num": "14b",
  "dur": 4,
  "who": [
   "penguin",
   "grey"
  ],
  "talk": "",
  "place": "Bright day in front of an igloo in the penguin town.",
  "beats": [
   {
    "a": 0.0,
    "z": 3.83,
    "text": "A penguin family comes out of their igloo, jumps and waves. The camera moves back and up.",
    "n": 1
   }
  ],
  "sounds": "happy chirps",
  "best": false,
  "screen": false
 },
 {
  "id": "53",
  "title": "Catch!",
  "scene": "Dinner for two",
  "num": "14c",
  "dur": 4,
  "who": [
   "voyager",
   "penguin"
  ],
  "talk": "",
  "place": "Bright day at the ice edge.",
  "beats": [
   {
    "a": 0.0,
    "z": 3.62,
    "text": "The voyager throws two fish in a high arc. Two penguins each catch one, jump and clap.",
    "n": 1
   }
  ],
  "sounds": "two soft pops, happy chirps",
  "best": false,
  "screen": false
 },
 {
  "id": "54",
  "title": "All home",
  "scene": "All five are home",
  "num": "14d",
  "dur": 5,
  "who": [
   "grey",
   "voyager",
   "penguin"
  ],
  "talk": "",
  "place": "Bright day in the middle of a group of small grey chicks.",
  "beats": [
   {
    "a": 0.0,
    "z": 5.04,
    "text": "Five happy chicks hop and flap between their friends while the voyager watches. The camera turns slowly round them, out and up.",
    "n": 1
   }
  ],
  "sounds": "many happy chirps",
  "best": false,
  "screen": false
 },
 {
  "id": "55",
  "title": "On the air",
  "scene": "On the air",
  "num": "15a",
  "dur": 6,
  "who": [],
  "talk": "",
  "place": "Bright day at the roof of an orange hut on stilts.",
  "beats": [
   {
    "a": 0.0,
    "z": 2.21,
    "text": "From the side, looking up: a metal antenna slides out of the roof behind a big screen and locks.",
    "n": 1
   },
   {
    "a": 2.21,
    "z": 6.21,
    "text": "Soft green rings of light spread out from the antenna while the camera rises and swings to the front of the hut.",
    "n": 2
   }
  ],
  "sounds": "a small motor, a clunk, a soft radio hum",
  "best": false,
  "screen": true
 }
];
if(typeof module!=="undefined"){global.WHO=WHO;module.exports={WHO,CLIPS};}
