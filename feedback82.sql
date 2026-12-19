CREATE TABLE playtest_feedback (
  request_id TEXT PRIMARY KEY NOT NULL,
  day TEXT NOT NULL DEFAULT (date('now')),
  version TEXT NOT NULL,
  mode TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  device TEXT NOT NULL,
  stage TEXT NOT NULL,
  speed TEXT NOT NULL,
  graphics TEXT NOT NULL,
  camera TEXT NOT NULL,
  pace TEXT NOT NULL,
  challenge TEXT NOT NULL,
  motion TEXT NOT NULL,
  enjoyment TEXT NOT NULL,
  note TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX playtest_day ON playtest_feedback(day);
