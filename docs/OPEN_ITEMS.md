# Open items

Updated December 25, 2026.

## Do first

1. Ask Eddie the open questions below, one at a time.
2. Fix the differences from D&D Beyond.
3. A fresh review of the whole sheet, by reviewers who did not build it: one for behavior and rules, one for design and consistency. Check at 1920, 1500, 1180 and 390 wide. Every finding needs steps or a screenshot. Show him the findings before changing anything.

## Checked on D&D Beyond, December 25, 2026

Read from his own character there. These are settled, so don't ask him again.

* **Survival** is right. Tlecatl has Religion from Sorcerer, and Acolyte also gives Religion, so D&D Beyond let him replace the second one. He picked Survival. Add that to the Survival tooltip.
* **Skills:** Arcana and Religion from Sorcerer, Insight and Survival from Acolyte.
* **Prepared spells:** D&D Beyond also has only Burning Hands, Chaos Bolt, Detect Magic and False Life. A level 3 Sorcerer gets 6, so he really does have 2 free picks.
* **Magic Initiate:** Guidance, Sacred Flame and Cure Wounds. Cure Wounds also comes free from Spellfire. The feat only lets him swap it when he gains a level, so this waits for level 4.
* Ability scores, saves, HP, AC, attacks, cantrips, Metamagic (Transmuted, Empowered) and Spellfire features all match the sheet.

## Differences from D&D Beyond to fix

* **Coyote Pelt of Survival** is missing from the sheet. Custom item: "+1 Survival, but smells like wet dog if I get wet". D&D Beyond can't add the bonus by itself and shows +4, so with the pelt Survival should be +5. `CHAR.skillBonus` in `source/app.js` already supports this. No weight or cost.
* **Straw doll that looks like me** is missing from the backpack. Custom item, no weight or cost. Its description was not read, so ask him what it does.
* **Coins:** D&D Beyond has 133 gold, 4 silver and 93 copper. A fresh sheet starts at 133 gold and 5 silver.
* Both new items need art that matches the others, traced from real references.
* His own saved sheet lives in his browser. Add the new items to it without resetting anything he has changed.

## Questions for Eddie

1. Which 2 spells does he want to add? Suggest Shield and Misty Step, because his Armor Class is 11 and his only reaction spell is Hellish Rebuke. He should add them on D&D Beyond too.
2. What does the straw doll do?
3. Abilities as six panels: show him `docs/mockups/abilities-six-panels.png`. Yes or no?
4. Traits in three columns: show him `docs/mockups/traits-three-columns.png`. Yes or no?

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
