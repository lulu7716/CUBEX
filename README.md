# CUBEX

CUBEX is an original, colorful 3D multiplayer arena shooter prototype inspired by the pace of competitive arena games. It is not a copy of Fortnite or Roblox Rivals.

## Creative direction
- Stylized, polished 3D worlds with a bright and playful science-fiction look.
- No blood or graphic violence. A player who is eliminated breaks into harmless glowing cubes and is collected by a small helper robot.
- Friendly-looking fictional blasters, readable colorful effects, and playful sound design.
- Hidden pickups, secret routes, and small map challenges to reward exploration.

## First playable milestone
The first milestone is deliberately focused:
1. One polished test arena.
2. First-person movement and camera.
3. One fictional blaster with clear visual feedback.
4. Simple match rules and harmless cube-style elimination.
5. A few hidden pickups with temporary effects.
6. Local testing and performance checks.

## Later milestones
- Additional maps with distinct themes.
- Online matchmaking and team modes, after the core gameplay is stable.
- Character customization, progression, cosmetics, and leaderboards.
- Accessibility, moderation, privacy, and security review before public online release.

## Development approach
The target is a small, playable prototype in roughly 2–3 months, depending on available time, hardware, learning curve, and online-service setup. This is a target, not a guarantee of a complete commercial-scale game.

Unreal Engine 5 is the proposed engine. The actual Unreal project and its assets must be created and tested in Unreal Editor on the development PC; this repository stores project source, documentation, and configuration.

## Suggested repository layout
- `Docs/` — design notes, milestones, controls, and testing notes.
- `Config/` — project configuration once the Unreal project is created.
- `Content/` — Unreal assets (maps, materials, meshes, sounds, animations).
- `Source/` — C++ gameplay code if the project uses C++.
- `Plugins/` — only required, reviewed plugins.

## Important
Do not commit generated Unreal folders such as `Binaries/`, `DerivedDataCache/`, `Intermediate/`, or `Saved/`. Do not commit passwords, private keys, service credentials, or player personal data.
