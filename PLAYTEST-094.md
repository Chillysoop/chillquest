# Chillquest v0.94.0 · Campaign and save checks

## Verified on the release build

- Resumed a v0.93 campaign and checked all three slots, Guild history, character appearance, equipment, inventory, currency and town storage. The single-file build retained its content security policy.
- Tested travel before and after victory, return portals, mapped terrain, local quests, shop stock, shared progress and Idle resuming the campaign. Earlier chapters can be revisited when the game recorded the crossing in this version. Older saves cannot recover maps that were already discarded.
- Completed the current campaign and continued into postgame in automated Idle runs with each class. The regression suite covered travel, settlements, progression, difficulty, Hardcore, Ascension and postgame play.
- Tested the menu, updates, feature search, history and guide at phone, tablet and desktop browser widths. No physical iPad test.

## Local storage stress test

The test used three campaigns with twelve chapter-sized maps and 1,500 stored items apiece, plus fifty Guild records. The active checkpoints and Guild together used approximately 356 KB in localStorage, counting two bytes per character. Archived maps and item records used additional space in IndexedDB. This test simulated future save growth. It did not simulate forty hours of new content.

Verified reload, map changes, item order and locks, deletion of a single slot, and regular campaign backup transfer to a clean browser with IndexedDB blocked. Tested that a temporarily inaccessible archive stays protected. Backups depend on the game having access to the entire save when exported.

## Before a longer campaign ships

Repeat with real extended campaign data, nearly full devices, and physical phones and tablets. Check interrupted writes and profile recovery across multiple browser engines. Clearing site data still clears local progress. Keep a downloaded campaign backup before changing browsers or devices.
