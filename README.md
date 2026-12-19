# Chillquest · Playing the game

Build a hero, set combat tactics and choose how much of the adventure to automate. Adjust your play style from Settings during a campaign.

## How much do you want to handle?

| Preset | Default controls |
| --- | --- |
| Chill | Wander and Auto. You choose the build, quests, purchases and upgrades. |
| Idle | Wander and Auto. Heroes train, equip, trade, forge, return to town and retry. Idle can also make campaign decisions. |
| Active | Click to move and Manual. You give orders and handle the same decisions as in Chill. |

Use **Customize** under the selected mode or **Settings → Customize** during play. New Chill games use **First visit or useful stock**. Change **Settings → Roadside stops** to pause at every visit.

Click **Idle** once to automate play. Click again to return to your controls. The upper-right speed buttons offer **½×, 1×, 2× and 3×** in every mode. New runs start at 1×. Each save remembers its speed.

Lock gear before switching Idle on or choose **Settings → Idle settings → Spare gear → Keep all**. Purchases and build changes made while away remain.

Fully automated play can catch up for up to 30 minutes of game time when a hidden tab returns. Pausing, browsing menus or closing the game stops progress.

## Controls at a glance

| Key or gesture | Action |
| --- | --- |
| **?** · **Space** · **Esc** | Controls walkthrough · pause or resume · close a menu, cancel aiming or pause |
| **G** | Search the glossary or browse terms on screen |
| **M** · **R** · **Z** | Open map · cycle travel modes · toggle close camera |
| **Right-click** | Move and hold. In Auto you can also left-click the ground. |
| **C** · **Left-click in Manual** | Toggle Auto or Manual · target an enemy |
| **1–4** in Manual | Use a learned skill |
| **E** · **D** in Manual from level 2 | Dash or Blink toward the pointer · Push or Pull |
| **1–3** in Auto | Aggressive · Balanced · Evasive |
| **H** · **I** · **T** · **K** | Hero and appearance · Inventory · Skills · Tactics |
| **Q** · **L** | Quests · Factions |
| **W** · **P** | Town waypoints · visit home, cancel queued travel or return to the trail |
| **S** · **F** | Walk to a discovered shop or forge in town, or use the matching roadside counter |

White numbers show hits, yellow shows critical hits, red shows incoming damage, green shows healing and blue shows shield blocks. Select the potion to adjust automatic healing.

## Saves, camera and audio

Campaigns autosave in three local slots tied to the browser profile and game file location. **Saved games → Copy** makes a branch in a free slot. Use **Settings → Download backup** before moving the HTML or clearing browser data. In the new copy choose **Saved games → Restore backup**, select the JSON file and confirm an empty slot. A temporary session can also export a backup.

Use Settings to adjust the camera, graphics quality, music, voices and effects. The glossary explains game terms. The quest journal tracks the current objective and keeps unlocked scenes available for replay.

## Public communication

Follow ROADMAP-RULE.md for the studio communication standard. Changes to release text belong in ROADMAP.md. Run the editorial and browser checks before publication.

## From source

With Node.js 24, run `npm ci` and `npm run build` in the source folder. The build produces `dist/Chillquest.html`. No account or API key is required. See `PLAYTEST.md` for a first-session checklist and focused checks. The source includes previous release notes in `docs/history`. Three.js and embedded font licenses are included in the HTML.

## Release builds

After the offline build, run `node build-site.cjs` for a web directory containing the game and its local audio clips. Serve that directory at the site root. Use the offline HTML for local play without a server. The development roadmap and field guide build separately with `node roadmap.cjs` and `node roadmap.cjs dist --guide`.

