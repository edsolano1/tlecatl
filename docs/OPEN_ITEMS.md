# Open items

Updated December 25, 2026.

## Do first

A fresh review of the whole sheet, by reviewers who did not build it: one for behavior and rules, one for design and consistency. Check at 1920, 1500, 1180 and 390 wide. Every finding needs steps or a screenshot.

## Questions for Eddie

1. A level 3 Sorcerer prepares 6 spells of their own. The sheet has 4 (Burning Hands, Chaos Bolt, False Life, Detect Magic), so 2 more can be picked.
2. Survival is marked proficient. It is not on the Sorcerer list or from Acolyte. Where does it come from?
3. Cure Wounds is always prepared from Spellfire and is also the Magic Initiate pick. The Magic Initiate pick could be a different level 1 Cleric spell.
4. Abilities as six panels: `docs/mockups/abilities-six-panels.png`. Yes or no?
5. Traits in three columns: `docs/mockups/traits-three-columns.png`. Yes or no?

## Pinned emblem work

* Persuasion and Sleight of Hand have blank stretches in their loops and cross the ring.
* Athletics is mostly an empty disk between runs.
* Nature loses its leaves, and Stealth fades nearly out.
* Acrobatics should be retraced to match the Athletics figure.

## Roadmap

* Real leveling past 3: HP, slots, points, proficiency and new features. The level button says plainly that only cantrip damage changes today.
* Move all character facts out of the script into one data file, so another player can load their own character.
* Collapse the stacked CSS layers into one stylesheet.
* A denser skill list on the phone.
* Wording pass on the Spellfire and Acolyte tooltips.

## Fixed in the December 25 pass

* Behavior: Undo names what it undid and survives a reload, a potion and its healing undo together, fast HP presses all count, Burst is once per turn, damage at 0 HP counts as a failed death save, massive damage, empty stacks, equipping one from a stack, caltrops scatter and pick up, coin edits keep your place, a fresh sheet no longer starts with temporary HP.
* Layout: item and spell cards stay between the health strip and the dice tray and scroll inside, popups scroll clear of the tray, ability popups no longer run off the side on a phone, banners sit on a solid strap when they stick.
* Consistency: Inventory shares Battle's headings, dividers and frames. All cards and popups share one parchment style. Counts, minus signs, dice, distances and capitals follow one format. No label under 11px on the main surfaces.
* Access: keyboard focus moves into cards and windows and returns, tooltips open on focus, reduced motion stops every loop.
