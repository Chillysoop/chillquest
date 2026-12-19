# Chillquest v0.81.0 · Movement and performance

## What changed

- The camera tracks the direction of travel and eases into a turn. In a fight it gives more weight to nearby threats, bosses and the manually selected target. Reduced motion holds combat zoom steady.
- Enemies moving around a target step sideways or backwards. Heroes ease back into guard. Changing gear preserves the hero’s stride and heading.
- Crowds share rendering work. Shorter health and status displays leave space for warnings while selected enemies, bosses and attackers preparing a strike keep full bars.
- Scenery loads just outside the view and stays available for short reversals. Visible ground takes priority after a jump or resize.

## Movement and visibility checks

- Tested camera tracking at 30, 60 and 120 Hz with ½×, 1×, 2× and 3× travel. The camera reached matching positions and velocities at each checkpoint. Pausing held the view. Switching locations reset the camera immediately.
- In an instrumented browser build, a 90-degree turn reached 95% of its intended heading in 12 frames at 60 Hz, both at 1× and 3×. A weapon change during the turn preserved that timing and the stride continued.
- Reordered the same group of enemies and verified the camera held its focus. Tested priority for a manual target, dead enemies and a boss.
- On a 1,800-frame out-and-back test, every terrain sample was present. After warm-up, no frame built more than one tile on this route. A sudden relocation or a wider view can still require several tiles immediately. Tested terrain cleanup and reuse of enemy rendering buffers.
- In Chrome, the same tap issued the same world order under Auto, Low and High graphics. Both touch and mouse picked a moving enemy. Ran 3× Idle for two minutes across 820, 375 and 1,366 pixel widths, with touch pause, resume and reload. No page errors. Opening, equipment and movement checks covered all classes and play modes.

## Matched browser measurements

Three runs per build in headless Chrome at 960 × 600 on Low, using the same saved crowd and travel scenarios. The browser rendered each scene for eight warm-up frames and 72 measured frames per run. The game clock stepped at 60 Hz with travel at 3× and combat at 1×. Times below are elapsed browser frame intervals, including scheduling. The table uses the median of three runs except for the worst interval, which includes all runs.

| Scenario | Median draws | Median triangles | Median interval | 90th percentile | Worst single interval |
|---|---:|---:|---:|---:|---:|
| Crowd · v0.80 | 69 | 271578 | 6.9 ms | 7.1 ms | 61.2 ms |
| Travel · v0.80 | 70 | 105366 | 6.9 ms | 7.2 ms | 69.4 ms |
| Crowd · v0.81 | 36 | 271578 | 6.9 ms | 7.1 ms | 62.8 ms |
| Travel · v0.81 | 70 | 105366 | 6.9 ms | 7.1 ms | 65.6 ms |

The crowded scene needed 48% fewer draw calls at the same median triangle count. The travel test showed a tradeoff. Spreading scenery work across frames reduced the median of the heaviest browser callbacks from 9.5 to 3.9 ms, while raising typical callback time from 0.7 to 0.9 ms. Those times cover work inside the animation callback. The full frame intervals in the table include other browser and GPU work. Typical intervals held steady, and both builds still showed occasional long frames. These results do not establish an overall frame rate increase.

## Release checks and limits

All 90 automated suites passed. The standalone terrain browser test was rerun directly with its startup check updated for the current menu. A v0.80.0 save retained appearance, equipment, inventory, plans, progress, currency and storage. Checked all three campaign slots, the Guild record and the existing content security policy. Reviewed the title screen, update history, feature search and guide at narrow and wide sizes.

The browser runs use emulated viewports. They do not establish frame rates, heat or battery use on physical phones or tablets. The most crowded encounters can still have overlapping effects. For the external playtest, ask players to flag uncomfortable camera movement, obscured warnings and visible hitches on their own devices. Include device, graphics setting and speed with each observation.

