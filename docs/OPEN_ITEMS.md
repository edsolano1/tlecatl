# Open items

Updated December 25, 2026.

## Do first

The fresh review is done (December 25, 2026). He tapped through every finding on the review page and marked them all "Fix". The first batch is built, see the end of this file. These are left. Reproduce each one before fixing it.

**Saving and Undo**

* Two open tabs erase each other's changes (`save`). Listen for the `storage` event.
* Free Cure Wounds comes back after about 80 rolls and a reload. `fresh()` needs `freeFix:1`.
* An empty or minus coin entry sets the coins to 0.
* A damaged save with a null field breaks the page. Not on the review page, the sheet never writes one itself.

**Rules**

* Transmute stays on with no Sorcery Points, then deals the normal type.
* Old death saves stick after healing, and a Short Rest needs at least 1 HP.
* Incapacitated, Stunned and Paralyzed should end Concentration.
* A Short Rest should end 1 minute effects and refresh the turn.
* After a Long Rest an open Cure Wounds card still has Level 1 picked instead of Free.
* False Life can lower temporary HP. Keep the higher number.
* Infernal Legacy should read Fiendish Legacy. Infernal is the kind he chose.
* Exhaustion, Petrified and Unconscious are missing from the conditions.
* A torch can be equipped with 0 torches left.

**Looks**

* Long blank pages after visiting Inventory (`tomeEven`).
* A strip of page shows above the stuck banners from 641 to 1180.
* Action colors turn brown inside spell cards.
* Skill bonuses are red and saves are gold. Both should be gold.
* Traits tags: what is left and what it costs look the same.
* Inventory boxes do not line up on the right.
* "Lesser Restore" should be the full name on two lines.
* Heroic Inspiration has no label.
* A tooltip stays up on phones after tapping an empty slot.
* The Free ribbon hides the spell level.
* Small ones, not on the review page: "Initiative" touches its frame, tile names sit 4 px left, header label capitals, an attack card ignores Escape.

**Keyboard**

* Popups do not take focus, and Cast is 33 Tabs from its spell.
* Tab can leave the Empower card, and Enter outside it can lose the choice.
* Number keys switch tabs behind Hit Points.

## Checked on D&D Beyond, December 25, 2026

Read from his own character there. These are settled, so don't ask him again.

* **Survival** is right. Tlecatl has Religion from Sorcerer, and Acolyte also gives Religion, so D&D Beyond let him replace the second one. He picked Survival. Add that to the Survival tooltip.
* **Skills:** Arcana and Religion from Sorcerer, Insight and Survival from Acolyte.
* **Prepared spells:** D&D Beyond also has only Burning Hands, Chaos Bolt, Detect Magic and False Life. A level 3 Sorcerer gets 6, so he really does have 2 free picks. The second Cure Wounds and Hellish Rebuke in his list come with Spellfire Spells and Fiendish Legacy, so they don't use up picks. Checked again after he asked.
* **Magic Initiate:** Guidance, Sacred Flame and Cure Wounds. Cure Wounds also comes free from Spellfire. The feat only lets him swap it when he gains a level, so this waits for level 4.
* Ability scores, saves, HP, AC, attacks, cantrips, Metamagic (Transmuted, Empowered) and Spellfire features all match the sheet.

* **Straw doll that looks like me:** the name is all D&D Beyond has. Eddie says it is just a keepsake.
* **Items, weights and coins** all match: 21 items, 133 gold, 4 silver, 93 copper.

## Eddie's answers

* **2 free spells:** leave them open. Asked again December 25 with Shield and Misty Step as the suggestion, and he chose Later.
* **Dice:** seeing the die roll is one of the most important things to him. Never skip or hide the 3D roll, and keep it on in demos.
* **Animations:** stop them all, and play a spell only while it is selected.
* **Abilities as six panels:** yes. Built.
* **Traits in three columns:** yes, he compared both and kept it. The original is gone.

## UX review, December 26, 2026

He played ten ideas on a review page and picked these. All are built.

* **Spells on a phone:** five across, defense first, then offense in red.
* **After you act:** what needs the spent Action fades, and what is left comes forward.
* **Tabs on a phone:** at the bottom, right above the dice (`#ptabs`, inside the tray).
* **Undo:** on the roll card, for the cast it belongs to. Not on the Empower choice, which stays two buttons.
* **Sorcery Points:** numbers and gems, no sentences.
* **Battle on a computer:** weapons and cantrips share a row, so the points fit on a 1500 by 950 screen.
* **Inventory:** the bags stay, and the full list opens from a button. The sheet remembers which way he left it.

He chose to keep these as they are, so do not suggest them again: **the top card on a phone** and **Traits with everything open**.

Not answered: the seven small cleanups (labels on the rest buttons and Heroic Inspiration, gold skills, shorter hand notes, extra lines, empty space, room for Initiative).

## Pinned emblem work

These only show while a skill is open now, since every emblem rests on a clean still pose.

* Persuasion and Sleight of Hand have blank stretches in their loops and cross the ring.
* Athletics is mostly an empty disk between runs.
* Nature loses its leaves, and Stealth fades nearly out.
* Acrobatics should be retraced to match the Athletics figure.

## Roadmap

* Real leveling past 3: HP, slots, points, proficiency and new features. The level button says plainly that only cantrip damage changes today.
* Move all character facts out of the script into one data file, so another player can load their own character.
* Collapse the stacked CSS layers into one stylesheet.
* Wording pass on the Spellfire and Acolyte tooltips.

## Fixed from the fresh review, December 25

* Roll cards and the Empower choice stay on screen at every size. The ability popup style was catching them.
* The dice stay up for a beat after they land, before the card answers.
* Empower: he taps which dice to reroll, up to 4. Dice below average start picked. Only those dice roll again. Chaos Bolt works out its damage type again.
* A spell rolls at the level that was paid for, also with the last slot and on a free casting.
* The Reaction window stays between the health strip and the dice.
* Spell and item cards float beside the pick from 641px up, so the page never jumps.
* The rounds left on a concentration spell always show in full on a phone.
* Side tab names clear their icons. On a window under 920px tall the name gets the whole tab.

## Fixed in the December 25 pass

* Behavior: Undo names what it undid and survives a reload, a potion and its healing undo together, fast HP presses all count, Burst is once per turn, damage at 0 HP counts as a failed death save, massive damage, empty stacks, equipping one from a stack, caltrops scatter and pick up, coin edits keep your place, a fresh sheet no longer starts with temporary HP.
* Layout: item and spell cards stay between the health strip and the dice tray and scroll inside, popups scroll clear of the tray, ability popups no longer run off the side on a phone, banners sit on a solid strap when they stick.
* Consistency: Inventory shares Battle's headings, dividers and frames. All cards and popups share one parchment style. Counts, minus signs, dice, distances and capitals follow one format. No label under 11px on the main surfaces.
* Access: keyboard focus moves into cards and windows and returns, tooltips open on focus, reduced motion stops every loop.

## Added after that

* Coyote Pelt of Survival (worn as a cloak, +1 Survival while it is on) and the Straw doll, with art. Coins match D&D Beyond.
* The Survival tooltip says why he is proficient, and the sum shows the pelt.
* Abilities as six panels at every width.
* Everything is still at rest. A spell or skill plays only while it is open, and the floating embers are gone.
* Traits in three columns by where each trait comes from, with live counts.
