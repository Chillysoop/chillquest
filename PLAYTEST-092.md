# Chillquest v0.92.0 · Release checks

The largest postgame snapshot contained a suspended exploration history under a contract. The earlier route packing covered the current map only. Equipment rolls, fog, inactive districts and town records also contributed. The log was already capped. Active and suspended paths now share packing, visited coordinates use differences, and large slots use lossless compression with a checksum. Existing keys, v3 saves, Guild data, downloadable backup format and script policy remain supported.

| Ranger Idle sample | Previous JSON, UTF-8 bytes | New localStorage, UTF-16 bytes | New JSON, UTF-8 bytes |
|---|---:|---:|---:|
| Second chapter start | 100,763 | 24,768 | 36,236 |
| Act I completion | 306,587 | 75,614 | 111,040 |
| Active postgame contract | 538,258 | 97,744 | 143,764 |

Numbers vary slightly with timestamps. This is a target for representative saves. Player-owned gear remains uncapped and no items are deleted to enforce a byte limit. Compression still runs on the main thread. The largest sample took about 18 ms to serialize and compress in Node on this machine.

Loaded all three older snapshots into separate slots, compared the full restored game state after saving, checked Unicode and rejected a damaged record. Continued through five more postgame payouts from the saved contract, and verified Off did not start a new contract. During this test the first version of the postgame routing change proved too narrow. It only applied on a campaign road already closed in free exploration. The correction is included here. Earlier successful payouts came from routine town stops.

A failed write leaves a persistent warning. Backup restrictions for Hardcore still apply. A temporary session with no writable slot is identified separately.

