# Picture guides and Gentle Practice, 23 December 2026 (v1.5.0)

**The defect the last audit missed.** Many games shared a borrowed or generic
how-to picture, and the picture sat behind a disclosure. A new player had to read.

**What changed.** Every game has its own two pictures: what you see, then what
you do. They stand open above Start. Gentle Practice is new: six activities for
people recovering from a stroke, in English, Thai and Chinese.

**Guards.**

- `js/gamePreviews.test.mjs`: two panels per game, none blank, shared or wordy.
- `scripts/cabinet-browser.mjs`: picture and Start share the first screen.
- `scripts/gentle-browser.mjs`: plays all six activities in three languages.
- `js/games/gentlePractice.test.mjs`: the practice room is never dealt at random.

**What the evidence says.** The 2021 Cochrane review of rehabilitation for
spatial neglect ([PMC8247630](https://pmc.ncbi.nlm.nih.gov/articles/PMC8247630/))
does not establish that such training works. The room says so.

**Not verified.** No fluent reader has checked the Thai or Chinese. No therapist
and no person recovering from a stroke has tried it.

**Independent review.** It returned REVISE with 24 findings. The serious ones: a
double tap answered the next screen, visits were logged although the page said
nobody sees them, and about ten pictures taught a wrong rule or gave away an
answer. All were fixed except one: the capital-city picture still uses a real
question, because every real capital is one. The double-tap and privacy faults
now have checks in `scripts/gentle-browser.mjs`; the double-tap check was seen
to fail with the guard removed. The fixes themselves had no second review.
