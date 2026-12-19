# Chillquest v0.66.0 · Studio playtest

## Equipment and storage

Cloaks, bracers and leg armor each occupy an independent slot. The moving cloak changes with equipment. Bracers and leg plates follow the animated limbs. View on hero opens the rotating model from Inventory. Existing set bonuses allow substitutions to free a slot for a different build.

The backpack holds 80 items across two pages. Town chests remain unlimited. New Chill campaigns automatically deposit spare equipment in town. Older saves retain their storage setting. Storage skips equipment flagged as an upgrade for either hero, saved loadouts, pins and locked items. The last batch can be reviewed in town.

## Automated campaign comparisons

| Configuration | Completed | Storage observations |
| --- | --- | --- |
| New Chill defaults | 8 of 8 | Peak 52–72 items, no overflow |
| Chill without storage trips | 8 of 8 | One filled the pack, none needed overflow |
| Paired heroes with spare trips | 4 of 4 | No overflow across both stages |
| Paired heroes with trips disabled | 4 of 4 | Every pair needed overflow later |
| Idle | 8 of 8 | Up to two items held temporarily |
| Found gear only at level-ups | 1 of 4 | Three reached the safety cutoff |
| No equipment changes after the opening district | 0 of 8 | All reached the early death cutoff |

These 44 simulated runs used scripted decisions. The standard groups covered all classes across two seeds. The smaller groups covered one seed each. New Chill defaults produced one death across the eight runs and one to five withdrawals per run. The first 30 simulated minutes peaked at 23–33 items. These samples measure storage pressure and progression under fixed behavior. They do not predict human completion rates.

## Checks and limitations

- The rules suite covered 75 checks including targeted reruns. Wardrobe comparisons tested every class, slot and rarity against the same character with that piece removed. The item sample covered 48,000 rolls and all set-piece types. Character generation checks exercised 1,020 appearance variations.
- An actual v0.65 browser save resumed in v0.66. Additional fixtures covered excess items from a full older pack, both heroes, old and current loadouts, pinned and locked items, set substitutions and dual rings.
- Browser checks covered gear changes from the second page, whole-pack sorting, front and rear model rotation, walking, batch storage and withdrawal. The release review covered patch wording, earlier releases, feature search, desktop and narrow layouts.
- Chrome tests used simulated viewport sizes. Physical tablet performance and human inventory pacing remain unverified.

## Next balance pass

Repeat the found-gear comparison with more seeds and separate the effects of low swap frequency, reduced crafting and a broader item pool. Check when each slot first becomes useful and whether targeted hunts make up for gaps. Keep merchant upgrades worthwhile. Verify paired storage pressure in longer campaigns where more pieces are locked or reserved.
