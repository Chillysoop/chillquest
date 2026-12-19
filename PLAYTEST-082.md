# Chillquest v0.82.0 · External playtest

## Studio brief

Find out when players want to intervene, when they lose interest and where combat or camera movement makes play hard to follow. This release holds gameplay balance constant. Automated checks cover readiness. They cannot measure enjoyment or substitute for human feedback.

## Running the test

Use the public game at https://chillquest.chillysoop.chatgpt.site/ and the accompanying Discord invitation. Ask for an uncoached first session. Invite short sessions and early exits as well as longer play. Returning players can use a later save. Ask whether a problem repeats when a player returns to the same activity.

Start with a mix of Idle, Chill and Active players across Easy, Medium and Hard. Look for at least two independent impressions per combination before comparing groups. Invite more people where coverage is thin, particularly touch users. Keep Hardcore and customized setups separate when reviewing difficulty. Ask players who changed settings mid-session to describe that in their note. No player needs to try every combination.

- **Pacing** · Where did the player wait longer than they wanted, feel rushed or lose the next objective?
- **Challenge** · When did an equipment or tactics choice matter? Did a change feel necessary, optional or unclear?
- **Comfort** · Could the player follow a turn, crowd or incoming attack? For an issue, ask which device, camera, speed and graphics settings were in use.
- **Enjoyment** · What made the player keep going or put the game down? Accept an early exit as useful feedback.

## Handling responses

The title screen and Settings lead to an optional feedback form. Only an explicit send submits the listed settings, ratings and comment. The hosted form records the game version, submission day and a random retry key per submitted response. No campaign, player name, account, device ID or movement history is included automatically. Free text can contain identifying information. Keep raw notes private. The public interface cannot list responses. Copying feedback is a separate manual handoff, including in the offline build.

Use the original Site’s private database viewer for the playtest_feedback table. Exclude the unrated note marked [STUDIO QA 082] before counting responses. Keep feedback received by message separate and check for duplicate copies. Count responses, not unique players. Record denominators per question. Leave unanswered fields out of the corresponding calculation. Compare pace and difficulty by mode, difficulty and part of the campaign. Check motion against device class, speed and camera. Treat settings as editable self-reports. Summarize common themes without quoting identifying details or story content.

Prioritize reproducible blockers and save risks immediately. Reproduce repeated friction on the reported configuration before changing balance. Compare independent comments with campaign checks and mark isolated preferences separately. The next review should list the evidence, proposed fix, test required and gaps for each issue.

## Engineering verification

Tested simulated sessions in Chrome at 320, 375, 820 and 1,366 pixels. Covered all three play styles, first visit, editable settings, closing with Escape, text input isolation, empty answers, lost confirmation and retry, copy fallback, saved slot preservation, Guild and CSP compatibility. Verified field limits, same-origin submission and retry handling in a local SQLite database with the hosted handler. Local test entries do not represent player feedback.

The live public build matched the tested game scripts and styles. A clean browser reached the public game without sign-in. The live form confirmed a single explicitly marked, unrated studio delivery check. Verified that record in the private table. A public read request was rejected. At verification there were zero external responses.

Physical device performance, independent player reactions and campaign pacing remain open. No invitation was sent as part of the automated tests.
