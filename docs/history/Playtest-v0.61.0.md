# Chillquest v0.61.0 · Internal verification

## Scope

Presentation only. Stride timing, turning and foot contact, landing poses, weather, vegetation, water, the ambient mix and transitions between existing score recordings. No changes to experience, navigation, enemies, items or save format. Music uses the existing game arrangements of Corelli’s Op. 5 No. 12, published in Rome in 1700. No music asset was replaced.

## Checks

- Compared saved v0.60.1 fights with the current simulation for every class over 4,000 fixed steps per class with identical seeds. Sampling movement and sound produced matching serialized states.
- Replayed travel at 20, 30, 60 and 120 frames per second in the deterministic movement test. Compared interpolated contact positions, sides and timestamps. Verified stopping, lateral movement, forced movement, duplicate frame reads and resets.
- Exercised the Web Audio scheduler using real clip decoding and deterministic mixer tests. Covered priority changes, release after a boss, rapid switches, unavailable clips, retry, dialogue ducking, muted ambience, hidden tabs and old loop disposal.
- Used browser checks for movement during weather, surface changes, pausing, equipment visibility, narrow layouts, combat feedback, settings, menu search and version history. Corrected reflections and rain rings drawn over bridge decking. The route sample used 79 draw calls at both tested detail settings. These measurements use software WebGL.
- The browser test checks source playback and the automated mixer tests check gain changes. No physical iPad test, speaker listening session or native GPU performance measurement.

## Next

Keep the endgame pass focused on long-term build choices and the distinction between campaign completion and postgame progression. Retain the broad playtest after it.
