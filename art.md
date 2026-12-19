# Chillquest artwork

## Shared illustration brief

The illustrated world uses angular silhouettes, layered cut-paper shapes, carved hatching, printed paper grain and blue-black shadows. Use warm ochre and vermilion against deep teal and indigo. Keep major silhouettes legible at small sizes. Leave room around the title, the selectable heroes and action buttons. Keep lettering and controls in the interface.

The built-in image tool produced original artwork for this release. The hero sheets in assets/folk0.png, folk1.png and folk2.png contain four portraits each. The top row is the Lion Vanguard and Owl Arcanist. The bottom row is the Fox Ranger and Wolf Reaver. Each row follows the same order across the three identities. The HUD, hero menu, setup, regroup screen and save library share these illustrations.

The title looks over the river at sunset from a fox ranger’s camp. The ruined moon court frames character selection and customization. The two chapter endings show the relit beacon and the lanterns of the Hollow Marches. The sources are assets/sunset.png, court.png and endings.png. The build embeds WebP versions. The title and court have an independent layer of procedural light, river reflections and sparks. Reduced motion leaves the paintings still.

## Playable heroes

The creator and field use the same Three.js rig. Curved locks, layered feathers, tapered muzzles, stitched cloth and separate blinking eyes carry the portraits into the world. Vertex colors, stepped light, dark contours and fine hatching follow each moving part. A preset for every class and identity supplies a starting look. Each hero keeps their own changes for each class.

The equipment model is assembled on the rig from the item slot, weapon form, materials, quality, socket, upgrades and rolled appearance. Named sets and boss treasures have signature palettes. Materials and attachments can repeat across drops. A covered layer is still stored and returns when its covering gear is removed. The interface keeps its pixel icons.

## Icon sheet

Use case: stylized-concept. Asset type: a square transparent game sprite sheet with exactly SIXTEEN separate fantasy pixel art item icons in a strict invisible 4 column by 4 row grid. The canvas will be split into 16 equal-sized square cells. Each object fits in the center of its quarter-width quarter-height cell at 74 percent of cell width or height, with generous empty breathing room between adjacent objects. Classic 32x32 pixel art RPG style with hard square pixel clusters, chunky bold dark-purple outline around every item, strong boxy shapes and cartoonishly beautiful, legible saturated colors with crisp near-white pixel highlights, 4 tones per hue. Pure transparent background, no frames, no slots, no borders or grid lines, no platforms, NO TEXT, no shadows. Visually separate each item. 
Top row left to right: a rolled-open tan parchment treasure map with tiny red X, a golden-brown leather backpack with shiny gold buckle, a bluish steel blacksmith anvil with brown hammer, a tiny red and cream striped merchant tent with wood counter.
Second row left to right: a pair of crossed silver knight swords, a royal blue kite shield with gold rim and gold cross, a leather winged boot with white feather wing, a shiny red healing potion in a round glass flask with cork.
Third row left to right: a single shiny gold coin, a cluster of glowing purple amethyst crystals, a silver knight chest armor with gold trim, a gold ring with a big blue gemstone.
Bottom row left to right: a heroic silver longsword with gold hilt on diagonal, a golden blazing orange fireball streaking diagonally upward, a green oak leaf with bright sparkles, a cyan lightning bolt with blue electric sparks.
Keep the entire layout precisely aligned, FOUR rows and FOUR columns only, isolated icons on transparency. All 16 equally weighted, equal cells.

## Mobility icons

The four action icons for Dash, Blink, Push and Pull are drawn from pixel patterns in equipment-art.cjs. The game renders telegraphs, chains, trails, landing rings and reactions in the world overlay.

## Treasure and combat media

The adaptive score arranges the opening Adagio from Arcangelo Corelli’s *La Follia*, Op. 5 No. 12 (Rome, 1700). The twelve recordings in `assets/folia` share a 64-second loop. Travel, towns and dungeons have separate arrangements in both chapters. Vault plays during dungeon exploration. Battle accompanies ordinary fights, and Guardian takes priority for bosses, captains and named rivals. The mixer in `src/sound.js` fades between arrangements on a shared clock. To rebuild the recordings, run `node bake-folia.cjs` with FFmpeg available.

ElevenLabs supplied eight sound effects in `assets/chill`. The mixer also synthesizes interface sounds, foley and separate ambient sound for wilderness, towns and dungeons. The standalone build embeds the music and effects for local playback.

Sprite Fusion generated the treasure chest and its twelve-frame animation. The journal uses `animate.png` and respects reduced motion. The [Fire](https://www.spritefusion.com/pixel-art-vfx/fire), [Bubbles](https://www.spritefusion.com/pixel-art-vfx/bubbles), [Lightning](https://www.spritefusion.com/pixel-art-vfx/lightning), [Impact](https://www.spritefusion.com/pixel-art-vfx/impact) and [Sparkle](https://www.spritefusion.com/pixel-art-vfx/sparkle) recipes in `src/spritefusion` are distributed with their MIT notice. `npm run bake:vfx` renders each recipe into a color sheet and an additive light sheet. The build embeds the frames, recordings and license in the game.

