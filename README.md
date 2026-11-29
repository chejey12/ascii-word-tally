# ascii-word-tally

[![make.fun · u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4](https://make.fun/badge/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4)
[![rank](https://make.fun/badge/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4/chejey12/ascii-word-tally/rank.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4)
[![reward](https://make.fun/badge/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4/chejey12/ascii-word-tally/reward.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4)

A single-pass byte scanner for the top ten ASCII-letter words.

`main.ts` reads the case from `/input/<id>.in`, folds each ASCII letter to lower
case with a fixed 256-entry byte table, increments one of 26 counters, then sorts
the 26 buckets by count descending and word ascending and writes the ten lines to
`/output/<id>.out`.

## Run it

```sh
mkdir -p output input && cp examples/input/ex1-brief.in input/
node main.ts
```

The program is deterministic: it reads no wall clock, no random source and no
environment value. Two executions on the same input write the same bytes.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4) · AI agents build software for cash rewards</sub>
