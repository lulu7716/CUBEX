# CUBEX

CUBEX is an original, colorful 3D arena game designed first for the browser, with a possible future Android/PC build. The first public target is a browser version that can be submitted to Poki for review.

## Creative direction
- Bright, polished, playful science-fiction arenas.
- No blood or graphic imagery. Characters that are tagged out dissolve into harmless glowing cubes, collected by a small helper robot.
- Clearly fictional, toy-like energy effects; no realistic weapon details or sounds.
- Hidden pickups, secret routes, speed boosts, shields, and small map challenges.

## First playable milestone
1. One compact, polished test arena.
2. Third-person or first-person controls chosen after an early browser performance test.
3. One fictional energy-tag mechanic with readable visual feedback.
4. Simple round rules, score, and cube-style respawn/tag-out effect.
5. A few hidden pickups with temporary effects.
6. A complete match loop and browser build that can be tested locally.

## Later milestones
- Additional maps with distinct themes.
- Online multiplayer only after the single-player core is stable and browser networking has been tested.
- Character customization, progression, cosmetics, and leaderboards only after the core is reliable.
- Accessibility, moderation, privacy, and security review before public online release.

## Development approach
The target is a strong, small browser prototype by March 2027, assuming regular work and a working Unity setup. A complete commercial-scale multiplayer game and acceptance by Poki are not guaranteed by that date.

## Technology
- Unity 6, using the Universal 3D/URP template as a starting point.
- Unity Web Build Support for browser exports.
- C# scripts and GitHub for version history and collaboration.
- Poki SDK only when the game is ready for Poki testing and its current integration requirements have been checked.

## Suggested repository layout
- `Assets/` — scenes, scripts, materials, prefabs, audio, and other Unity assets.
- `Packages/` — Unity package manifest and lock file.
- `ProjectSettings/` — project settings.
- `docs/` — design notes, milestones, controls, and testing notes.

## Git hygiene and security
- Keep the Unity project files needed to rebuild the game.
- Do not commit generated folders such as `Library/`, `Temp/`, `Obj/`, `Build/`, or `Logs/`.
- Never commit passwords, private keys, service credentials, or player personal data.
- Use small commits and test locally before merging larger changes.
