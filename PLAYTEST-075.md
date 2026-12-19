# Chillquest v0.75.0 · Hardcore

## Rules

Finish the entire campaign on Hard to unlock Hardcore for new campaigns in this browser. The win remains in the Heroes’ Guild after deleting the campaign slot. Changing difficulty during a regular campaign disqualifies that run. Changing play style or retrying a defeat on Hard is allowed.

Hardcore uses Hard combat, progression and rewards. Your party has one life. Retreats are safe and a surviving companion can keep fighting. When the whole party falls, the campaign ends permanently, including during Idle catch-up and free exploration. Any victory earned earlier stays in the Guild. Saved games retains a read-only result until you delete the slot. You can pause, save and resume a living Hardcore party. Difficulty changes, copies and backup transfers are disabled.

## Test findings

- A full simulated Hard campaign unlocked Hardcore in the browser. The unlock survived deleting the winning slot and reloading. Partial campaigns, lower difficulties, switching away and back, and raising the difficulty after completion did not qualify.
- A matched pair of full Idle simulations on Hard and Hardcore finished with identical progress logs, completion times, levels and kill totals. Both parties survived. This comparison checks parity on one seed and build. It does not predict how often players will win.
- Controlled lethal encounters ended Hardcore runs in Idle, Chill and Active. Ordinary Hard campaigns could still retry. Verified party survival with one hero standing, permanent defeat when both fell, catch-up stopping, read-only results after a reload, and retention of a prior Guild victory after a postgame defeat.
- Browser checks covered phone and desktop layouts, campaign setup, difficulty restrictions, results, save slots, previous versions and the Guild. The Active tests used scripted inputs and encounters. No physical mobile device or full manual campaign was tested.

## Existing campaigns

Older versions did not store difficulty history. For a completed legacy campaign, the game uses the difficulty still saved with the campaign. A Guild entry without its original save cannot establish a past Hard win. A saved Hard campaign in progress can qualify by staying on Hard. As with other local saves, the unlock belongs to the browser profile and site where it was earned. Clearing site data removes it.
