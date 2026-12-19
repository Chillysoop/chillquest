# Chillquest v0.69.0 · Release C movement

## Measured response

These figures use a fixed 60 Hz frame interval. Start measures time from rest to 95% of cruising speed. Stop measures the decrease from 95% to 5% on approach to a pin. Turn measures the time to cover 95% of a 90° change in rendered heading. Timings are rounded to the nearest frame.

| Playback | Rendered start | Rendered stop | Turn |
| --- | ---: | ---: | ---: |
| 1× | 0.23 s | 0.18 s | 0.20 s |
| 3× | 0.22 s | 0.17 s | 0.20 s |

The first frame of a 90° turn covered about 21°. Both 1× and 3× took 12 frames to cover 95% of the turn. A short turn across the angle boundary followed the shorter arc. The simulation uses the existing travel speeds and eases into a walk and out of it at planned destinations. The presentation clock uses elapsed screen time for ordinary turns. Combat actions and forced movement retain their own timing.

## What changed and how it was checked

- **Walking and braking.** Sampled simulated and rendered positions at 30, 60 and 120 Hz, with half, normal, double and triple speed. Verified a gradual start, braking and the exact ordered endpoint. Checked an interrupted journey through save and resume. Temporary walking velocity resets on load.
- **Town movement.** The previous build reset the walking animation on every sampled moving frame in town. The new clock includes time spent walking in settlements. Verified advancing strides and foot contacts at 1× and 3×. Tested entering and revisiting towns, switching destinations, and crossing street junctions.
- **Cornering.** Tested a clear turn and a corner blocked by an obstacle. Verified terrain clearance along a longer route, including the original destination. Town paths retain all named junctions. The camera lead follows measured motion and diminishes as the hero stops.
- **Framing.** Checked controlled browser frames on desktop and a narrow portrait viewport. Adjusted portrait framing to keep the travelling hero clear of the right-hand controls. Rechecked HUD taps, character selection in the world and ground orders.
- **Compatibility.** Loaded v0.68.1 saves in all three slots, checked the Guild record and compared single-file security directives. Reviewed public wording and tested the Roadmap at 320, 390, 820 and 1366 pixels.

## Limitations

Movement changes affect encounter timing. A route can unfold differently with the same seed. In the original automated sample, all nine campaigns reached every settlement. Additional campaigns confirmed that a settlement can still be missed. The regression suite retains those original nine and adds a tenth case for a missed settlement.

The browser checks used desktop Chrome, simulated frame intervals and touch emulation. They measure response over time. Sustained hardware frame rates remain unverified. No physical phone or tablet testing was performed.
