# Open items

Updated December 27, 2026.

## Next

* **Roll20 link** is parked. December 26, 2026: "We can do this later we won't set this up yet until we have our sheet fleshed out." Do not bring it up again until the sheet is done. See "Roll20" below for what was found.
* **His D&D Beyond list** is in the sheet (the D&D Beyond button by the dice). He types it in there himself after a session.

The rules and keyboard lists from the fresh review are all built (December 26, 2026).

## The big upgrade, December 26, 2026

He asked how to make it better than D&D Beyond's own sheet and picked from a list. "Yes to all of those except enemies on the table and talking to it." Do not suggest those two again.

Built:

* **Got hit:** one button for damage. Type, half, resistance, temporary HP, the Concentration save, dropping to 0 and what you can answer with.
* **Conditions that do something:** they change rolls, speed, actions and Concentration, and say why.
* **Turn guide:** tap Action, Bonus Action, Reaction or the feet to see what is possible right now. Hide, Search, Ready, Dash, standing up and movement count for real.
* **Press and hold** on a phone shows any tooltip. The eye button does the same with a tap.
* **D&D Beyond list:** what changed here since he last updated the page there.
* **Levels:** the level number opens a guide from level 3 to 20. Hit Points (roll or average), ability scores or a feat, cantrips, spells, trades, Metamagic. Every number on the sheet follows. It can be changed, undone and taken back.
* **One sheet on phone and computer:** only in the version inside Claude (his artifact). It asks when both changed.
* **Copy sheet and Paste sheet:** behind the Save or Synced button. A backup, or a way to move a sheet from the public page into Claude.

Known limits:

* The spell list has every Sorcerer spell in the free rules up to spell level 3, enough to character level 6. Later ones are written in by hand, and so is any spell outside the free rules.
* A feat is written in by hand. Its score change counts, its other effects do not.
* One Metamagic option can't be traded for another at a level up.
* A spell that was traded away can't be learned again from the list. Take the trade back instead.
* The Spellfire spells and features past level 3 were read on a fan wiki (dnd2024.wikidot.com), since the free rules don't have that subclass. Check them in his book when he gets there.
* The shared save was tested for real from his computer, and with a stand in for the phone. Two devices changing it in the same second: the later one wins.

## His notes on the upgrade, December 26, 2026

* **"Every roll button should be initialized."** Nothing rolls or spends on the first tap now. The turn guide explains each action and what it costs, then its button does it. Hellish Rebuke and Spellfire Burst: pick, then Cast or Roll. Initiative asks. The dice by the tray collect into a roll with a modifier, and Roll throws them.
* **Other elements:** Fire has its own button because a Tiefling resists it. "Other type" is full damage. "Half" is for Resistance from a spell or potion.
* **Check in at the end of a session:** the D&D Beyond window lists what changed since the last End session, in two groups, and what he already ticked during play. A wrong tick comes off again. The best way for him: tick during play when it is handy, finish the rest at the end.
* **New items:** Add item in Inventory (name, what it does, kind, where it goes, how many, weight). Edit and Remove on the card, with Undo. A name the sheet knows joins that stack.
* **Sync:** GitHub keeps the code and shows the page, and has no place to save his numbers. The same page inside Claude saves to his private storage, so that is the one that matches on every device. A public page that syncs would need a storage account he makes himself. He plays on both, so this is next if he says yes.

Known limits:

* A new item's bonuses (such as +1 AC) don't change the numbers by themselves. Only the built in gear does that.
* Damage that is reduced in another way (Vulnerability, Heavy Armor Master) is typed in as the final number.

## His second notes, December 27, 2026

* **"Way too much on screen."** He was right. A phone screen of Battle had 50 things to tap and 93 words. Now whatever is open or held stays lit and the rest fades, and the Action list starts with six.
* **Got hit goes like Baldur's Gate:** the hit plays, it resolves, then "Do you want to react?" with Don't react. Fire no longer has its own button, it is part of Take half.
* **Dice tray:** a switch, off by default. He almost always rolls from a spell or a trait. The minus takes dice away now, it used to lower a bonus.
* **Item pictures:** 44 to pick from. The name finds one, and he can change it.
* **Textures:** the grain behind words is about half as strong.
* **Session check in** "isn't super important right now". Leave it as it is.

## His third notes, December 27, 2026

* **Top card on a phone:** folded, his pick. The button names what is inside: Senses, languages, tools.
* **"The whole thing overall seems big."** He was right. The top card went from 402 to about 215 pixels high and Battle from 2,306 to about 1,500, so the first two rows of spells show without scrolling. Abilities, Inventory and Traits are a quarter to a third shorter. The sizes live in `<style id="phone">`.
* **Round 1 stuck out of its box:** the turn bar is five even tiles and End Turn, all inside the frame. `tests/behavior.py phone` checks 15 widths.
* **Video game wording:** things are named, nothing asks. "Your call" is Empowered Spell, "Do you want to react?" is Reaction, "Don't react" is Skip.
* **Where he plays:** both, phone and computer. Matching them on the live page needs a free storage account he makes himself, so it waits for his yes.

## His fourth notes, December 28, 2026

* **A tap outside a window just closes it.** Nothing under that tap goes off, on every window.
* **Got hit moved too fast.** Every screen now waits for Continue, and roll results stay until he closes them.
* **Damage types:** he types the number, picks one of the 13 types, and Resistance is worked out. The log keeps both, like "Took 4 fire damage, 9 halved by Resistance".
* **Icons out of their squares:** ability emblems, spell pictures and worn gear all fit now, on a touch phone too.
* **Known limit:** Vulnerability has no switch. Type the doubled number.

## His fifth notes, December 28, 2026

* **"Got hit" sounded too casual.** The button and the window are now Damage, the word D&D Beyond uses beside Heal, and the second step is Damage Type.
* **A hit for each damage type:** the heart is cut, shot with an arrow, melted, frozen, burned and so on, 13 in all and a plain one for no type.
* **Waiting on him:** a free Firebase project, so the phone and the computer show the same sheet. Asked twice, not answered yet.

## D&D Beyond

There is no official way in, and its terms ban bots and scripts. He read them and decided on December 26, 2026: **reading is fine, never write there.** The list above is how the two stay in line.

## Roll20

His group plays and rolls on Roll20. Looked up December 26, 2026, when he asked if it is friendlier. It is.

* Any player can paste rolls into the chat, such as `/roll 1d20+6` or `&{template:default} {{name=Fire Bolt}} {{Attack=[[1d20+6]]}}`.
* Beyond20 is a free browser extension that sends rolls into Roll20, and it takes other websites as a sheet: https://beyond20.here-for-more.info/api.html. He would add this site's address in its options. It can also pass Hit Points along. It works on a computer.
* Roll20's own scripts need a Pro subscription, held by whoever runs the game.
* Not settled: if Roll20 shows the total from here or rolls again, and how it treats a phone. The full terms page refuses automated reading, so he should skim it.

Plan for when he brings it back: a "Copy for Roll20" button on every roll card, then "Send to Roll20" when Beyond20 is there.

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

He chose to keep this as it is, so do not suggest it again: **Traits with everything open**.

The seven small cleanups got a yes later that day and are built, see below.

## Cleanup, saving and one look, December 26, 2026

He asked for the small cleanups, the saving fixes and a consistency pass: "I noticed that we have fonts of all kinds. We have some icons that are bigger than others." All three are built.

* **One look:** the rules are in CLAUDE.md, the roles are in `round39`, and `tests/consistency.py` guards them. The same test finds 933 odd spots in the version before it.
* **Cleanups:** Short Rest and Long Rest have words, Heroic Inspiration has its name, trained skills are gold, the hand notes are three short labels, the extra line on Traits is gone, each page is only as tall as it needs, Initiative has room.
* **Looks from the fresh review:** action colors stay the same on spell cards, trait tags say Costs, the bags end at the page edge, Lesser Restoration is spelled out, the Free ribbon no longer hides the level, tile names sit centered, no page shows above the stuck banners, the empty slot tip goes away on a phone.
* **Saving:** two open tabs share changes (Undo starts over in the tab that catches up), the free Cure Wounds stays used, an empty or minus coin entry changes nothing, a damaged save opens with what can be read.

## Tooltips, December 26, 2026

He noticed tooltips missing against the old version (the root `index.html`, his first artifact). Every one was still in the sheet, but they went quiet on the whole page while a spell card or the Hit Points window was open. Fixed: they work beside open cards and never cover them, conditions explain themselves in the Hit Points window, a pinned tip gives way to the next one, and the ready items and the item list have tips.

Facts that had been cut came back, checked against the D&D Beyond free rules glossary: Action, Bonus Action, Reaction, slots, Sorcery Points, Innate Sorcery, Hit Dice and Heroic Inspiration.

On a phone a button does its job when tapped, so its tooltip can't show. That was also true in the old version. Press and hold is built now.

## Pinned emblem work

These only show while a skill is open now, since every emblem rests on a clean still pose.

* Persuasion and Sleight of Hand have blank stretches in their loops and cross the ring.
* Athletics is mostly an empty disk between runs.
* Nature loses its leaves, and Stealth fades nearly out.
* Acrobatics should be retraced to match the Athletics figure.

## Roadmap

* Sorcerer spells of level 4 and up in the spell list, before he reaches character level 7.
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
