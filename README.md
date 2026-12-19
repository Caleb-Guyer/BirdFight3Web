# Bird Fight 3 Web

[Play Eagle vs. Penguin on Battlefield](https://caleb-guyer.github.io/BirdFight3Web/)

A browser port of one matchup from [Bird Fight 3](https://github.com/Caleb-Guyer/BirdFight3). Choose a CPU difficulty or select Player 2 for a shared-keyboard match. Press Enter or select Fight. Each side starts with three stocks. A higher damage percentage means more knockback. Ring out your rival to take a stock. At 2:30, more stocks wins, followed by lower damage. A tie triggers sudden death.

| Action | Eagle | Penguin |
| --- | --- | --- |
| Move or double-tap to dash | A / D | Left / Right |
| Jump or double jump | W | Up |
| Shield or fast fall | S | Down |
| Attack | Space | Enter |
| Special | Shift | / |
| Grab and throw | R | Backspace |

Press Esc or P to pause. Down and jump together drop through a perch. Hold a direction while attacking for a stronger charged strike. Grab beats shield. Time a shield just before impact to parry.

| Special | Eagle | Penguin |
| --- | --- | --- |
| Neutral | Egg Volley | Belly Slide |
| Side | Talon Rush | Iceberg |
| Up | Skyrise | Rocket Flop |
| Down | Heavenfall | Snow Fort |

Hold Special to charge Eagle’s eggs or rush and Penguin’s slide. Up + Special can save a fall. Try Iceberg next to a Snow Fort. When the gold meter fills, Special activates Sky Sovereign or Absolute Zero Fortress.

## Scope

This standalone JavaScript and Canvas edition uses the desktop geometry, default keyboard layout, shipped fighter stats, original animated artwork and Battlefield audio. The fixed 60 Hz simulation is independent of rendering. The browser combat, camera, AI, timings and effects are adaptations. Desktop saves and replays are separate. Items, online play, controllers, campaigns and the rest of the roster are outside this initial match.

## Development

Use Node.js 22 or newer. Run `npm start` and open [the local site](http://127.0.0.1:8080/BirdFight3Web/). No installation or compilation is needed for gameplay. Run `npm test` for the in-memory simulation suite. The GitHub Actions workflow runs browser checks on an isolated headless Linux runner before deploying static assets from main to GitHub Pages.

[Asset credits](CREDITS.md) · [MIT license](LICENSE)
