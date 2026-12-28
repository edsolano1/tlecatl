# Tlecatl, the Spellfire Grimoire

An animated, game like companion character sheet for Tlecatl (Tiefling, Spellfire Sorcerer 3, Acolyte of the Twin Gods). One HTML file, no server, saves in the browser. The long term goal is a template any player can fill with their own character.

Live: https://edsolano1.github.io/tlecatl/grimoire/ (GitHub Pages, main branch, about 80 seconds after a push).
Only `grimoire/` is being worked on. `a/`, `b/`, `forge/` and the root `index.html` are older versions kept for reference.

## Where things are

| Path | What it is |
| --- | --- |
| `source/app.js` | All behavior and character data. Readable. Edit this. |
| `source/page.html` | Markup and CSS. Edit this. |
| `source/data/*.js` | Embedded art, one huge line per file. Never print these, they are up to 4 MB. Two files there are readable: `spellbook.js`, the spells he can learn, and `hit_art.js`, what each damage type does to the heart. |
| `grimoire/index.html` | Built output, 6.8 MB. Never edit or print it. |
| `emblems/generate.py` | Rebuilds the 18 skill emblems into `source/`. |
| `emblems/items/` | Draws the pelt and the straw doll into `source/data/item_art.js`. |
| `emblems/tracing/` | How Persuasion, Sleight of Hand and Athletics were traced. Reference only, the source frames are not in the repo. |
| `tests/` | Browser tests (Python and Playwright). |
| `docs/OPEN_ITEMS.md` | What is left, pinned or waiting on Eddie. Read it before starting. |

## Build and test

```
python3 tools/build.py            # source/ to grimoire/index.html, stops on a syntax error
npm install                       # once: local fonts and three.js for the tests
python3 tests/behavior.py         # 300 or so checks, BAD must be 0. Name parts to run only those
python3 tests/consistency.py      # every word and icon follows the one look, BAD must be 0
python3 tests/cards.py            # every spell card fits, also at level 9 and on a phone, no BAD lines
python3 tests/popups.py           # ability and skill popups stay on screen
python3 tests/still.py            # nothing loops until a spell or skill is open, BAD must be 0
python3 tests/reduced_motion.py   # nothing loops with reduced motion on
python3 tests/shots.py TAG        # screenshots of every tab at three widths, saved in .test/
```

Always build before testing. Look at the screenshots, not only the numbers. `behavior.py` is best run in groups of three windows, each under a minute: `cards tips items gear widths`, `rolls picks saving hints` and `states fits`, then `turn`, `ddb battle strips` and `hits keys touch`, then `level`, `book` and `sync`, then `tray finds calm`, `phone`, `outside` and `strikes`. Run it apart from the other suites, since a busy computer makes its timing checks miss.

## Running on Eddie's computer (Windows)

This project is worked on in a local chat on his home desktop, not in a cloud session. A cloud session can't see his browser or anything he is signed in to.

First time setup:

1. If the project isn't there yet: `git clone https://github.com/edsolano1/tlecatl`, then work inside the `tlecatl` folder.
2. Check for `git`, `node` and Python 3. On Windows, Python is usually `python` or `py`, not `python3`. Install what is missing, and tell him in plain words first.
3. For the tests: `npm install`, `python -m pip install playwright`, `python -m playwright install chromium`.
4. Run `python tools/build.py`, then `git status`. A clean status means the setup is right, because the build should match what is already live.

Every update:

1. Edit in `source/`, build, test, look at the screenshots.
2. Commit straight to `main` and push. The site only changes from `main`, so work left on another branch never reaches it.
3. Commits must use his GitHub private address, or GitHub refuses the push: `git config user.name "Eddie Solano"` and `git config user.email "313591051+edsolano1@users.noreply.github.com"`.
4. Give him one sheet link only: the live page. He uses the sheet outside Claude (December 27, 2026). The older copy inside Claude ("Tlecatl · The Spellfire Grimoire") is not updated or linked anymore. Leave it alone, and never write to its saved data.
5. Wait about 80 seconds, then show him in the browser pane inside Claude with the red box, and give him the link.

Line endings are set in `.gitattributes`. Always read and write files as UTF-8.

## Working with Eddie

* He is not a coder. Explain in plain words, lead with the result, and give the best option instead of a menu.
* After every update give him the live link with a fresh `?v=` number.
* Show each change in the browser pane inside Claude: scroll to it and draw a red box around it. Don't open his Chrome for this (he asked on December 26, 2026). Chrome is only for D&D Beyond, where he is signed in.
* He learns by seeing. Show finished looking work, then tweak.
* He uses the live page, not the copy inside Claude. It saves on each device, so his phone and computer do not match by themselves. Copy sheet and Paste sheet move it. His group rolls on Roll20. A review page is only for trying changes, so call it that and never "a sheet".
* His character lives on D&D Beyond (My Characters, Tlecatl). Look it up there in his home desktop Chrome, where he is signed in, before asking him about it. Look only. Never change anything there, and stay clear of the delete buttons in the item panels.
* He usually talks by voice, so odd words are transcription slips. Read for what he meant.
* Say plainly when something can't be done well, before trying it.

## Rules for the sheet

* Official D&D names and labels never change. Standard rules wording in tooltips.
* No dashes or hyphens in new visible text.
* The Empower decision stays blocking, as in Baldur's Gate 3: Empower or Keep this roll. He taps which dice to reroll, and dice below average start picked.
* **Nothing rolls on the first tap** (he asked on December 26, 2026). A tap picks or explains, and only a button that says Roll, Cast or Attack throws dice or spends anything. `tests/behavior.py tray` taps every tile once to prove it.
* The dice roll is the heart of it. Never hide the 3D dice or cover them before they can be read.
* **One look everywhere** (he asked on December 26, 2026). Three fonts: Cinzel for names, titles and the big red Cast, Attack and End Turn. Alegreya Sans for every number, label, button and fact. Spectral italic only for quiet descriptions. Text sizes 12 14 16 18 22 28 40, weights 400 and 700, no extra letter spacing, no all capitals. Icons 12 16 20 24 32 40. Gaps 4 8 12 16 24. Anything new uses these, and `tests/consistency.py` fails when something doesn't.
* Rules facts get checked against a source, not memory. Retrieve is real (Obojima: Tales from the Tall Grass). Spellfire Burst is once per turn, when a Sorcery Point is spent as part of a Magic action or Bonus Action.
* Skill emblems are one ivory color on enamel, and never spill past the ring. No hand drawn fingers or figures: trace from real references.
* **One thing at a time** (he asked on December 27, 2026). Whatever is open or held stays lit and the rest of the page fades (`#veil`, `veilHoles()`). Anything new that opens has to be on that list. Rarely used choices sit behind one button, like "5 more" in the Action list.
* **It names things, like a video game** (he asked on December 27, 2026). A title says what the thing is ("Reaction", "Concentration", "Empowered Spell") and a button says what it does ("Skip", "Roll +4"). Never ask or chat: no "Your call", no "Do you want to". `tests/behavior.py phone` fails on those lines.
* **The phone is compact** (he asked on December 27, 2026). `<style id="phone">`, the last block, holds every size at 640px and down: top card folded to about 215 high with `#fold` naming what is inside, turn tiles and Round inside the frame, controls 36 to 44 high, section titles 18. Text never goes under 12.
* Words sit on calm paper. `<style id="calm">` holds the faint grain. Don't bring the strong textures back behind text.
* Tooltips stay on while a card or the Hit Points window is open, and never cover it (`tipQuiet()` and `tipSpot()`). When a feature is redone, carry its tooltip over with all of its facts.
* **A tap outside a window only closes it** (he asked on December 28, 2026). Whatever is under that tap does not go off. `popTop()` names the window on top and how it closes, so anything new that opens has to be in it. Escape closes too, and everything works from the keyboard.
* **He turns the page** (same day). Nothing he has to read moves on or closes by a timer. It waits for Continue, a tap outside or the X.
* Art stays inside its square, on a real touch phone too, since touch has its own sizes. `tests/behavior.py outside` measures it.
* Keep the saved data keys and shape (`tlecatl-sheet-v1`), so his own sheet keeps loading.
* Everything sits still at rest. A spell plays only while its card is open, and a skill emblem only while that skill is open. One time effects (a cast, a roll, a card opening) are fine. `round36` does this, and any new loop has to follow it.
* Respect reduced motion.

## How the CSS works

`page.html` has about 40 stacked `<style>` blocks, and later ones win. The newest are `round40` (Damage, turn guide, levels, shared save) and `phone`, which only holds the phone sizes. `round39` holds the one look as a list of roles (`--h18` title, `--u14` label, `--r14` fact, `--n16` note). Change a role there, not in the older layers. New work goes in `round40`, inside its braces, or its rules lose to the older ones. Most older rules use `!important`, so selectors look like `html body:not(#z) #thing`. Collapsing these layers into one clean stylesheet is on the roadmap.

Widths: 641px and up has floating cards beside the pick, 1181px and up has side tabs, 1180px and down is one column with banners, 640px and down is the phone. The Abilities panels are 3 across from 1181px, 2 across from 901px and 1 across below that. Inventory uses container queries on `#invsec`.

## How the script works

* `S` is the saved state, `ui` is what is open. `mut(fn, message)` changes state with one Undo step. `remember()` names a step.
* `renderHot` draws Battle, `renderInv` Inventory, `renderAbil` and `renderSkills` Abilities.
* `rollLvl()` is the level a cast paid for. Use it for anything rolled after the slot is spent, never `castLvl()`.
* `empAuto()`, `drawEmp()` and `empower()` run the dice picking on the Empower card.
* `dockPlace()` positions the floating card between the health strip and the dice tray. `bringIntoView()` keeps popups clear of the tray.
* `calcAC()` is the only place Armor Class is worked out.
* `gearSk()` reads skill bonuses from worn items (`skb` in `ITEMDEF`), so the pelt's +1 comes and goes with the pelt.
* `readSave()` opens every save: it fills what is missing, drops what can't be read and keeps the rest. `catchUp()` brings in changes made in another tab.
* `derive()` works out every number from the level: `S.ups` (one record per level after 3), `S.learn`, `S.drop` and `S.mms` go in, `LV`, `PB`, `CHA`, `DC`, `HIT`, `MAXHP`, `SLOTS`, `SPELLS`, tips and traits come out. Never write a level number anywhere else. The guide is `lvlModal()` and the `lu…` functions, its draft is `ui.lu`.
* `mkSpell(row)` turns a row from `spellbook.js`, or one he wrote in, into a spell. The row format is explained at the top of that file.
* `takeHit()` and the `#hitp` window are Damage (it was called Got hit until December 28, 2026, he found that too casual). It goes one step at a time, as in Baldur's Gate 3 (`ui.hit.st`): the number, the damage type (`DTYPES`, 13 of them), the hit by itself (`playHit()`), the Concentration save, then the Reaction (`hitNext()`), each with its own Continue. `resists(t)` halves what he resists, he can switch that by hand, and the log keeps the type and why it was half. `CONDS`, `CONDTIP`, `which()` and `speedNow()` hold what conditions change.
* `HITART()` in `hit_art.js` draws the hit on a canvas, 13 types and a plain one. The same second always gives the same picture, so it plays once, stops on its last picture and holds still. Reduced motion shows only that last one. No more than three flashes in a second.
* `drawPanel()` and `doAct()` run the turn guide in `#rpop`. A tap on a tile sets `ui.rq` and shows `askBody()`, what it does and what it costs. Its button calls `runAct()`.
* The dice tray is off until he turns it on (`trayOn()`, saved as `tlecatl-tray`). It fills `ui.pool`, `drawPool()` shows it and `poolRoll()` throws it. Each die has its own minus and plus, and a bonus is separate.
* `GEN` holds 35 simple item pictures and `GENA` nine from the older art. `genPick()` finds one from the name, then where it is worn, then its kind. `ic` on an item is a picture he picked himself.
* `S.own` holds items he found and wrote in. `ownReg()` adds them to `ITEMDEF`, and strips anything that could be markup.
* `ddbRows()` lists what differs from D&D Beyond since `S.ddb`, the last time he ticked it off. `S.ses` is where the last End session left off, so lines ticked during play still show as done.
* `save()` ends in `sySaved()`. The shared save (`SY`, `sy…`) only runs where `window.claude` exists, so inside his artifact. It is one document, `sheet/tlecatl`, that only he can read or write. `swapSheet()` changes the whole sheet at once.
* `addGear()` gives new items to a sheet that was saved before they existed. It never resets anything.
* `FEATS` holds the Traits tab, in three groups by where each trait comes from. A tag that starts with `@` is a live count from `traitTag()`.
