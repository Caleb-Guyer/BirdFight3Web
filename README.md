# Bird Fight 3 Web

[Play Bird Fight 3](https://caleb-guyer.github.io/BirdFight3Web/)

A browser port of [Bird Fight 3](https://github.com/Caleb-Guyer/BirdFight3) for solo and shared-keyboard matches. Play any of the **23 fighters** on **47 stages**.

1. Click or tap either portrait. Switch between the two player tabs to change both fighters and select **Done**. Mirror matches and random picks are supported. Escape or the close button cancels the draft.
2. Select **Change stage** to browse 21 main arenas, 2 Story arenas, 7 Boss Rush arenas, and 17 Classic layouts. Selecting a thumbnail applies it. Random picks from the current category.
3. Select CPU Easy, Normal or Hard, or cycle to Player 2. Press **Fight!** or Enter. **Controls** lists the selected birds’ moves and tips.

Each side starts with three stocks. A higher damage percentage means more knockback. Ring out your rival to take a stock. At 2:30, more stocks wins, followed by lower damage. A tie triggers sudden death.

| Action | P1 | P2 |
| --- | --- | --- |
| Move or double-tap to dash | A / D | Left / Right |
| Jump or double jump | W | Up |
| Shield or fast fall | S | Down |
| Attack | Space | Enter |
| Special | Shift | / |
| Grab and throw | R | Backspace |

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

Each fighter has four directional specials and an ultimate. The simulation runs at 60 Hz independently of rendering. Combat, move timing, the camera, CPU and stage hazards are browser adaptations. Most backgrounds are snapshots of the desktop artwork with interactive elements drawn over them. Story, Boss Rush and Classic layouts can be played individually as versus matches. Campaigns, boss encounters, progression, items, controllers, online play and desktop save or replay import are outside this edition.

## Development

Use Node.js 22 or newer. Run `npm start` and open [the local site](http://127.0.0.1:8080/BirdFight3Web/). No installation or compilation is needed for gameplay. Run `npm test` for the in-memory simulation suite. The GitHub Actions workflow runs browser checks on an isolated headless Linux runner before deploying static assets from main to GitHub Pages.

[Asset credits](CREDITS.md) · [MIT license](LICENSE)
