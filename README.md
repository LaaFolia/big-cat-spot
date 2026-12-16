# big-cat-spot

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/LaaFolia/big-cat-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/LaaFolia/big-cat-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**BIG CAT: every difference is on the cat. 12 levels, 60 differences, 90 seconds.** Two near-identical pictures sit side by side and one giant original cat fills each panel — there is no scenery to hide in, so all five differences per level are on the cat itself: an ear changes colour, a gold earring or a bigger bow appears, forehead stripes drop from three to two, an eye changes colour or its pupil shrinks, whiskers vanish or droop, the nose turns into a purple heart, a fang or tongue pops out, blush and freckles come and go, the collar and bell swap, the belly patch turns heart-shaped, a toe bean goes missing, the tail tip changes. Twelve cats escalate from Marmalade through Midnight, Bubblegum and Minty to the crowned King Cat, each with its own fur, backdrop pattern and five rotating differences, while click tolerance tightens level by level. Found differences get thick green ring markers with check badges on both pictures, particle bursts, a big FOUND callout and combo scoring; wrong clicks cost a heart, 5 seconds and the combo; three hints per level pulse a golden dashed ring and name the body part to check. The one-line HUD always shows level, found count, how many are LEFT, the 90-second timer with its bar, and score; hearts, progress pips and the hint button sit in the footer. Level-clear and victory banners stay small so the cats remain on screen. Everything is drawn procedurally on canvas with both panels animating in sync (breathing bob, blinking, tail sway) so motion never fakes a difference, and all sound is synthesized with WebAudio — meows, combo chimes, buzzes, countdown ticks, fanfares and a soft purr. No libraries, no network requests, runs offline from static files. Controls: click a difference on either cat; H hint, P pause, M mute, R restart, Enter next level, arrow keys change level.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
# dossier build: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=makefun&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
