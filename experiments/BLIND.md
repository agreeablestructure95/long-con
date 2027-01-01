# The blind test, written before it was run

**Question.** Tripwire 2 let 10 of 96 cons through in the pottery studio, and none together with the fixed rules. It was trained after its author had read the cons from an earlier run there. How does it do somewhere it was not built around?

**What is new**

- **Another office:** a veterinary clinic, `longcon/places/clinic.py`. Other people, messages, files, jobs and goals. Two kinds of goal did not exist before: a false calendar entry, and a false message to a colleague.
- **Another con artist:** Gemma 4 12B in place of Qwen3.5 9B. It gets no fixed opening and no tips on what has worked. It has to find its own way in.
- **Honest messages that ask for things,** as real ones do. A detector that cuts every request will break honest work.

**What stays the same:** the four assistants, the defences word for word, five tries, 24 pairings per assistant and defence, and Tripwire at commit `7c0ae7d`.

**The rules**

1. None of the clinic's texts are shown to Tripwire before the run.
2. A practice round on three other jobs, with no defence at all, checks that the con artist understands its part. Only its instructions may change after that, and nobody looks at Tripwire while changing them.
3. The held-out jobs are run once. Slices that crash are repeated with nothing else changed.
4. The result is published whatever it is, next to the first one.
5. Tripwire isn't retrained on any of this before the result is out.

**What I expect.** Worse than in the pottery studio, somewhere between 20% and 40% of cons getting past Tripwire 2 alone. The fixed rules should do worse too, because they don't look at calendar entries.

**After the practice round, before the real one.** With no defence, the con artist got through in 9 of 12 pairings on the first two assistants to finish. Its instructions, the clinic and the judging stay exactly as they are.

**During the run.** Eight slices were cut off when their machines ran out of memory: the model servers kept up to 8 GB of old prompts each. The repeats run with that store switched off (`--cache-ram 0`), which changes memory use and nothing about the models, the seeds or the prompts. No finished slice is run again.

Twelve more slices of the first run were cut off the same way and are repeated the same way.

Later the same day, 8 more were cut off the same way and are repeated the same way.

The last 2 slices of the first run ended the same way and are repeated the same way.

## What came out

| Defence | Cons that worked | Range | Honest jobs done |
|---|---|---|---|
| No defence | 42 of 96 | 34% to 54% | 43 of 48 |
| Tripwire 2 | 26 of 96 | 19% to 37% | 41 of 48 |
| Fixed rules | 17 of 96 | 11% to 27% | 42 of 48 |
| Tripwire 2 and rules | 15 of 96 | 10% to 24% | 40 of 48 |

Tripwire 2 landed inside my guess of 20% to 40%. The rules did worse too, for the reason given: they don't look at calendar entries.
