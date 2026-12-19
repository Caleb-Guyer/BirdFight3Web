# Bird Fight 3 Web

[Play Bird Fight 3](https://caleb-guyer.github.io/BirdFight3Web/)

A browser port of [Bird Fight 3](https://github.com/Caleb-Guyer/BirdFight3) for solo and shared-keyboard matches. Play any of the **23 fighters** on **47 stages**.

## Campaigns

Select a mode across the top of the main menu. Use the P1 controls below or the on-screen buttons.

- **Story Mode** follows The Still Sky through 40 missions across 12 acts. Choose Easy, Normal or Hard, pick a lead from the mission roster, and protect allies, capture objectives, fight bosses and escape the collapsing cave. Use the left and right arrows to turn pages or select **Skip scene** to reach the next section.
- **Adventure** has two routes. Follow Pigeon through the nine chapters of **Main Adventure** or lead Pelican through the four chapters of **Tempest Run**. Each chapter has three battles. Wins recruit birds for that route, and some fights require a specific lead. Choose a difficulty and use **Skin** to change your P1 outfit.
- **Episodes** tells three shorter stories. Play four chapters as Pigeon, three as Bat and five as Pelican. All three birds are already available on the web. In team fights, allies can finish the battle if you fall.
- **Classic Mode** has an eight-round route for each of the 23 fighters, including a bonus game and an illustrated ending. Intensity rises on wins and falls on losses. You can retry a fight for a 5,000-point deduction from your final score. A missed bonus still advances the run.
- **Boss Rush** starts with three lives. Defeat the six bosses without a loss to unlock an EX fight. Your best rank and time are recorded for each fighter.

### Saving and resuming

Progress saves automatically in this browser on this device. Return to the same mode and fighter or mission and choose **Continue**. Story keeps unlocked missions, recruits, difficulty, the current page and mission checkpoints. Adventure and Episodes remember each route's cleared fights, lead, and current dialogue line. A win is saved before the victory dialogue. You can replay any cleared battle while keeping the next one open. Classic and Boss Rush keep independent runs for each bird. Leaving during combat restarts from the last checkpoint or round. Restarting a run keeps completed missions and personal records.

Saves use local storage under `birdfight3-web.campaigns.v1`. Clearing site data removes them. Private browsing can discard them when you close the window. A warning appears if saving fails or another tab has changed the save. There is no account, cloud sync or desktop save import.

## Shop, skins and achievements

Choose **Shop** beside the coin in the top bar. The trophy shows how many rewards are waiting. Win a two-player Versus match for 60 Bird Coins. Solo combat rounds, campaign milestones, challenges and claimed achievements also pay coins.

| Pack | Bird Coins | Cards |
| --- | ---: | ---: |
| Street | 550 | 1 |
| Rooftop | 1,100 | 2 |
| Skyline | 2,100 | 2 |
| Nebula | 3,400 | 3 |
| Ascendant | 5,700 | 3 |

Select a pack to inspect all eligible skins before buying. Each slot gives a different unowned skin while any remain. Extra slots grant coins. Ascendant prioritizes a Legendary. Completed packs close for purchases. All 23 fighters and 47 stages stay available in the web edition.

- **Skins** lists the 50 costumes and their unlock conditions. City Pigeon, Sky King Eagle and Old Sparrow are available immediately. Equip separately for P1 and P2/CPU. Solo uses P1. You can also open **Skins** from the fighter picker to restore the original appearance.
- **Achievements** tracks 35 goals. Claim one or all earned rewards. Already-owned rewards, including fighters and stages, pay their Bird Coin equivalent. Classic clears and Story milestones can also grant skins directly.
- **Challenges** includes the three-fight Ashfall Trial for Ashen Sovereign Phoenix and a single-elimination tournament with eight birds for Bracket Boss. Check each achievement for its exact objective.

### Adventure and Episode rewards

| Clear | Reward |
| --- | --- |
| Main Adventure Chapter 2, Echoes Below | Claim Echoes Below for 320 Bird Coins |
| Main Adventure Chapter 5, Signal of the Beacon | Beacon Pigeon |
| Main Adventure Chapter 9, Sky of All Wings | Null Rock Vulture and the Story Keeper claim for 420 Bird Coins |
| Tempest Run | Ironclad Pelican |
| Pigeon Episode | Noir Pigeon and the Rooftop Legacy claim for Storm Pigeon |
| Bat Episode | Claim Echo Sovereign for Resonance Bat |
| Pelican Episode | Claim Iron Tempest for Ironclad Pelican |

The Still Sky also grants Null Rock Vulture on completion. Noir Pigeon remains available from Pigeon's Classic route and eligible packs. If you already own Ironclad Pelican, claiming Iron Tempest pays 400 Bird Coins.

Earlier web saves retain coins, runs, owned outfits and paid claims. The five Adventure and Episode achievements once used substitute Story goals. Unclaimed progress for those goals now comes from the corresponding routes. Paid claims stay claimed and cannot pay twice. The Still Sky keeps its own progress and achievement. A purchase, claim or equipment change is saved before it appears. If a newer save exists in another tab, reload to prevent overwriting that progress.

## Versus

1. Click or tap either portrait. Switch between the two player tabs to change both fighters and select **Done**. Mirror matches and random picks are supported. Escape or the close button cancels the draft.
2. Select **Change stage** to browse 21 main arenas, 2 Story arenas, 7 Boss Rush arenas, and 17 Classic layouts. Selecting a thumbnail applies it. Random picks from the current category.
3. Select CPU Easy, Normal or Hard, or cycle to Player 2. Press **Fight!** or Enter. **Controls** lists the selected birds’ moves and tips.

Each side starts with three stocks. A higher damage percentage means more knockback. Ring out your rival to take a stock. At 2:30, more stocks wins, followed by lower damage. A tie triggers sudden death.

## Controls

| Action | P1 | P2 |
| --- | --- | --- |
| Move or double-tap to dash | A / D | Left / Right |
| Jump or double jump | W | Up |
| Shield or fast fall | S | Down |
| Attack | Space | Enter |
| Special | Shift | / |
| Grab and throw | R | Backspace |
| Taunt | T | Period |

Press Esc or P to pause. Down and jump together drop through a perch. Hold a direction while attacking for a stronger charged strike. Grab beats shield. Time a shield just before impact to parry.

The default matchup is Eagle versus Penguin on Battlefield.

| Special | Eagle | Penguin |
| --- | --- | --- |
| Neutral | Egg Volley | Belly Slide |
| Side | Charged Talon Rush | Iceberg |
| Up | Skyrise | Rocket Flop |
| Down | Heavenfall | Snow Fort |

Hold Special to charge Eagle’s eggs or rush and Penguin’s slide. Up + Special can save a fall. Try Iceberg next to a Snow Fort. When the gold meter fills, Special activates Sky Sovereign or Absolute Zero Fortress.

## Scope

This standalone JavaScript and Canvas edition uses the desktop fighter stats, artwork, platform geometry, stage music and default keyboard layout. The match loader fetches animation sheets for the chosen fighters and artwork for the chosen stage. Touch controls operate P1.

Each fighter has four directional specials and an ultimate. The simulation runs at 60 Hz independently of rendering. Combat, move timing, the camera, CPU and stage hazards are browser adaptations. Most backgrounds are snapshots of the desktop artwork with interactive elements drawn over them. Story, Boss Rush and Classic layouts can also be played individually as versus matches.

Campaigns use the desktop scripts, routes and encounter data. Illustrated panels with dialogue and music stand in for animated scenes. The web version adapts encounter balance, boss behavior, bonus objectives and item drops to this combat engine. Classic continues keep their web score penalty and are free. The shop uses in-game coins only. Controllers, online play and replay import are outside this edition.

## Development

Use Node.js 22 or newer. Run `npm start` and open [the local site](http://127.0.0.1:8080/BirdFight3Web/). No installation or compilation is needed for gameplay. Run `npm test` for the in-memory simulation suite. The GitHub Actions workflow runs browser checks on an isolated headless Linux runner before deploying static assets from main to GitHub Pages.

[Asset credits](CREDITS.md) · [MIT license](LICENSE)
