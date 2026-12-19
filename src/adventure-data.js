// Bird Fight 3 desktop chapters, dialogue and resolved rosters. Arena positions use desktop coordinates.
export const routes={
 "main": {
  "label": "Main Adventure",
  "title": "Pigeon's Beacon War",
  "hero": "pigeon",
  "mode": "adventure",
  "chapters": [
   {
    "title": "Chapter 1: The Silent Beacon",
    "summary": "The Beacon goes dark, and Pigeon starts pulling the skyline back together before the Carrion Court turns fear into control.",
    "intro": [
     {"left":"pigeon","right":"titmouse","side":"left","title":"Pigeon","text":"The Beacon went out, and the whole city feels wrong."},
     {"left":"pigeon","right":"titmouse","side":"right","title":"Old Sparrow","text":"That kind of silence makes people easy to scare. The Carrion Court will move fast."},
     {"left":"pigeon","right":"titmouse","side":"left","title":"Pigeon","text":"Then we move faster. Who can still be trusted?"},
     {"left":"pigeon","right":"titmouse","side":"right","title":"Old Sparrow","text":"Start with the courier. If Hummingbird believes you, others will listen."}
    ],
    "battles": [
     {
      "title": "Battle 1: Rooftop Sprint",
      "briefing": "A neon courier refuses to help until you prove you can keep up and keep your word.",
      "stage": "main-city",
      "timerFrames": 9000,
      "recruit": "hummingbird",
      "pre": [
       {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"You want my help? Fine. Show me you can keep pace when it matters."},
       {"left":"pigeon","right":"hummingbird","side":"left","title":"Pigeon","text":"If a race is what it takes, let's race."}
      ],
      "win": [
       {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"Okay. You kept up, and you didn't make excuses."},
       {"left":"pigeon","right":"hummingbird","side":"left","title":"Pigeon","text":"Good. Then come with me. We need every fast wing we've got."},
       {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"I'm in. Eagle's holding the cliffs, and he'll want proof too."}
      ],
      "lose": [
       {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"You're not ready to lead anyone yet."},
       {"left":"pigeon","right":"hummingbird","side":"left","title":"Pigeon","text":"Then I'll come back ready."}
      ],
      "enemies": [
       {"type":"hummingbird","title":"Rival: Neon Hummingbird","health":110,"powerMult":1,"speedMult":1.18,"skinKey":"CLASSIC_SKIN_HUMMINGBIRD"}
      ],
      "items": [
       [1200,1640,"neon"],
       [3200,1580,"speed"]
      ]
     },
     {
      "title": "Battle 2: Old Friend Run",
      "briefing": "Eagle will join only if Pigeon proves this is about protecting the flock, not chasing glory.",
      "stage": "main-skycliffs",
      "timerFrames": 9000,
      "required": "pigeon",
      "recruit": "eagle",
      "pre": [
       {"left":"pigeon","right":"eagle","side":"left","title":"Pigeon","text":"Eagle, the Beacon is out. I need you with me."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Need is cheap. Show me you're fighting for the flock, not for yourself."}
      ],
      "win": [
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"That's what I needed to see. You're carrying the city, not your ego."},
       {"left":"pigeon","right":"eagle","side":"left","title":"Pigeon","text":"Then help me keep it standing."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"I will. But this gets worse before it gets better."}
      ],
      "lose": [
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"You're carrying too much doubt. Fix that first."},
       {"left":"pigeon","right":"eagle","side":"left","title":"Pigeon","text":"I will."}
      ],
      "enemies": [
       {"type":"eagle","title":"Rival: Sky King Eagle","health":140,"powerMult":1.18,"speedMult":1.05,"skinKey":"SKY_KING_EAGLE"}
      ],
      "vents": [
       [900,2060,500],
       [2800,2040,520]
      ],
      "items": [
       [2600,1420,"thermal"]
      ]
     },
     {
      "title": "Battle 3: Carrion Scout",
      "briefing": "A Carrion scout tries to scare your new allies back into hiding. Shut that down now.",
      "stage": "main-vibrant-jungle",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","hummingbird"],
      "pre": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Vulture Scout","text":"So this is the rescue mission. I expected something louder."},
       {"left":"pigeon","right":"vulture","side":"left","title":"Pigeon","text":"Good. Then you can be the one who tells the Court we're done hiding."}
      ],
      "win": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Vulture Scout","text":"You think one win changes anything?"},
       {"left":"hummingbird","right":"pigeon","side":"left","title":"Neon Hummingbird","text":"No. But it proves you can bleed."},
       {"left":"pigeon","right":"eagle","side":"left","title":"Pigeon","text":"And we're just getting started."}
      ],
      "lose": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Vulture Scout","text":"See? The Court doesn't even need to try."},
       {"left":"pigeon","right":"vulture","side":"left","title":"Pigeon","text":"We'll be back."}
      ],
      "enemies": [
       {"type":"vulture","title":"Enemy: Carrion Scout","health":160,"powerMult":1.15,"speedMult":0.95}
      ],
      "items": [
       [3000,1500,"rage"],
       [3600,1640,"health"]
      ],
      "crows": 4,
      "alliedCrows": true
     }
    ],
    "outro": [
     {"left":"pigeon","right":"eagle","side":"left","title":"Pigeon","text":"We have a team and a direction. That's enough for now."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Next stop is the caves. That's where this trail goes cold."},
     {"left":"hummingbird","right":"pigeon","side":"left","title":"Neon Hummingbird","text":"And where Bat hears things the rest of us miss."}
    ]
   },
   {
    "title": "Chapter 2: Echoes Below",
    "summary": "The flock descends into the caves to recruit Bat and recover the Echo Shard before the Carrion Court seals it away.",
    "intro": [
     {"left":"pigeon","right":"eagle","side":"left","title":"Pigeon","text":"I hate how quiet it gets down here."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Good. It means you'll hear the lies before you answer them."},
     {"left":"hummingbird","right":"pigeon","side":"left","title":"Neon Hummingbird","text":"Movement ahead. Fast, sharp, and sticking to the walls."},
     {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"If you came here shouting, turn around."}
    ],
    "battles": [
     {
      "title": "Battle 1: Cave Listener",
      "briefing": "Bat blocks the vault until Pigeon proves the city can trust him.",
      "stage": "main-cave",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","hummingbird"],
      "recruit": "bat",
      "pre": [
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"Why should I let strangers anywhere near the vault?"},
       {"left":"pigeon","right":"bat","side":"left","title":"Pigeon","text":"Because the city is already in this fight, whether you join it or not."}
      ],
      "win": [
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"You're direct. I respect that. I'll take you to the vault."},
       {"left":"pigeon","right":"bat","side":"left","title":"Pigeon","text":"That's all I needed."},
       {"left":"hummingbird","right":"pigeon","side":"left","title":"Neon Hummingbird","text":"And whatever is rushing us from the dark just got a lot closer."}
      ],
      "lose": [
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"Come back when you've decided what you're really here for."},
       {"left":"pigeon","right":"bat","side":"left","title":"Pigeon","text":"Fair."}
      ],
      "enemies": [
       {"type":"bat","title":"Rival: Night Bat","health":130,"powerMult":1,"speedMult":1.1}
      ]
     },
     {
      "title": "Battle 2: Razor Ambush",
      "briefing": "A Court blade attacks before you can reach the vault.",
      "stage": "main-cave",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","hummingbird","bat"],
      "pre": [
       {"left":"bat","right":"razorbill","side":"right","title":"Razorwing","text":"Leave the shard where it is and maybe you walk out of here."},
       {"left":"bat","right":"razorbill","side":"left","title":"Bat","text":"You don't scare me in my own cave."}
      ],
      "win": [
       {"left":"bat","right":"pigeon","side":"left","title":"Bat","text":"So much for subtlety."},
       {"left":"bat","right":"pigeon","side":"right","title":"Pigeon","text":"The Court knows we're close. Move."}
      ],
      "lose": [
       {"left":"bat","right":"razorbill","side":"right","title":"Razorwing","text":"The shard was ours the moment you stepped inside."},
       {"left":"bat","right":"pigeon","side":"right","title":"Pigeon","text":"Not yet."}
      ],
      "enemies": [
       {"type":"razorbill","title":"Enemy: Razorwing","health":150,"powerMult":1.12,"speedMult":1.08}
      ]
     },
     {
      "title": "Battle 3: Beacon Husk",
      "briefing": "At the Beacon's buried foundation, a Carrion lieutenant tries to lock the Echo Shard away for good.",
      "stage": "main-city",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","hummingbird","bat"],
      "pre": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Carrion Lieutenant","text":"Drop the shard and fly away while you still can."},
       {"left":"pigeon","right":"vulture","side":"left","title":"Pigeon","text":"We stopped bargaining with you when the Beacon went dark."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Finish it."}
      ],
      "win": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Carrion Lieutenant","text":"You have no idea what you're waking up."},
       {"left":"hummingbird","right":"pigeon","side":"left","title":"Neon Hummingbird","text":"Maybe. But you definitely shouldn't have left it in your hands."},
       {"left":"pigeon","right":"eagle","side":"left","title":"Pigeon","text":"We take the shard home."}
      ],
      "lose": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Carrion Lieutenant","text":"The Beacon stays buried."},
       {"left":"pigeon","right":"vulture","side":"left","title":"Pigeon","text":"Only until we get back."}
      ],
      "enemies": [
       {"type":"vulture","title":"Enemy: Carrion Lieutenant","health":180,"powerMult":1.18,"speedMult":0.95}
      ]
     }
    ],
    "outro": [
     {"left":"bat","right":"pigeon","side":"left","title":"Bat","text":"The shard is tuned to the Beacon. It can wake the light."},
     {"left":"bat","right":"pigeon","side":"right","title":"Pigeon","text":"Then we get it above ground before the Court catches up."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"And be ready for everyone waiting for us there."}
    ]
   },
   {
    "title": "Chapter 3: Storm of Wings",
    "summary": "With the Echo Shard in claw, the flock fights its way back to the Beacon while the Court throws speed, theft, and force at them.",
    "intro": [
     {"left":"pigeon","right":"bat","side":"left","title":"Pigeon","text":"The shard feels alive."},
     {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"It is, and the Court can feel it too."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Good. Let them come to us."},
     {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"Something fast just cut across the clouds."}
    ],
    "battles": [
     {
      "title": "Battle 1: Storm Intercept",
      "briefing": "A Court courier tries to snatch the shard in open air before you reach the Beacon.",
      "stage": "main-skycliffs",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","hummingbird","bat"],
      "recruit": "falcon",
      "pre": [
       {"left":"pigeon","right":"falcon","side":"right","title":"Storm Falcon","text":"Hand over the shard. I'm faster than you anyway."},
       {"left":"pigeon","right":"falcon","side":"left","title":"Pigeon","text":"Then come take it."},
       {"left":"pigeon","right":"falcon","side":"right","title":"Storm Falcon","text":"Gladly."}
      ],
      "win": [
       {"left":"pigeon","right":"falcon","side":"right","title":"Storm Falcon","text":"You're slower than me, but you're harder to shake."},
       {"left":"pigeon","right":"falcon","side":"left","title":"Pigeon","text":"That was the idea."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Keep moving. The Beacon is close."}
      ],
      "lose": [
       {"left":"pigeon","right":"falcon","side":"right","title":"Storm Falcon","text":"If you can't hold it, you don't deserve it."},
       {"left":"pigeon","right":"falcon","side":"left","title":"Pigeon","text":"I'll prove I can."}
      ],
      "enemies": [
       {"type":"falcon","title":"Enemy: Storm Falcon","health":150,"powerMult":1.1,"speedMult":1.2}
      ]
     },
     {
      "title": "Battle 2: Thief of Light",
      "briefing": "A greedy raider ambushes the flock near the lower spires and goes straight for the shard.",
      "stage": "main-city",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","falcon","hummingbird","bat"],
      "pre": [
       {"left":"pigeon","right":"grinchhawk","side":"right","title":"Grinch-Hawk","text":"All this trouble over one shiny rock? I'll save you the trouble and keep it."},
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"He doesn't care what it is. He just wants it."},
       {"left":"pigeon","right":"grinchhawk","side":"left","title":"Pigeon","text":"Then let's disappoint him."}
      ],
      "win": [
       {"left":"pigeon","right":"grinchhawk","side":"right","title":"Grinch-Hawk","text":"Worst investment I've made all year."},
       {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"Good. Lose money somewhere else."},
       {"left":"pigeon","right":"grinchhawk","side":"left","title":"Pigeon","text":"And stay away from the Beacon."}
      ],
      "lose": [
       {"left":"pigeon","right":"grinchhawk","side":"right","title":"Grinch-Hawk","text":"Thanks. I knew you'd hand it over eventually."},
       {"left":"pigeon","right":"grinchhawk","side":"left","title":"Pigeon","text":"Not a chance."}
      ],
      "enemies": [
       {"type":"grinchhawk","title":"Enemy: Shard Thief","health":170,"powerMult":1.15,"speedMult":1}
      ]
     },
     {
      "title": "Battle 3: Carrion Crown",
      "briefing": "Vulture drops onto the upper spires to stop the shard from ever reaching the Beacon.",
      "stage": "main-skycliffs",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","falcon","hummingbird","bat"],
      "pre": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Vulture Regent","text":"You dragged this city through chaos for a light that was supposed to stay buried."},
       {"left":"pigeon","right":"vulture","side":"left","title":"Pigeon","text":"The city deserves better than your darkness."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Enough talk."}
      ],
      "win": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Vulture Regent","text":"Then light it and find out what it costs you."},
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"The Beacon is responding."},
       {"left":"pigeon","right":"vulture","side":"left","title":"Pigeon","text":"Good. Then we finish this."}
      ],
      "lose": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Vulture Regent","text":"You were never getting past me."},
       {"left":"pigeon","right":"vulture","side":"left","title":"Pigeon","text":"Watch us."}
      ],
      "enemies": [
       {"type":"vulture","title":"Boss: Vulture Regent","health":197.4,"powerMult":1.2125,"speedMult":0.9604}
      ],
      "bossFight": true
     }
    ],
    "outro": [
     {"left":"pigeon","right":"hummingbird","side":"left","title":"Pigeon","text":"The Beacon's awake, but barely."},
     {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"Weak is fine. Weak still means alive."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"And that means the Court gets desperate next."}
    ]
   },
   {
    "title": "Chapter 4: Ashen Dawn",
    "summary": "A weak Beacon is still a target, so the flock strikes the Carrion Nest and awakens the ancient fire at its heart.",
    "intro": [
     {"left":"pigeon","right":"eagle","side":"left","title":"Pigeon","text":"The Beacon's back, but it's still vulnerable."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Then we hit the nest before they regroup."},
     {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"Something older than the Court is waiting above."},
     {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"Fine. We wake it up on our terms."}
    ],
    "battles": [
     {
      "title": "Battle 1: Nestfall Breach",
      "briefing": "A nest warden holds the route into Carrion territory.",
      "stage": "main-vibrant-jungle",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","falcon","hummingbird","bat"],
      "pre": [
       {"left":"pigeon","right":"shoebill","side":"right","title":"Gate Shoebill","text":"Nobody gets through this gate."},
       {"left":"pigeon","right":"shoebill","side":"left","title":"Pigeon","text":"Then this gate is about to fail."}
      ],
      "win": [
       {"left":"pigeon","right":"shoebill","side":"right","title":"Gate Shoebill","text":"The Court will answer for this."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"They can answer to all of us."}
      ],
      "lose": [
       {"left":"pigeon","right":"shoebill","side":"right","title":"Gate Shoebill","text":"You don't have the strength to breach us."},
       {"left":"pigeon","right":"shoebill","side":"left","title":"Pigeon","text":"We'll return with more."}
      ],
      "enemies": [
       {"type":"shoebill","title":"Enemy: Gate Shoebill","health":170,"powerMult":1.12,"speedMult":0.95}
      ]
     },
     {
      "title": "Battle 2: Veil of Smoke",
      "briefing": "A Carrion priest blankets the route in hallucinatory fog to break the flock's focus.",
      "stage": "main-city",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","falcon","hummingbird","bat"],
      "pre": [
       {"left":"pigeon","right":"opiumbird","side":"right","title":"Fog Priest","text":"Take one breath and forget what you're fighting for."},
       {"left":"pigeon","right":"opiumbird","side":"left","title":"Pigeon","text":"No. We remember exactly why we're here."},
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"Stay on the sound of my voice."}
      ],
      "win": [
       {"left":"pigeon","right":"opiumbird","side":"right","title":"Fog Priest","text":"You'll drown in haze sooner or later."},
       {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"Not if we keep moving."}
      ],
      "lose": [
       {"left":"pigeon","right":"opiumbird","side":"right","title":"Fog Priest","text":"Let the fog make your choices for you."},
       {"left":"pigeon","right":"opiumbird","side":"left","title":"Pigeon","text":"Not happening."}
      ],
      "enemies": [
       {"type":"opiumbird","title":"Enemy: Fog Priest","health":180,"powerMult":1.15,"speedMult":1.05}
      ]
     },
     {
      "title": "Battle 3: Beacon Heart",
      "briefing": "The fire at the Beacon's heart refuses to awaken until the flock proves itself worthy.",
      "stage": "main-skycliffs",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","falcon","hummingbird","bat"],
      "recruit": "phoenix",
      "pre": [
       {"left":"pigeon","right":"phoenix","side":"right","title":"Ashen Phoenix","text":"Why should I burn for a city that let the light go out?"},
       {"left":"pigeon","right":"phoenix","side":"left","title":"Pigeon","text":"Because people still need it, and we're still here to carry it."},
       {"left":"eagle","right":"phoenix","side":"left","title":"Eagle","text":"Judge us if you want. We didn't come to beg."}
      ],
      "win": [
       {"left":"pigeon","right":"phoenix","side":"right","title":"Ashen Phoenix","text":"Good. You fought for the city, not for power. Take the flame."},
       {"left":"pigeon","right":"phoenix","side":"left","title":"Pigeon","text":"Then let's make the Beacon impossible to ignore."},
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"The whole skyline can hear it."}
      ],
      "lose": [
       {"left":"pigeon","right":"phoenix","side":"right","title":"Ashen Phoenix","text":"Come back when your conviction is stronger than your fear."},
       {"left":"pigeon","right":"phoenix","side":"left","title":"Pigeon","text":"We will."}
      ],
      "enemies": [
       {"type":"phoenix","title":"Boss: Ashen Phoenix","health":206.8,"powerMult":1.164,"speedMult":1.078}
      ],
      "bossFight": true
     }
    ],
    "outro": [
     {"left":"pigeon","right":"phoenix","side":"left","title":"Pigeon","text":"Now the Beacon feels alive."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Alive, and defended this time."},
     {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"Then let's keep it that way."}
    ]
   },
   {
    "title": "Chapter 5: Signal of the Beacon",
    "summary": "The relit Beacon draws a new threat: a false signal designed to corrupt the light from inside.",
    "intro": [
     {"left":"pigeon","right":"phoenix","side":"left","title":"Pigeon","text":"We lit the Beacon, and now something is trying to copy it."},
     {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"Any light can be counterfeited if no one defends its source."},
     {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"Whatever this is, it's climbing the tower already."},
     {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"Then we go up and tear it out."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"And keep the tower standing while we do it."}
    ],
    "battles": [
     {
      "title": "Battle 1: Signal Distortion",
      "briefing": "A crystal echo is broadcasting a fake Beacon signal from inside the city.",
      "stage": "main-city",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","falcon","phoenix","hummingbird","bat"],
      "pre": [
       {"left":"pigeon","right":"heisenbird","side":"right","title":"Crystal Echo","text":"The Beacon works better when I control it."},
       {"left":"pigeon","right":"heisenbird","side":"left","title":"Pigeon","text":"You don't control anything here."},
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"That voice isn't alive. Don't let it set the pace."}
      ],
      "win": [
       {"left":"pigeon","right":"heisenbird","side":"right","title":"Crystal Echo","text":"Signal failing... but someone else heard it."},
       {"left":"pigeon","right":"heisenbird","side":"left","title":"Pigeon","text":"Then they'll hear us instead."},
       {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"The real flame is still ours."}
      ],
      "lose": [
       {"left":"pigeon","right":"heisenbird","side":"right","title":"Crystal Echo","text":"You'll be easier to rewrite than the tower."},
       {"left":"pigeon","right":"heisenbird","side":"left","title":"Pigeon","text":"Try me."}
      ],
      "enemies": [
       {"type":"heisenbird","title":"Enemy: Crystal Echo","health":180,"powerMult":1.18,"speedMult":1.12}
      ]
     },
     {
      "title": "Battle 2: Signal Cutter",
      "briefing": "A razor-wing attacker tries to cut the Beacon's relay path in the middle of the storm.",
      "stage": "main-skycliffs",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","falcon","phoenix","hummingbird","bat"],
      "pre": [
       {"left":"pigeon","right":"razorbill","side":"right","title":"Signal Cutter","text":"One clean cut and the city goes dark again."},
       {"left":"pigeon","right":"razorbill","side":"left","title":"Pigeon","text":"Then you'd better not miss."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Hold the ridge."}
      ],
      "win": [
       {"left":"pigeon","right":"razorbill","side":"right","title":"Signal Cutter","text":"You held it once. You won't hold it forever."},
       {"left":"pigeon","right":"razorbill","side":"left","title":"Pigeon","text":"We only have to hold it today."},
       {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"And tomorrow if we have to."}
      ],
      "lose": [
       {"left":"pigeon","right":"razorbill","side":"right","title":"Signal Cutter","text":"The line was always thinner than you thought."},
       {"left":"pigeon","right":"razorbill","side":"left","title":"Pigeon","text":"We'll rebuild it."}
      ],
      "enemies": [
       {"type":"razorbill","title":"Enemy: Signal Cutter","health":190,"powerMult":1.2,"speedMult":1.15}
      ]
     },
     {
      "title": "Battle 3: Beacon Ascendant",
      "briefing": "The Carrion Regent returns for the Beacon itself.",
      "stage": "main-city",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","falcon","phoenix","hummingbird","bat"],
      "pre": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Carrion Regent","text":"You lit it. That doesn't mean you understand it."},
       {"left":"pigeon","right":"vulture","side":"left","title":"Pigeon","text":"Maybe not. But I know who it belongs to."},
       {"left":"phoenix","right":"vulture","side":"left","title":"Phoenix","text":"And I know what happens to anyone who takes it by force."}
      ],
      "win": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Carrion Regent","text":"The Court falls, but hunger never does."},
       {"left":"pigeon","right":"vulture","side":"left","title":"Pigeon","text":"Then the Beacon gets guarded by more than fear."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"The light has a keeper now."}
      ],
      "lose": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Carrion Regent","text":"You wanted a crown so badly you didn't see the trap."},
       {"left":"pigeon","right":"vulture","side":"left","title":"Pigeon","text":"We're not done."}
      ],
      "enemies": [
       {"type":"vulture","title":"Boss: Carrion Regent","health":225.6,"powerMult":1.261,"speedMult":1.029}
      ],
      "bossFight": true
     }
    ],
    "outro": [
     {"left":"pigeon","right":"phoenix","side":"left","title":"Pigeon","text":"The Beacon is responding to me now."},
     {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"The signal's stable. It's chosen you."},
     {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"Then don't let it turn you into a statue."}
    ]
   },
   {
    "title": "Chapter 6: Keeper's Oath",
    "summary": "With the Beacon choosing a keeper, the old wardens demand proof that Pigeon will serve the light instead of ruling through it.",
    "intro": [
     {"left":"pigeon","right":"eagle","side":"left","title":"Pigeon","text":"The Beacon listens when I touch it. That should feel better than it does."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Because now everyone will test what you do with it."},
     {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"There's an old oath tied to the battlefield."},
     {"left":"pigeon","right":"titmouse","side":"right","title":"Old Sparrow","text":"Wardens kept the Beacon long before the Court. If they come, answer straight."},
     {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"Strength matters. So does restraint."}
    ],
    "battles": [
     {
      "title": "Battle 1: Relay Chase",
      "briefing": "A lightning-fast scout steals a relay shard to see whether the new keeper can stay in control under pressure.",
      "stage": "main-city",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","falcon","phoenix","hummingbird","bat"],
      "pre": [
       {"left":"pigeon","right":"titmouse","side":"right","title":"Volt Titmouse","text":"Keeper, if you want the light, prove you can keep it moving."},
       {"left":"pigeon","right":"titmouse","side":"left","title":"Pigeon","text":"Fine. No speeches. Just fly."},
       {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"I'll track the route."}
      ],
      "win": [
       {"left":"pigeon","right":"titmouse","side":"right","title":"Volt Titmouse","text":"All right. You stayed focused."},
       {"left":"pigeon","right":"titmouse","side":"left","title":"Pigeon","text":"I don't need to own the light. I just need to protect it."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Then keep going."}
      ],
      "lose": [
       {"left":"pigeon","right":"titmouse","side":"right","title":"Volt Titmouse","text":"The dark is faster than hesitation."},
       {"left":"pigeon","right":"titmouse","side":"left","title":"Pigeon","text":"Then I'll stop hesitating."}
      ],
      "enemies": [
       {"type":"titmouse","title":"Enemy: Volt Titmouse","health":165,"powerMult":1.05,"speedMult":1.25,"skinKey":"CIRCUIT_TITMOUSE"}
      ]
     },
     {
      "title": "Battle 2: Iron Oath",
      "briefing": "An old battlefield warden forces Pigeon to state his oath and back it up.",
      "stage": "main-battlefield",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","falcon","phoenix","hummingbird","bat"],
      "pre": [
       {"left":"pigeon","right":"turkey","side":"right","title":"Iron Turkey","text":"This ground remembers every bird who used power for the wrong reason. What's your oath?"},
       {"left":"pigeon","right":"turkey","side":"left","title":"Pigeon","text":"I protect the Beacon. I don't own it."},
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"He means it. Now prove it."}
      ],
      "win": [
       {"left":"pigeon","right":"turkey","side":"right","title":"Iron Turkey","text":"Good. Your oath survived the hit."},
       {"left":"pigeon","right":"turkey","side":"left","title":"Pigeon","text":"Then point me to the next test."}
      ],
      "lose": [
       {"left":"pigeon","right":"turkey","side":"right","title":"Iron Turkey","text":"Words are easy. Come back when yours cost something."},
       {"left":"pigeon","right":"turkey","side":"left","title":"Pigeon","text":"I will."}
      ],
      "enemies": [
       {"type":"turkey","title":"Enemy: Iron Turkey","health":210,"powerMult":1.2,"speedMult":0.98}
      ]
     },
     {
      "title": "Battle 3: Warden of the Light",
      "briefing": "Titan Pelican, the oldest living warden, decides whether the Beacon truly has a keeper worth trusting.",
      "stage": "main-battlefield",
      "timerFrames": 9000,
      "allowed": ["pigeon","eagle","falcon","phoenix","hummingbird","bat"],
      "pre": [
       {"left":"pigeon","right":"pelican","side":"right","title":"Titan Pelican","text":"Everyone says the light chose you. Why should I?"},
       {"left":"pigeon","right":"pelican","side":"left","title":"Pigeon","text":"Because I'm not asking the flock to kneel. I'm asking them to stand with me."},
       {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"That answer matters."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"And so does what comes next."}
      ],
      "win": [
       {"left":"pigeon","right":"pelican","side":"right","title":"Titan Pelican","text":"That's the answer I needed. I'll guard the Beacon with you."},
       {"left":"pigeon","right":"pelican","side":"left","title":"Pigeon","text":"Then welcome aboard."},
       {"left":"pigeon","right":"hummingbird","side":"right","title":"Neon Hummingbird","text":"Nice. We just got a wall."}
      ],
      "lose": [
       {"left":"pigeon","right":"pelican","side":"right","title":"Titan Pelican","text":"The Beacon needs steadier judgment than that."},
       {"left":"pigeon","right":"pelican","side":"left","title":"Pigeon","text":"Then I'll bring it."}
      ],
      "enemies": [
       {"type":"pelican","title":"Boss: Titan Pelican","health":244.4,"powerMult":1.261,"speedMult":0.931}
      ],
      "bossFight": true
     }
    ],
    "outro": [
     {"left":"pigeon","right":"pelican","side":"right","title":"Titan Pelican","text":"The oath is sealed. The Beacon will answer when you call."},
     {"left":"pigeon","right":"pelican","side":"left","title":"Pigeon","text":"Then we answer for it together."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Good. We'll need that unity."}
    ]
   },
   {
    "title": "Chapter 7: Echofall Paradox",
    "summary": "The flock learns the Beacon was also a lock, and Old Sparrow's guidance was part of a plan to open it before the echo inside found a host.",
    "intro": [
     {"left":"pigeon","right":"eagle","side":"left","title":"Pigeon","text":"The Beacon feels wrong again. Like there's another bird inside it."},
     {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"There is. I can hear a second pulse inside the light."},
     {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"Then we didn't relight a lamp. We opened a lock."},
     {"left":"pigeon","right":"titmouse","side":"right","title":"Old Sparrow","text":"Yes. The Court kept it sealed. I needed a keeper strong enough to face what was inside."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"You used us to open it."},
     {"left":"pigeon","right":"titmouse","side":"right","title":"Old Sparrow","text":"I gave you the truth late. That's on me. But the thing in there learns by copying whoever carries the light."},
     {"left":"pigeon","right":"titmouse","side":"left","title":"Pigeon","text":"Then start talking plainly, because I'm done solving riddles for you."}
    ],
    "battles": [
     {
      "title": "Battle 1: Mirror Sprint",
      "briefing": "The Beacon copies Pigeon and turns that reflection against the flock.",
      "stage": "main-city",
      "timerFrames": 4800,
      "allowed": ["pigeon","eagle","falcon","phoenix","hummingbird","bat","pelican"],
      "pre": [
       {"left":"pigeon","right":"pigeon","side":"right","title":"Echo Pigeon","text":"I learned from every choice you made."},
       {"left":"pigeon","right":"pigeon","side":"left","title":"Pigeon","text":"Then you learned the wrong part of me."},
       {"left":"pigeon","right":"titmouse","side":"right","title":"Old Sparrow","text":"Don't chase it. Break the pattern it's using."}
      ],
      "win": [
       {"left":"pigeon","right":"pigeon","side":"right","title":"Echo Pigeon","text":"If I disappear, what happens to you?"},
       {"left":"pigeon","right":"pigeon","side":"left","title":"Pigeon","text":"I stay myself."}
      ],
      "lose": [
       {"left":"pigeon","right":"pigeon","side":"right","title":"Echo Pigeon","text":"You weren't chosen. You were opened."},
       {"left":"pigeon","right":"pigeon","side":"left","title":"Pigeon","text":"Maybe. But I'm still here."}
      ],
      "enemies": [
       {"type":"pigeon","title":"Enemy: Echo Pigeon","health":190,"powerMult":1.18,"speedMult":1.12,"skinKey":"BEACON_PIGEON"}
      ],
      "vents": [
       [1600,2060,500],
       [4200,2040,520]
      ],
      "items": [
       [1200,1640,"neon"],
       [2200,1760,"titan"],
       [3200,1540,"speed"],
       [4700,1640,"shrink"]
      ]
     },
     {
      "title": "Battle 2: Shard Reversal",
      "briefing": "The Echo Shard destabilizes the caves and starts rewriting the space around the flock.",
      "stage": "main-cave",
      "timerFrames": 5100,
      "allowed": ["pigeon","eagle","falcon","phoenix","hummingbird","bat","pelican"],
      "pre": [
       {"left":"pigeon","right":"heisenbird","side":"right","title":"Echo Shard","text":"I remember every voice that touched me."},
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"The caves are shifting. End this fast."},
       {"left":"pigeon","right":"heisenbird","side":"left","title":"Pigeon","text":"Then we shatter it before it becomes the room."}
      ],
      "win": [
       {"left":"pigeon","right":"heisenbird","side":"right","title":"Echo Shard","text":"Pattern broken. Hunger remains."},
       {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"Then we face the hunger head-on."}
      ],
      "lose": [
       {"left":"pigeon","right":"heisenbird","side":"right","title":"Echo Shard","text":"Everything comes back as echo eventually."},
       {"left":"pigeon","right":"heisenbird","side":"left","title":"Pigeon","text":"Not this."}
      ],
      "enemies": [
       {"type":"heisenbird","title":"Enemy: Echo Shard","health":205,"powerMult":1.22,"speedMult":1.08}
      ],
      "items": [
       [1400,1420,"overcharge"],
       [3000,1360,"shrink"],
       [4500,1540,"health"]
      ],
      "crows": 3
     },
     {
      "title": "Battle 3: Beacon Paradox",
      "briefing": "Old Sparrow forces the final choice: one keeper, or a light shared by the flock.",
      "stage": "main-battlefield",
      "timerFrames": 5400,
      "allowed": ["pigeon","eagle","falcon","phoenix","hummingbird","bat","pelican"],
      "pre": [
       {"left":"pigeon","right":"titmouse","side":"right","title":"Old Sparrow","text":"I carried the Beacon once. I know exactly what one voice can become."},
       {"left":"pigeon","right":"titmouse","side":"left","title":"Pigeon","text":"Then you should know why I won't let it happen again."},
       {"left":"pigeon","right":"titmouse","side":"right","title":"Old Sparrow","text":"Good. Then prove you can refuse it."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"We end this here."},
       {"left":"pigeon","right":"titmouse","side":"left","title":"Pigeon","text":"And we decide what the light becomes."}
      ],
      "win": [
       {"left":"pigeon","right":"titmouse","side":"right","title":"Old Sparrow","text":"Good. You chose the flock over the throne."},
       {"left":"pigeon","right":"titmouse","side":"left","title":"Pigeon","text":"That was always the only answer."},
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"The Beacon is quiet again."}
      ],
      "lose": [
       {"left":"pigeon","right":"titmouse","side":"right","title":"Old Sparrow","text":"Then the Beacon goes back to one voice."},
       {"left":"pigeon","right":"titmouse","side":"left","title":"Pigeon","text":"Not if I can help it."}
      ],
      "enemies": [
       {"type":"titmouse","title":"Boss: Old Sparrow","health":225.6,"powerMult":1.261,"speedMult":0.9996,"skinKey":"OLD_SPARROW"}
      ],
      "bossFight": true,
      "vents": [
       [2200,2080,520],
       [3600,2060,500]
      ],
      "items": [
       [1200,1640,"rage"],
       [3000,1440,"overcharge"],
       [4600,1640,"health"],
       [3000,1800,"titan"]
      ],
      "crows": 4
     }
    ],
    "outro": [
     {"left":"pigeon","right":"mockingbird","side":"left","title":"Pigeon","text":"The echo is still with me, but it's not driving anymore."},
     {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"Keep it in your hands, not in your head."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"We'll hold the line with you."},
     {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"For the first time, both voices are making the same choice."}
    ]
   },
   {
    "title": "Chapter 8: The Second Dawn",
    "summary": "The echo reveals the Beacon was meant to be shared. Pigeon has to split the light before the Void can claim one keeper and turn the flock into a cage.",
    "intro": [
     {"left":"pigeon","right":"bat","side":"left","title":"Pigeon","text":"The echo keeps showing me places beyond the city."},
     {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"Then it isn't just memory. It's pointing somewhere."},
     {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"And something on the far end is already moving."},
     {"left":"pigeon","right":"titmouse","side":"right","title":"Old Sparrow","text":"The Court feared one bird carrying all of it. They were right to fear that part."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"So we fix the design instead of repeating it."},
     {"left":"pigeon","right":"titmouse","side":"right","title":"Old Sparrow","text":"Exactly. One keeper becomes a target. A flock is harder to break."},
     {"left":"pigeon","right":"pigeon","side":"right","title":"Beacon Echo","text":"One flame can be taken. A chorus can't."},
     {"left":"pigeon","right":"pigeon","side":"left","title":"Pigeon","text":"Then we make it a chorus."}
    ],
    "battles": [
     {
      "title": "Battle 1: Signal Break",
      "briefing": "A raven answers the Beacon's broadcast and tries to pull the echo toward the coming storm.",
      "stage": "main-skycliffs",
      "timerFrames": 9000,
      "pre": [
       {"left":"pigeon","right":"raven","side":"right","title":"Harbinger Raven","text":"The Beacon called across the sky. I came to see who was foolish enough to answer."},
       {"left":"pigeon","right":"raven","side":"left","title":"Pigeon","text":"Then you found me. Now tell me why the storm is following you."},
       {"left":"pigeon","right":"raven","side":"right","title":"Harbinger Raven","text":"Because the signal is still too bright for one body."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Then we cut it down to size."}
      ],
      "win": [
       {"left":"pigeon","right":"raven","side":"right","title":"Harbinger Raven","text":"You're carrying too much power alone."},
       {"left":"pigeon","right":"raven","side":"left","title":"Pigeon","text":"Then help me stop carrying it alone."},
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"The signal is still spreading."}
      ],
      "lose": [
       {"left":"pigeon","right":"raven","side":"right","title":"Harbinger Raven","text":"If one bird holds it, everybody else pays."}
      ],
      "enemies": [
       {"type":"raven","title":"Enemy: Harbinger Raven","health":210,"powerMult":1.22,"speedMult":1.16}
      ]
     },
     {
      "title": "Battle 2: Court Remnant",
      "briefing": "A surviving Court warden finally explains why the Court fought the Beacon and how to stop repeating that mistake.",
      "stage": "main-vibrant-jungle",
      "timerFrames": 9000,
      "pre": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Remnant Warden","text":"We became monsters because nobody wanted to hear the reason."},
       {"left":"pigeon","right":"vulture","side":"left","title":"Pigeon","text":"Then say it plainly."},
       {"left":"pigeon","right":"vulture","side":"right","title":"Remnant Warden","text":"One keeper turns the flock into a prison. We thought fear was the only way to stop that."},
       {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"And fear turned you cruel."}
      ],
      "win": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Remnant Warden","text":"Split the light. If you don't, the storm will choose for you."},
       {"left":"pigeon","right":"vulture","side":"left","title":"Pigeon","text":"Then that's what we do."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"No more crowns."}
      ],
      "lose": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Remnant Warden","text":"Then one bird burns, and the rest burn with them."}
      ],
      "enemies": [
       {"type":"vulture","title":"Enemy: Remnant Warden","health":230,"powerMult":1.24,"speedMult":1.02}
      ]
     },
     {
      "title": "Battle 3: Second Dawn",
      "briefing": "The Void Raven comes for a single ruler. Pigeon refuses the crown and remakes the Beacon as a shared signal.",
      "stage": "main-battlefield",
      "timerFrames": 9000,
      "pre": [
       {"left":"pigeon","right":"raven","side":"right","title":"Void Raven","text":"Give me the echo. The Void only needs one ruler to break the rest."},
       {"left":"pigeon","right":"raven","side":"left","title":"Pigeon","text":"That's exactly why you don't get it."},
       {"left":"pigeon","right":"pigeon","side":"right","title":"Beacon Echo","text":"I was never meant to live in one bird."},
       {"left":"pigeon","right":"pigeon","side":"left","title":"Pigeon","text":"Then we stop pretending I can carry all of you alone."},
       {"left":"pigeon","right":"pigeon","side":"right","title":"Beacon Echo","text":"Then stop trying to carry it alone."},
       {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"Change the terms."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"No throne. No cage. Just the flock."}
      ],
      "win": [
       {"left":"pigeon","right":"raven","side":"right","title":"Void Raven","text":"A shared signal... I can't seize what isn't singular."},
       {"left":"pigeon","right":"raven","side":"left","title":"Pigeon","text":"Exactly."},
       {"left":"pigeon","right":"pigeon","side":"right","title":"Beacon Echo","text":"Then let the light belong to everyone."},
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"The storm is breaking."}
      ],
      "lose": [
       {"left":"pigeon","right":"raven","side":"right","title":"Void Raven","text":"One keeper. One cage. Same ending every time."}
      ],
      "enemies": [
       {"type":"raven","title":"Boss: Void Raven","health":244.4,"powerMult":1.3192,"speedMult":1.078}
      ],
      "bossFight": true
     }
    ],
    "outro": [
     {"left":"pigeon","right":"pigeon","side":"left","title":"Pigeon","text":"The echo is everywhere now, not just in me."},
     {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"That's what the Beacon was supposed to be."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"No rulers. Shared sky."},
     {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"The storm heard the chorus and moved on."}
    ]
   },
   {
    "title": "Chapter 9: Sky of All Wings",
    "summary": "Sharing the Beacon's light wakes something older than the Carrion Court: a titan big enough to smother the skyline. This time the whole flock answers together.",
    "intro": [
     {"left":"pigeon","right":"bat","side":"left","title":"Pigeon","text":"Splitting the light woke something under the Beacon."},
     {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"And I can hear it over everyone else. That's not a good sign."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Then stop listening and start climbing."},
     {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"It wants one king. We'll answer with a flock."},
     {"left":"pigeon","right":"mockingbird","side":"right","title":"Charles","text":"Whole city's in the air. I'd call that a plan."},
     {"left":"pigeon","right":"rooster","side":"right","title":"Rooster","text":"Works for me."},
     {"left":"pigeon","right":"raven","side":"right","title":"Raven","text":"Then let's make sure it remembers who pushed back."},
     {"left":"pigeon","right":"pigeon","side":"left","title":"Pigeon","text":"All wings in."}
    ],
    "battles": [
     {
      "title": "Battle 1: Last Approach",
      "briefing": "Hold the storm gate while the flock gathers over the cliffs. Clear the path to the Beacon Crown.",
      "stage": "main-skycliffs",
      "timerFrames": 5700,
      "pre": [
       {"left":"pigeon","right":"raven","side":"right","title":"Crown Herald","text":"You really brought the whole flock for this?"},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"Yes. You're the one who should be worried."},
       {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"Clear the path. The real fight is above us."}
      ],
      "win": [
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"I can hear it clearly now. Something huge is moving behind the storm."},
       {"left":"pigeon","right":"pigeon","side":"left","title":"Pigeon","text":"Then we meet it at the crown."}
      ],
      "lose": [
       {"left":"pigeon","right":"raven","side":"right","title":"Crown Herald","text":"The titan is coming down, and you're still in the way."}
      ],
      "allies": [
       {"type":"eagle","title":"Ally: Sky King","health":122,"powerMult":1.18,"speedMult":1.12,"skinKey":"SKY_KING_EAGLE"}
      ],
      "enemies": [
       {"type":"raven","title":"Enemy: Crown Herald","health":162,"powerMult":1.12,"speedMult":1.14},
       {"type":"vulture","title":"Enemy: Storm Warden","health":180,"powerMult":1.17,"speedMult":0.98,"skinKey":"TIDE_VULTURE"}
      ],
      "vents": [
       [900,2060,520],
       [2400,1980,620],
       [4300,2040,520]
      ],
      "items": [
       [1700,1460,"speed"],
       [3000,1220,"thermal"],
       [4350,1520,"neon"]
      ],
      "crows": 3,
      "alliedCrows": true
     },
     {
      "title": "Battle 2: Crack the Crown",
      "briefing": "Crack the shell on the Beacon Crown. Null Roc is still wearing the Carrion Court's storm armor, and the real monster is inside.",
      "stage": "main-beacon-crown",
      "timerFrames": 7800,
      "pre": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Null Roc","text":"You heard a giant heartbeat and mistook it for hope."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"No. We heard a target."},
       {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"Break the shell. Whatever's inside is worse."},
       {"left":"pigeon","right":"pigeon","side":"left","title":"Pigeon","text":"Then we open it on our terms."}
      ],
      "win": [
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"The shell's breaking. Something deeper just woke up."},
       {"left":"pigeon","right":"raven","side":"right","title":"Raven","text":"That wasn't the end. That was the warning."},
       {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"Then everybody stays up. True form next."}
      ],
      "lose": [
       {"left":"pigeon","right":"vulture","side":"right","title":"Null Roc","text":"Break this shell and I'll erase every name you've ever protected."}
      ],
      "allies": [
       {"type":"eagle","title":"Ally: Sky King","health":124,"powerMult":1.2,"speedMult":1.14,"skinKey":"SKY_KING_EAGLE"},
       {"type":"phoenix","title":"Ally: Nova Phoenix","health":122,"powerMult":1.2,"speedMult":1.1,"skinKey":"NOVA_PHOENIX"}
      ],
      "enemies": [
       {"type":"vulture","title":"Boss: Null Roc","health":488.8,"powerMult":1.5326,"speedMult":0.9604,"skinKey":"TIDE_VULTURE"}
      ],
      "bossFight": true,
      "vents": [
       [1500,1880,420],
       [4500,1880,420],
       [3000,1680,520]
      ],
      "items": [
       [2200,1500,"health"],
       [3000,1320,"overcharge"],
       [3800,1500,"speed"],
       [3000,1620,"titan"]
      ]
     },
     {
      "title": "Battle 3: The Null Rock",
      "briefing": "Null Roc tears the shell away and returns as The Null Rock. The arena widens, the flock joins the strike, and the giant tries to drown the sky in dark.",
      "stage": "main-beacon-crown",
      "timerFrames": 9000,
      "pre": [
       {"left":"pigeon","right":"vulture","side":"right","title":"The Null Rock","text":"I was hungry before your flock even had a name."},
       {"left":"pigeon","right":"bat","side":"right","title":"Bat","text":"I can't map this thing anymore. It's too large."},
       {"left":"pigeon","right":"raven","side":"right","title":"Raven","text":"Then stop mapping it and start cutting."},
       {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"All wings, move."},
       {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"Burn through it."},
       {"left":"pigeon","right":"pigeon","side":"left","title":"Pigeon","text":"Everyone, hit it together."}
      ],
      "win": [
       {"left":"pigeon","right":"vulture","side":"right","title":"The Null Rock","text":"How can one flock hit this hard..."},
       {"left":"pigeon","right":"pigeon","side":"left","title":"Pigeon","text":"Because none of us came here alone."},
       {"left":"pigeon","right":"raven","side":"right","title":"Raven","text":"Looks like even the dark can run out of room."},
       {"left":"pigeon","right":"rooster","side":"right","title":"Rooster","text":"Then let sunrise finish the job!"}
      ],
      "lose": [
       {"left":"pigeon","right":"vulture","side":"right","title":"The Null Rock","text":"I'll grind your Beacon, your chorus, and every brave little wing into dark."}
      ],
      "finale": "united",
      "allies": [
       {"type":"eagle","title":"Ally: Sky King","health":117.4,"powerMult":1.1345,"speedMult":1.146,"skinKey":"SKY_KING_EAGLE"},
       {"type":"phoenix","title":"Ally: Nova Phoenix","health":114.8,"powerMult":1.124,"speedMult":1.158,"skinKey":"NOVA_PHOENIX"},
       {"type":"hummingbird","title":"Ally: Neon Hummingbird","health":114.8,"powerMult":1.124,"speedMult":1.188,"skinKey":"CLASSIC_SKIN_HUMMINGBIRD"},
       {"type":"falcon","title":"Ally: Dune Falcon","health":120,"powerMult":1.145,"speedMult":1.152,"skinKey":"DUNE_FALCON"},
       {"type":"titmouse","title":"Ally: Volt Titmouse","health":109.6,"powerMult":1.103,"speedMult":1.182,"skinKey":"CIRCUIT_TITMOUSE"},
       {"type":"bat","title":"Ally: Umbra Bat","health":112.2,"powerMult":1.1135,"speedMult":1.131,"skinKey":"UMBRA_BAT"},
       {"type":"raven","title":"Ally: Night Raven","health":114.8,"powerMult":1.124,"speedMult":1.149},
       {"type":"pigeon","title":"Ally: Beacon Pigeon","skinKey":"BEACON_PIGEON","health":112.2,"powerMult":1.1135,"speedMult":1.137},
       {"type":"penguin","title":"Ally: Mint Penguin","health":114.8,"powerMult":1.124,"speedMult":1.1145,"skinKey":"MINT_PENGUIN"},
       {"type":"pelican","title":"Ally: Aurora Pelican","health":122.6,"powerMult":1.1555,"speedMult":1.1085,"skinKey":"AURORA_PELICAN"},
       {"type":"turkey","title":"Ally: Ground Turkey","health":120,"powerMult":1.145,"speedMult":1.11},
       {"type":"roadrunner","title":"Ally: Dust Devil Roadrunner","health":112.2,"powerMult":1.1135,"speedMult":1.17},
       {"type":"shoebill","title":"Ally: Glacier Shoebill","health":120,"powerMult":1.145,"speedMult":1.131,"skinKey":"GLACIER_SHOEBILL"},
       {"type":"grinchhawk","title":"Ally: Grinch-Hawk","health":120,"powerMult":1.145,"speedMult":1.104},
       {"type":"razorbill","title":"Ally: Prism Razorbill","health":114.8,"powerMult":1.124,"speedMult":1.1535,"skinKey":"PRISM_RAZORBILL"},
       {"type":"rooster","title":"Ally: Sunforge Rooster","health":114.8,"powerMult":1.124,"speedMult":1.125,"skinKey":"SUNFORGE_ROOSTER"},
       {"type":"mockingbird","title":"Ally: Charles","health":107,"powerMult":1.0925,"speedMult":1.1445},
       {"type":"vulture","title":"Ally: Tide Vulture","health":112.2,"powerMult":1.1135,"speedMult":1.1055,"skinKey":"TIDE_VULTURE"},
       {"type":"opiumbird","title":"Ally: Opium Bird","health":112.2,"powerMult":1.1135,"speedMult":1.152},
       {"type":"heisenbird","title":"Ally: Heisenbird","health":112.2,"powerMult":1.1135,"speedMult":1.158},
       {"type":"goose","title":"Ally: Guard Goose","health":117.4,"powerMult":1.1345,"speedMult":1.0995}
      ],
      "enemies": [
       {"type":"vulture","title":"Boss: The Null Rock","health":1000,"powerMult":1.7266,"speedMult":1.0192,"skinKey":"NULL_ROCK_VULTURE"}
      ],
      "bossFight": true,
      "vents": [
       [1100,1860,520],
       [3000,1640,640],
       [4900,1860,520]
      ],
      "items": [
       [1400,1520,"health"],
       [2250,1320,"speed"],
       [3000,1140,"overcharge"],
       [3750,1320,"rage"],
       [4600,1520,"titan"]
      ],
      "crows": 4,
      "alliedCrows": true
     }
    ],
    "outro": [
     {"left":"pigeon","right":"phoenix","side":"right","title":"Phoenix","text":"The Beacon doesn't belong to a ruler anymore."},
     {"left":"pigeon","right":"eagle","side":"right","title":"Eagle","text":"And the sky doesn't either."},
     {"left":"pigeon","right":"mockingbird","side":"right","title":"Charles","text":"Good. The city could use a normal sunrise for once."},
     {"left":"pigeon","right":"rooster","side":"right","title":"Rooster","text":"After a win like that? Never."},
     {"left":"pigeon","right":"pigeon","side":"left","title":"Pigeon","text":"Every bird held the sky together today."}
    ]
   }
  ]
 },
 "tempest": {
  "label": "Tempest Run",
  "title": "Pelican's Harbor War",
  "hero": "pelican",
  "mode": "adventure",
  "chapters": [
   {
    "title": "Chapter 1: Broken Harbor Under Fire",
    "summary": "A pirate ship shells Pelican's home dock while smugglers rip out a stormglass engine. To chase the thieves, Pelican has to retake Broken Harbor and turn its rough workers into a real strike crew.",
    "intro": [
     {"left":"pelican","right":"razorbill","side":"left","title":"Pelican","text":"That engine was anchored in my dock an hour ago."},
     {"left":"pelican","right":"razorbill","side":"right","title":"Harbor Razorbill","text":"And now your own harbor guns are pointed at your birds. Welcome back."},
     {"left":"pelican","right":"razorbill","side":"left","title":"Pelican","text":"Then we retake the lever, the launch lines, and every inch of pier they touched."},
     {"left":"pelican","right":"razorbill","side":"right","title":"Harbor Razorbill","text":"Good. Broken Harbor only listens when somebody talks like a captain."}
    ],
    "battles": [
     {
      "title": "Battle 1: Take The Lever",
      "briefing": "Raiders hold Broken Harbor's top lever and are using the pirate ship to pin the dock. Fight across the flooded piers, seize the cannon lane, and make Razorbill choose the harbor over the payout.",
      "stage": "main-dock",
      "timerFrames": 4800,
      "required": "pelican",
      "recruit": "razorbill",
      "pre": [
       {"left":"pelican","right":"razorbill","side":"right","title":"Harbor Razorbill","text":"Nobody owns Broken Harbor unless they can hold the top deck."},
       {"left":"pelican","right":"razorbill","side":"left","title":"Pelican","text":"Then start counting from the moment I get there."}
      ],
      "win": [
       {"left":"pelican","right":"razorbill","side":"right","title":"Harbor Razorbill","text":"You took the lever under live fire. That's harbor business."},
       {"left":"pelican","right":"razorbill","side":"left","title":"Pelican","text":"Then swing the guns with me instead of at me."}
      ],
      "lose": [
       {"left":"pelican","right":"razorbill","side":"right","title":"Harbor Razorbill","text":"You can't save a dock if you never take command."},
       {"left":"pelican","right":"razorbill","side":"left","title":"Pelican","text":"Then next time I take it sooner."}
      ],
      "enemies": [
       {"type":"razorbill","title":"Rival: Harbor Razorbill","health":124,"powerMult":1.04,"speedMult":1.06}
      ],
      "vents": [
       [970,2180,260],
       [2790,1900,420],
       [4770,2180,260]
      ],
      "items": [
       [2550,1640,"health"],
       [3000,1460,"overcharge"],
       [3460,1640,"speed"]
      ]
     },
     {
      "title": "Battle 2: Marsh Oath",
      "briefing": "Shoebill controls the reed channels behind the harbor. Earn their trust, and your chase can cut the smugglers before they disappear inland.",
      "stage": "main-cave",
      "timerFrames": 5100,
      "allowed": ["razorbill","pelican"],
      "recruit": "shoebill",
      "pre": [
       {"left":"pelican","right":"shoebill","side":"right","title":"Mire Shoebill","text":"Broken Harbor's panic is already spilling into my marsh."},
       {"left":"pelican","right":"shoebill","side":"left","title":"Pelican","text":"Help me end it at the source and the panic stops here."}
      ],
      "win": [
       {"left":"pelican","right":"shoebill","side":"right","title":"Mire Shoebill","text":"You fought for the harbor, not just your pride. That matters."},
       {"left":"pelican","right":"shoebill","side":"left","title":"Pelican","text":"Good. Then bring that judgment to the crew."}
      ],
      "lose": [
       {"left":"pelican","right":"shoebill","side":"right","title":"Mire Shoebill","text":"If this is leadership, the marsh should stay out of it."},
       {"left":"pelican","right":"shoebill","side":"left","title":"Pelican","text":"Then I'll return with something steadier."}
      ],
      "enemies": [
       {"type":"shoebill","title":"Rival: Mire Shoebill","health":146,"powerMult":1.12,"speedMult":0.98}
      ],
      "items": [
       [1600,1420,"health"],
       [3020,1290,"overcharge"],
       [4380,1500,"thermal"]
      ]
     },
     {
      "title": "Battle 3: Storm Pilot",
      "briefing": "Falcon owns the cliff weather lane above the harbor. Win there, and the crew gains a pilot who can cut a supercell instead of waiting for it.",
      "stage": "main-skycliffs",
      "timerFrames": 5400,
      "allowed": ["shoebill","razorbill","pelican"],
      "recruit": "falcon",
      "pre": [
       {"left":"pelican","right":"falcon","side":"right","title":"Gale Falcon","text":"Harbor birds don't usually ask permission from the storm."},
       {"left":"pelican","right":"falcon","side":"left","title":"Pelican","text":"I'm not asking. I'm bringing a route through it."}
      ],
      "win": [
       {"left":"pelican","right":"falcon","side":"right","title":"Gale Falcon","text":"You didn't blink on the drop. All right. I'll fly your lane."},
       {"left":"pelican","right":"falcon","side":"left","title":"Pelican","text":"Good. Because the lane only gets uglier from here."}
      ],
      "lose": [
       {"left":"pelican","right":"falcon","side":"right","title":"Gale Falcon","text":"You felt the gust and answered late."},
       {"left":"pelican","right":"falcon","side":"left","title":"Pelican","text":"Then I'll answer earlier."}
      ],
      "enemies": [
       {"type":"falcon","title":"Rival: Gale Falcon","health":132,"powerMult":1.08,"speedMult":1.18}
      ],
      "vents": [
       [510,2100,320],
       [2500,2040,620],
       [5150,2100,320]
      ],
      "items": [
       [1760,1460,"speed"],
       [3020,1290,"thermal"],
       [4300,1460,"neon"]
      ]
     }
    ],
    "outro": [
     {"left":"pelican","right":"falcon","side":"left","title":"Pelican","text":"Broken Harbor's ours again, but the engine isn't."},
     {"left":"pelican","right":"falcon","side":"right","title":"Gale Falcon","text":"The thieves cut inland through tower beacons and jungle cranes."},
     {"left":"razorbill","right":"shoebill","side":"left","title":"Harbor Razorbill","text":"Then we carry the harbor with us and take it back piece by piece."}
    ]
   },
   {
    "title": "Chapter 2: Wake Chase",
    "summary": "The crew follows forged beacons, jungle handoffs, and cold cargo routes as the smugglers try to loop the stolen engine back toward Broken Harbor under heavier guard.",
    "intro": [
     {"left":"pelican","right":"mockingbird","side":"left","title":"Pelican","text":"Every fake beacon points away from the bay. Somebody wants us chasing ghosts."},
     {"left":"pelican","right":"mockingbird","side":"right","title":"Smoke Mockingbird","text":"Ghosts are useful. They make heavy birds waste miles."},
     {"left":"pelican","right":"mockingbird","side":"left","title":"Pelican","text":"Then the miles stop here."},
     {"left":"pelican","right":"mockingbird","side":"right","title":"Smoke Mockingbird","text":"Catch the voice throwing them."}
    ],
    "battles": [
     {
      "title": "Battle 1: Beacon Fraud",
      "briefing": "A mockingbird saboteur is repainting the harbor distress grid across the city skyline. Shut him down and turn the real route back on.",
      "stage": "main-city",
      "timerFrames": 9000,
      "allowed": ["falcon","shoebill","razorbill","pelican"],
      "recruit": "mockingbird",
      "pre": [
       {"left":"pelican","right":"mockingbird","side":"right","title":"Smoke Mockingbird","text":"I can make the whole harbor run for the wrong fire."},
       {"left":"pelican","right":"mockingbird","side":"left","title":"Pelican","text":"Then scream when the real one lands on you."}
      ],
      "win": [
       {"left":"pelican","right":"mockingbird","side":"right","title":"Smoke Mockingbird","text":"Fine, fine. The real route bends through the canopy cranes."},
       {"left":"pelican","right":"mockingbird","side":"left","title":"Pelican","text":"Good. Now you tell it to my crew."}
      ],
      "lose": [
       {"left":"pelican","right":"mockingbird","side":"right","title":"Smoke Mockingbird","text":"If you can't read the lights, the harbor deserves to drown."},
       {"left":"pelican","right":"mockingbird","side":"left","title":"Pelican","text":"Then next round I read faster."}
      ],
      "enemies": [
       {"type":"mockingbird","title":"Rival: Smoke Mockingbird","health":120,"powerMult":1,"speedMult":1.2}
      ],
      "vents": [
       [1760,2060,420],
       [2790,1590,420],
       [3810,2060,420]
      ],
      "items": [
       [3000,1280,"neon"]
      ],
      "crows": 3
     },
     {
      "title": "Battle 2: Canopy Handoff",
      "briefing": "The engine is being winched across jungle vines and relay perches toward a hidden sea exit. Break the handoff before it disappears back toward the bay.",
      "stage": "main-vibrant-jungle",
      "timerFrames": 6000,
      "allowed": ["falcon","shoebill","mockingbird","razorbill","pelican"],
      "pre": [
       {"left":"pelican","right":"vulture","side":"right","title":"Canopy Warden","text":"Too slow. The crate's already swinging toward the water."},
       {"left":"pelican","right":"vulture","side":"left","title":"Pelican","text":"Then you can hang there while I pull it back."}
      ],
      "win": [
       {"left":"pelican","right":"vulture","side":"right","title":"Canopy Warden","text":"You broke the handoff."},
       {"left":"razorbill","right":"pelican","side":"left","title":"Harbor Razorbill","text":"Yeah. We do that at our harbor."},
       {"left":"pelican","right":"vulture","side":"left","title":"Pelican","text":"Next relay."}
      ],
      "lose": [
       {"left":"pelican","right":"vulture","side":"right","title":"Canopy Warden","text":"The jungle keeps what it catches."},
       {"left":"pelican","right":"vulture","side":"left","title":"Pelican","text":"Not my harbor's engine."}
      ],
      "allies": [
       {"type":"razorbill","title":"Ally: Harbor Razorbill","health":110,"powerMult":1.06,"speedMult":1.08,"skinKey":"PRISM_RAZORBILL"}
      ],
      "enemies": [
       {"type":"hummingbird","title":"Enemy: Relay Scout","health":104,"powerMult":0.98,"speedMult":1.16,"skinKey":"SUNFLARE_HUMMINGBIRD"},
       {"type":"vulture","title":"Enemy: Canopy Warden","health":168,"powerMult":1.16,"speedMult":0.98,"skinKey":"TIDE_VULTURE"}
      ],
      "vents": [
       [2140,1300,300],
       [3680,1300,300]
      ],
      "nectar": [
       [1200,1780,true],
       [3000,860,false],
       [4820,1780,true]
      ],
      "items": [
       [3000,860,"vine-grapple"],
       [4820,1780,"health"]
      ]
     },
     {
      "title": "Battle 3: Harbor Ice Lock",
      "briefing": "The convoy beats the smugglers back to Broken Harbor, where Penguin has sealed the stormglass inside refrigerated freight beneath the pirate ship's shadow. Crack the cargo line and reopen your home pier.",
      "stage": "main-dock",
      "timerFrames": 5100,
      "allowed": ["falcon","shoebill","mockingbird","razorbill","pelican"],
      "recruit": "penguin",
      "pre": [
       {"left":"pelican","right":"penguin","side":"right","title":"Cold Freight Penguin","text":"Cargo stays sealed. Harbor or not."},
       {"left":"pelican","right":"penguin","side":"left","title":"Pelican","text":"Then the harbor opens without your permission."}
      ],
      "win": [
       {"left":"pelican","right":"penguin","side":"right","title":"Cold Freight Penguin","text":"I hate the method, but you're right about the destination."},
       {"left":"pelican","right":"penguin","side":"left","title":"Pelican","text":"Good enough. Grab a crate and fall in."}
      ],
      "lose": [
       {"left":"pelican","right":"penguin","side":"right","title":"Cold Freight Penguin","text":"You tried to smash the lock instead of reading the line."},
       {"left":"pelican","right":"penguin","side":"left","title":"Pelican","text":"Then I return with better timing."}
      ],
      "enemies": [
       {"type":"penguin","title":"Rival: Cold Freight Penguin","health":150,"powerMult":1.12,"speedMult":1.02}
      ],
      "vents": [
       [970,2180,260],
       [2790,1900,420],
       [4770,2180,260]
      ],
      "items": [
       [2550,1640,"shrink"],
       [3000,1420,"rage"],
       [3460,1640,"health"]
      ]
     }
    ],
    "outro": [
     {"left":"pelican","right":"penguin","side":"left","title":"Pelican","text":"They looped my own engine back through my own dock."},
     {"left":"pelican","right":"penguin","side":"right","title":"Cold Freight Penguin","text":"Because the next move isn't transport. It's fortification."},
     {"left":"falcon","right":"mockingbird","side":"left","title":"Gale Falcon","text":"Then we hit the fort before the bay belongs to it."}
    ]
   },
   {
    "title": "Chapter 3: Guns Of Broken Harbor",
    "summary": "Pelican turns the chase into a counterattack. Tower relays, undertow vaults, and a dreadnought barge all have to fall before Broken Harbor can stop being a route and start being a stronghold again.",
    "intro": [
     {"left":"pelican","right":"hummingbird","side":"left","title":"Pelican","text":"Heisenbird thinks Broken Harbor is just a loading point."},
     {"left":"pelican","right":"hummingbird","side":"right","title":"Relay Hummingbird","text":"Because once the engine leaves it, that's all it is."},
     {"left":"pelican","right":"hummingbird","side":"left","title":"Pelican","text":"Then watch me turn a loading point into a weapon."}
    ],
    "battles": [
     {
      "title": "Battle 1: Needle Run",
      "briefing": "A courier on the relay needles keeps flipping the air lanes that feed the harbor guns. Catch them before the whole counterattack scatters.",
      "stage": "main-skycliffs",
      "timerFrames": 4680,
      "allowed": ["falcon","penguin","shoebill","mockingbird","razorbill","pelican"],
      "pre": [
       {"left":"pelican","right":"hummingbird","side":"right","title":"Relay Hummingbird","text":"You can't hold a line this thin."},
       {"left":"pelican","right":"hummingbird","side":"left","title":"Pelican","text":"I don't need to hold it. I need one clean lane home."}
      ],
      "win": [
       {"left":"pelican","right":"hummingbird","side":"right","title":"Relay Hummingbird","text":"The lane is yours. For now."},
       {"left":"pelican","right":"hummingbird","side":"left","title":"Pelican","text":"That's long enough."}
      ],
      "lose": [
       {"left":"pelican","right":"hummingbird","side":"right","title":"Relay Hummingbird","text":"See? One bad answer and the whole stack eats you."},
       {"left":"pelican","right":"hummingbird","side":"left","title":"Pelican","text":"Then the next answer lands cleaner."}
      ],
      "enemies": [
       {"type":"hummingbird","title":"Enemy: Relay Hummingbird","health":114,"powerMult":0.98,"speedMult":1.24}
      ],
      "vents": [
       [510,2100,320],
       [2500,2040,620],
       [5150,2100,320]
      ],
      "items": [
       [1710,1480,"speed"],
       [3920,1460,"neon"],
       [3020,1290,"thermal"]
      ]
     },
     {
      "title": "Battle 2: Undertow Vault",
      "briefing": "An undertow seer is stabilizing the stolen engine from a tide vault under the harbor approaches. Break the ritual before the dreadnought barge can make its run.",
      "stage": "main-cave",
      "timerFrames": 5520,
      "allowed": ["falcon","penguin","shoebill","mockingbird","razorbill","pelican"],
      "pre": [
       {"left":"pelican","right":"opiumbird","side":"right","title":"Undertow Seer","text":"I can hear the storm deciding what shape the bay should be."},
       {"left":"pelican","right":"opiumbird","side":"left","title":"Pelican","text":"Then tell it Broken Harbor isn't part of the sacrifice."}
      ],
      "win": [
       {"left":"pelican","right":"opiumbird","side":"right","title":"Undertow Seer","text":"The ritual is broken. The barge will have to move now."},
       {"left":"pelican","right":"opiumbird","side":"left","title":"Pelican","text":"Good. Moving targets sink."}
      ],
      "lose": [
       {"left":"pelican","right":"opiumbird","side":"right","title":"Undertow Seer","text":"You tried to win the room instead of reading the current."},
       {"left":"pelican","right":"opiumbird","side":"left","title":"Pelican","text":"Then I read deeper."}
      ],
      "enemies": [
       {"type":"opiumbird","title":"Enemy: Undertow Seer","health":176,"powerMult":1.18,"speedMult":1.08}
      ],
      "items": [
       [1800,1560,"rage"],
       [3000,1420,"overcharge"],
       [4200,1560,"health"]
      ],
      "crows": 4
     },
     {
      "title": "Battle 3: Sink The Dreadnought",
      "briefing": "The dreadnought Pelican is dragging the engine past Broken Harbor's guns on a fortress barge. Break the escort, turn the dock lever against him, and leave the flagship dead in your own tide.",
      "stage": "main-dock",
      "timerFrames": 6300,
      "allowed": ["falcon","penguin","shoebill","mockingbird","razorbill","pelican"],
      "pre": [
       {"left":"pelican","right":"pelican","side":"right","title":"Dreadnought Pelican","text":"You should've stayed a dock boss. This harbor belongs to weight."},
       {"left":"pelican","right":"pelican","side":"left","title":"Pelican","text":"Weight without purpose just sinks harder."}
      ],
      "win": [
       {"left":"pelican","right":"pelican","side":"right","title":"Dreadnought Pelican","text":"The barge is done. Heisenbird will run for the Crown."},
       {"left":"falcon","right":"pelican","side":"left","title":"Gale Falcon","text":"Good. Force him to climb with the whole harbor behind him."}
      ],
      "lose": [
       {"left":"pelican","right":"pelican","side":"right","title":"Dreadnought Pelican","text":"You don't have the force to break a convoy at sea."},
       {"left":"pelican","right":"pelican","side":"left","title":"Pelican","text":"Then I bring more of the sea with me."}
      ],
      "allies": [
       {"type":"falcon","title":"Ally: Gale Falcon","health":112,"powerMult":1.12,"speedMult":1.14,"skinKey":"DUNE_FALCON"}
      ],
      "enemies": [
       {"type":"vulture","title":"Enemy: Freight Warden","health":154,"powerMult":1.12,"speedMult":1,"skinKey":"TIDE_VULTURE"},
       {"type":"pelican","title":"Boss: Dreadnought Pelican","health":223.72,"powerMult":1.3774,"speedMult":0.9604}
      ],
      "bossFight": true,
      "vents": [
       [970,2180,260],
       [2790,1900,420],
       [4770,2180,260]
      ],
      "items": [
       [2300,1540,"speed"],
       [2600,1540,"titan"],
       [3350,1540,"health"],
       [3700,1540,"overcharge"]
      ]
     }
    ],
    "outro": [
     {"left":"pelican","right":"falcon","side":"left","title":"Pelican","text":"Broken Harbor held. Heisenbird had to take the engine straight to the Crown."},
     {"left":"pelican","right":"falcon","side":"right","title":"Gale Falcon","text":"Which means the last route is vertical."},
     {"left":"mockingbird","right":"penguin","side":"left","title":"Smoke Mockingbird","text":"Perfect. Love that for none of us."}
    ]
   },
   {
    "title": "Chapter 4: Storm Over The Harbor",
    "summary": "Heisenbird drags the stolen engine into Beacon Crown to print a permanent supercell over the coast. With Broken Harbor holding the line below, Pelican climbs through the eye to end it.",
    "intro": [
     {"left":"pelican","right":"heisenbird","side":"left","title":"Pelican","text":"You stole my harbor's engine just to chain the whole coast to your machine."},
     {"left":"pelican","right":"heisenbird","side":"right","title":"Stormglass Heisenbird","text":"Not chain. Standardize. Predictable skies, profitable water."},
     {"left":"pelican","right":"heisenbird","side":"left","title":"Pelican","text":"You don't get to price a sky over living birds."},
     {"left":"pelican","right":"heisenbird","side":"right","title":"Stormglass Heisenbird","text":"Then come say that inside the storm."}
    ],
    "battles": [
     {
      "title": "Battle 1: Crown Breach",
      "briefing": "A crown raven screens the climb while Harbor Razorbill's signal flares mark the only safe line up.",
      "stage": "main-beacon-crown",
      "timerFrames": 5700,
      "allowed": ["falcon","penguin","shoebill","mockingbird","razorbill","pelican"],
      "pre": [
       {"left":"pelican","right":"raven","side":"right","title":"Crown Raven","text":"Nobody reaches the lattice without paying air tax."},
       {"left":"pelican","right":"raven","side":"left","title":"Pelican","text":"Bill me after I tear it down."}
      ],
      "win": [
       {"left":"pelican","right":"raven","side":"right","title":"Crown Raven","text":"You punched a hole in the screen."},
       {"left":"pelican","right":"raven","side":"left","title":"Pelican","text":"Now the harbor flies through it."}
      ],
      "lose": [
       {"left":"pelican","right":"raven","side":"right","title":"Crown Raven","text":"The Crown eats impatient birds."},
       {"left":"pelican","right":"raven","side":"left","title":"Pelican","text":"Then I'll make it choke."}
      ],
      "enemies": [
       {"type":"raven","title":"Enemy: Crown Raven","health":170,"powerMult":1.16,"speedMult":1.12}
      ],
      "vents": [
       [1420,1640,260],
       [2780,1990,440],
       [4200,1520,260]
      ],
      "items": [
       [1700,1500,"speed"],
       [4300,1500,"neon"]
      ]
     },
     {
      "title": "Battle 2: Floodline Choir",
      "briefing": "The last seer chorus tries to lock the eye in place long enough to drown every harbor under the storm.",
      "stage": "main-beacon-crown",
      "timerFrames": 6900,
      "allowed": ["falcon","penguin","shoebill","mockingbird","razorbill","pelican"],
      "pre": [
       {"left":"pelican","right":"opiumbird","side":"right","title":"Floodline Seer","text":"The eye is beautiful when it stops fighting itself."},
       {"left":"pelican","right":"opiumbird","side":"left","title":"Pelican","text":"Beauty that buries docks is still burial."}
      ],
      "win": [
       {"left":"pelican","right":"opiumbird","side":"right","title":"Floodline Seer","text":"The choir breaks. The eye will wobble."},
       {"left":"pelican","right":"opiumbird","side":"left","title":"Pelican","text":"Good. I only need it unstable once."}
      ],
      "lose": [
       {"left":"pelican","right":"opiumbird","side":"right","title":"Floodline Seer","text":"You came to a vision fight with dock muscles."},
       {"left":"pelican","right":"opiumbird","side":"left","title":"Pelican","text":"Dock muscles are enough."}
      ],
      "enemies": [
       {"type":"opiumbird","title":"Boss: Floodline Seer","health":197.4,"powerMult":1.2416,"speedMult":1.0976}
      ],
      "bossFight": true,
      "vents": [
       [1050,2040,340],
       [2780,1840,440],
       [4610,2040,340]
      ],
      "items": [
       [3000,1280,"overcharge"],
       [3000,1500,"health"]
      ],
      "crows": 3
     },
     {
      "title": "Battle 3: Stormglass King",
      "briefing": "Heisenbird drops into the open forge and tries to crown himself over the whole coast. End the route here.",
      "stage": "main-beacon-crown",
      "timerFrames": 8700,
      "allowed": ["falcon","penguin","shoebill","mockingbird","razorbill","pelican"],
      "pre": [
       {"left":"pelican","right":"heisenbird","side":"right","title":"Stormglass Heisenbird","text":"This is the part where better logistics becomes destiny."},
       {"left":"pelican","right":"heisenbird","side":"left","title":"Pelican","text":"No. This is the part where Broken Harbor ends your route."}
      ],
      "win": [
       {"left":"pelican","right":"heisenbird","side":"right","title":"Stormglass Heisenbird","text":"You broke the forge."},
       {"left":"pelican","right":"heisenbird","side":"left","title":"Pelican","text":"And gave the sky back to everybody under it."}
      ],
      "lose": [
       {"left":"pelican","right":"heisenbird","side":"right","title":"Stormglass Heisenbird","text":"Then watch the machine teach you scale."},
       {"left":"pelican","right":"heisenbird","side":"left","title":"Pelican","text":"I've carried scale my whole life."}
      ],
      "finale": "stormglass",
      "allies": [
       {"type":"falcon","title":"Ally: Gale Falcon","health":116,"powerMult":1.14,"speedMult":1.16,"skinKey":"DUNE_FALCON"}
      ],
      "enemies": [
       {"type":"heisenbird","title":"Boss: Stormglass Heisenbird","health":253.8,"powerMult":1.4744,"speedMult":1.1368}
      ],
      "bossFight": true,
      "vents": [
       [1050,2040,340],
       [2780,1840,440],
       [4610,2040,340]
      ],
      "items": [
       [1700,1500,"speed"],
       [3000,1280,"thermal"],
       [4300,1500,"overcharge"]
      ]
     }
    ],
    "outro": [
     {"left":"pelican","right":"falcon","side":"left","title":"Pelican","text":"Harbor's open. Bay's breathing. The sky belongs to birds again."},
     {"left":"pelican","right":"falcon","side":"right","title":"Gale Falcon","text":"And now every route in the storm knows where the line held."},
     {"left":"mockingbird","right":"penguin","side":"left","title":"Smoke Mockingbird","text":"Next time let's steal something smaller than the weather."}
    ]
   }
  ]
 },
 "pigeon": {
  "label": "Pigeon",
  "title": "Rise Of The Rooftop Pigeon",
  "hero": "pigeon",
  "mode": "episodes",
  "opening": "You are the Pigeon. Keep pushing through each chapter. Win to unlock the next fight.",
  "chapters": [
   {
    "title": "Chapter 1: Rooftop Rumors",
    "battles": [
     {
      "title": "Chapter 1: Rooftop Rumors",
      "briefing": "A challenger landed on your block. Win the opening duel and defend your rooftop name.",
      "stage": "main-city",
      "timerFrames": 9000,
      "pre": [
       {"left":"pigeon","right":"hummingbird","side":"left","title":"Old Sparrow","text":"A challenger landed on your block. Win the opening duel and defend your rooftop name."}
      ],
      "enemies": [
       {"type":"hummingbird","title":"Rival: Neon Hummingbird","health":115,"powerMult":1,"speedMult":1.15}
      ]
     }
    ]
   },
   {
    "title": "Chapter 2: The Forest Test",
    "battles": [
     {
      "title": "Chapter 2: The Forest Test",
      "briefing": "Word spread beyond the city. In the forest, power beats style. Survive the Turkey's slam game.",
      "stage": "main-forest",
      "timerFrames": 9000,
      "pre": [
       {"left":"pigeon","right":"turkey","side":"left","title":"Forest Crow","text":"Word spread beyond the city. In the forest, power beats style. Survive the Turkey's slam game."}
      ],
      "enemies": [
       {"type":"turkey","title":"Rival: Iron Turkey","health":150,"powerMult":1.2,"speedMult":0.9}
      ]
     }
    ]
   },
   {
    "title": "Chapter 3: Edge Of The Cliffs",
    "battles": [
     {
      "title": "Chapter 3: Edge Of The Cliffs",
      "briefing": "A Razorbill enforcer controls the cliffs. Beat the speed and survive the razor dash.",
      "stage": "main-skycliffs",
      "timerFrames": 9000,
      "pre": [
       {"left":"pigeon","right":"razorbill","side":"left","title":"Sky Scout","text":"A Razorbill enforcer controls the cliffs. Beat the speed and survive the razor dash."}
      ],
      "enemies": [
       {"type":"razorbill","title":"Rival: Cliff Razorbill","health":180,"powerMult":1.3,"speedMult":1.1}
      ]
     }
    ]
   },
   {
    "title": "Chapter 4: Canopy Kingpin",
    "battles": [
     {
      "title": "Chapter 4: Canopy Kingpin",
      "briefing": "Final chapter. The Vulture boss runs the underground ring. Beat Vulture and claim your reward.",
      "stage": "main-vibrant-jungle",
      "timerFrames": 9000,
      "pre": [
       {"left":"pigeon","right":"vulture","side":"left","title":"Jungle Oracle","text":"Final chapter. The Vulture boss runs the underground ring. Beat Vulture and claim your reward."}
      ],
      "enemies": [
       {"type":"vulture","title":"Boss: Canopy Vulture","health":206.8,"powerMult":1.3095,"speedMult":1.029}
      ],
      "bossFight": true
     }
    ]
   }
  ]
 },
 "bat": {
  "label": "Bat",
  "title": "Nocturne Of The Echo Bat",
  "hero": "bat",
  "mode": "episodes",
  "opening": "You are the Bat. Use cave ceilings, sonar, and air control to dominate each chapter.",
  "chapters": [
   {
    "title": "Chapter 1: Cave Whispers",
    "battles": [
     {
      "title": "Chapter 1: Cave Whispers",
      "briefing": "The cavern hums with danger. Prove your sonar and survive the opening hunt.",
      "stage": "main-cave",
      "timerFrames": 9000,
      "pre": [
       {"left":"bat","right":"shoebill","side":"left","title":"Blind Sage","text":"The cavern hums with danger. Prove your sonar and survive the opening hunt."}
      ],
      "enemies": [
       {"type":"shoebill","title":"Rival: Stone Shoebill","health":130,"powerMult":1.1,"speedMult":0.95}
      ]
     }
    ]
   },
   {
    "title": "Chapter 2: Echo Ambush",
    "battles": [
     {
      "title": "Chapter 2: Echo Ambush",
      "briefing": "A zip predator stalks the dark lanes. Outfly it before it locks on.",
      "stage": "main-cave",
      "timerFrames": 9000,
      "pre": [
       {"left":"bat","right":"titmouse","side":"left","title":"Tunnel Scout","text":"A zip predator stalks the dark lanes. Outfly it before it locks on."}
      ],
      "enemies": [
       {"type":"titmouse","title":"Rival: Tunnel Titmouse","health":150,"powerMult":1.2,"speedMult":1.15}
      ]
     }
    ]
   },
   {
    "title": "Chapter 3: Throne Of Night",
    "battles": [
     {
      "title": "Chapter 3: Throne Of Night",
      "briefing": "Final duel. The cave warlord commands the abyss. End the reign.",
      "stage": "main-cave",
      "timerFrames": 9000,
      "pre": [
       {"left":"bat","right":"vulture","side":"left","title":"Cavern Oracle","text":"Final duel. The cave warlord commands the abyss. End the reign."}
      ],
      "enemies": [
       {"type":"vulture","title":"Boss: Abyss Vulture","health":216.2,"powerMult":1.3095,"speedMult":1.029}
      ],
      "bossFight": true
     }
    ]
   }
  ]
 },
 "pelican": {
  "label": "Pelican",
  "title": "Tempest Of The Iron Beak",
  "hero": "pelican",
  "mode": "episodes",
  "opening": "You are the Pelican. Expect scripted chaos: tag-team rounds, survival swarms, and multi-boss fights.",
  "chapters": [
   {
    "title": "Chapter 1: Harbor Blitz",
    "battles": [
     {
      "title": "Chapter 1: Harbor Blitz",
      "briefing": "Cargo alarms blare across the rooftops. Outrun the courier ace before the storm front closes in.",
      "stage": "main-city",
      "timerFrames": 5100,
      "pre": [
       {"left":"pelican","right":"titmouse","side":"left","title":"Dockmaster Gull","text":"Cargo alarms blare across the rooftops. Outrun the courier ace before the storm front closes in."}
      ],
      "enemies": [
       {"type":"titmouse","title":"Rival: Flash Courier","health":145,"powerMult":1.15,"speedMult":1.35}
      ],
      "vents": [
       [1200,1880,420],
       [3000,1840,420],
       [4700,1880,420]
      ],
      "items": [
       [1600,1660,"neon"],
       [4300,1640,"neon"]
      ]
     }
    ]
   },
   {
    "title": "Chapter 2: Jungle Tag Team",
    "battles": [
     {
      "title": "Chapter 2: Jungle Tag Team",
      "briefing": "Your bat ally dives in. Coordinate and crush the bruisers before they isolate either of you.",
      "stage": "main-vibrant-jungle",
      "timerFrames": 4500,
      "pre": [
       {"left":"pelican","right":"turkey","side":"left","title":"Canopy Ranger","text":"Your bat ally dives in. Coordinate and crush the bruisers before they isolate either of you."}
      ],
      "player": {
       "health": 110,
       "powerMult": 1.05
      },
      "allies": [
       {"type":"bat","title":"Ally: Echo Bat","health":105,"powerMult":1,"speedMult":1.2}
      ],
      "enemies": [
       {"type":"turkey","title":"Enemy: Iron Turkey","health":170,"powerMult":1.3,"speedMult":0.95},
       {"type":"shoebill","title":"Enemy: Stone Shoebill","health":175,"powerMult":1.25,"speedMult":1}
      ],
      "nectar": [
       [1300,1500,true],
       [2950,1200,false],
       [4700,1540,true]
      ],
      "items": [
       [3000,950,"vine-grapple"]
      ]
     }
    ]
   },
   {
    "title": "Chapter 3: Gale Gauntlet",
    "battles": [
     {
      "title": "Chapter 3: Gale Gauntlet",
      "briefing": "Three enforcers hold the cliffs. Survive the pressure lanes and break their formation.",
      "stage": "main-skycliffs",
      "timerFrames": 4800,
      "pre": [
       {"left":"pelican","right":"razorbill","side":"left","title":"Sky Marshal","text":"Three enforcers hold the cliffs. Survive the pressure lanes and break their formation."}
      ],
      "player": {
       "health": 115,
       "powerMult": 1.1
      },
      "enemies": [
       {"type":"razorbill","title":"Enemy: Razor Captain","health":92,"powerMult":0.86,"speedMult":0.9},
       {"type":"eagle","title":"Enemy: Talon Eagle","health":90,"powerMult":0.84,"speedMult":0.9},
       {"type":"hummingbird","title":"Enemy: Neon Hummingbird","health":86,"powerMult":0.82,"speedMult":0.92}
      ],
      "vents": [
       [950,2080,500],
       [2500,2050,550],
       [4300,2080,500]
      ],
      "items": [
       [2600,1180,"thermal"],
       [3300,1480,"health"]
      ]
     }
    ]
   },
   {
    "title": "Chapter 4: Abyss Lockdown",
    "battles": [
     {
      "title": "Chapter 4: Abyss Lockdown",
      "briefing": "The cave seals shut. Sudden death crows pour in early. End the Vulture warden before the swarm overwhelms you.",
      "stage": "main-cave",
      "timerFrames": 4200,
      "pre": [
       {"left":"pelican","right":"vulture","side":"left","title":"Echo Warden","text":"The cave seals shut. Sudden death crows pour in early. End the Vulture warden before the swarm overwhelms you."}
      ],
      "player": {
       "health": 120,
       "powerMult": 1.12
      },
      "enemies": [
       {"type":"vulture","title":"Boss: Swarm Warden","health":235,"powerMult":1.4065,"speedMult":1.0584}
      ],
      "bossFight": true,
      "items": [
       [3000,1500,"rage"],
       [3600,1750,"health"]
      ],
      "crows": 7,
      "alliedCrows": true
     }
    ]
   },
   {
    "title": "Chapter 5: Crown Of Thunder",
    "battles": [
     {
      "title": "Chapter 5: Crown Of Thunder",
      "briefing": "Finale. A two-boss parliament controls the skyline. Lead your strike partner and finish the ring forever.",
      "stage": "main-city",
      "timerFrames": 5700,
      "pre": [
       {"left":"pelican","right":"vulture","side":"left","title":"Storm Oracle","text":"Finale. A two-boss parliament controls the skyline. Lead your strike partner and finish the ring forever."}
      ],
      "player": {
       "health": 120,
       "powerMult": 1.12
      },
      "allies": [
       {"type":"eagle","title":"Ally: Sky King","health":120,"powerMult":1.2,"speedMult":1.12}
      ],
      "enemies": [
       {"type":"vulture","title":"Boss: Storm Vulture","health":239.7,"powerMult":1.4065,"speedMult":1.0584},
       {"type":"opiumbird","title":"Boss: Opium Seer","health":216.2,"powerMult":1.358,"speedMult":1.176}
      ],
      "bossFight": true,
      "vents": [
       [850,2020,450],
       [2600,1940,620],
       [5000,2020,450]
      ],
      "items": [
       [2200,1540,"speed"],
       [3000,1420,"rage"],
       [3800,1540,"health"]
      ]
     }
    ]
   }
  ]
 }
};
