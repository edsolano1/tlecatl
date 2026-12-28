(function(){
"use strict";
var $=function(s){return document.querySelector(s)};
var RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
var KEY="tlecatl-sheet-v1", MAXHP=20, MAXSP=3, DC=14, HIT=6, CHA=4;
/* ---------- CHARACTER: everything on the Abilities page is derived from this block ---------- */
var CHAR={pb:2,scores:{STR:13,DEX:13,CON:15,INT:13,WIS:15,CHA:18},saveProf:["CON","CHA"],skillProf:["Arcana","Insight","Religion","Survival"],skillExpert:[],skillBonus:{},
  darkvision:60,resist:["Fire"],languages:["Common","Common Sign","Dwarvish"],tools:["Calligrapher's Supplies"]};
var PB=CHAR.pb;
var AB=[["STR","Strength","#ff6b5e","str"],["DEX","Dexterity","#3fd0a2","dex"],["CON","Constitution","#ff9a4a","con"],["INT","Intelligence","#5aa8ff","int"],["WIS","Wisdom","#a48cff","wis"],["CHA","Charisma","#ffc24a","cha"]].map(function(a){var sc=CHAR.scores[a[0]],m=Math.floor((sc-10)/2),p=CHAR.saveProf.indexOf(a[0])>=0?1:0;return [a[0],a[1],sc,m,m+(p?PB:0),p,a[2],a[3]]}).map(function(a,i){a.__i=i;return a}).sort(function(x,y){return y[2]-x[2]||x.__i-y.__i});
var SKDESC={"Acrobatics":"Stay on your feet on ice or a rocking deck, tumble past foes, do flips and stunts, or slip out of a grapple.","Animal Handling":"Calm a spooked horse, keep a mount steady, or read what an animal is about to do.","Arcana":"Recall lore about spells, magic items, magical symbols and the planes. Identify a spell or a magical effect.","Athletics":"Climb, jump or swim in rough conditions, or win a contest of strength: shove, grapple or break free.",
"Deception":"Tell a convincing lie, bluff, mislead, or hold a disguise under questioning.","History":"Recall lore about kingdoms, wars, famous people, ruins and old cultures.","Insight":"Read someone's mood and intentions. Spot a lie or a hidden motive.","Intimidation":"Scare, threaten or pressure someone into doing what you want.","Investigation":"Search for clues, deduce how a trap or lock works, or dig answers out of records.","Medicine":"Stabilize a dying ally at 0 HP (DC 10), or figure out an illness or cause of death.","Nature":"Recall lore about terrain, plants, animals and weather.","Perception":"Notice things with your senses: hear footsteps, spot an ambush, find a hidden door.","Performance":"Entertain with music, dance, acting or storytelling, or draw a crowd.","Persuasion":"Convince someone honestly: negotiate, make a request, or win people over.","Religion":"Recall lore about gods, rites, holy symbols and cults. Recognize undead and fiend lore.","Sleight of Hand":"Pick a pocket, hide a small object on you, or tie and slip knots.","Stealth":"Sneak past guards, hide, or move without being heard.","Survival":"Track creatures, find food and water, navigate the wild, and avoid natural hazards."};
var ABDESC={STR:"Raw physical power. It drives Athletics, lifting, pushing and breaking things, and melee attacks with weapons like your spear.",DEX:"Agility, reflexes and balance. It sets your initiative and your Armor Class, and drives Acrobatics, Sleight of Hand and Stealth.",CON:"Health and stamina. It adds to your hit points every level.",INT:"Memory and reasoning. It drives Arcana, History, Investigation, Nature and Religion.",WIS:"Awareness and intuition. It drives Animal Handling, Insight, Medicine, Perception and Survival.",CHA:"Force of personality, and your sorcerer spellcasting ability. It sets your spell save DC and spell attack bonus, and drives Deception, Intimidation, Performance and Persuasion."};
var SVDESC={STR:"Resist being shoved, grappled, knocked down or held in place by force.",DEX:"Get out of the way of area effects like a Fireball, a trap or a breath weapon, often for half damage.",CON:"Endure poison, disease, cold and exhaustion. This is also the roll that keeps your concentration when you take damage: DC 10, or half the damage if that is higher.",INT:"Resist attacks on your reasoning, like psychic effects and illusions you study.",WIS:"Resist charm, fear and anything that bends your will or fools your senses.",CHA:"Hold on to your sense of self against possession and banishment."};
var ABC={};AB.forEach(function(a){ABC[a[0]]=a});
var SKILLS=[["Acrobatics","DEX"],["Animal Handling","WIS"],["Arcana","INT"],["Athletics","STR"],["Deception","CHA"],["History","INT"],["Insight","WIS"],["Intimidation","CHA"],["Investigation","INT"],["Medicine","WIS"],["Nature","INT"],["Perception","WIS"],["Performance","CHA"],["Persuasion","CHA"],["Religion","INT"],["Sleight of Hand","DEX"],["Stealth","DEX"],["Survival","WIS"]].map(function(k){var ex=CHAR.skillExpert.indexOf(k[0])>=0,pr=ex||CHAR.skillProf.indexOf(k[0])>=0,b=ABC[k[1]][3]+(pr?PB:0)+(ex?PB:0)+(CHAR.skillBonus[k[0]]||0);return pr?[k[0],k[1],b,1]:[k[0],k[1],b]});
var GLOSS={lang:{"Common":"The everyday trade tongue. Nearly everyone you meet speaks it.","Common Sign":"Common expressed with hand signs. It works in silence and wherever you can be seen.","Dwarvish":"The language of dwarves, written in Dwarvish runes.","Elvish":"The flowing language of elves, written in Elvish script.","Infernal":"The language of devils and the Nine Hells.","Draconic":"The ancient language of dragons, common in arcane study.","Giant":"The language of giants and ogres.","Gnomish":"The language of gnomes, written in Dwarvish runes.","Goblin":"The language of goblins, hobgoblins and bugbears.","Halfling":"The language of halflings.","Orc":"The language of orcs.","Abyssal":"The language of demons and the Abyss.","Celestial":"The language of angels and the Upper Planes.","Primordial":"The language of elementals.","Sylvan":"The language of fey creatures.","Undercommon":"The trade tongue of the Underdark.","Thieves' Cant":"A secret mix of jargon and code that hides messages in ordinary talk.","Druidic":"The secret language of druids."},
 tool:{"Calligrapher's Supplies":"Ink, parchment and pens for fine lettering. Use them to write or copy documents in an elegant hand, and to spot forgeries.","Thieves' Tools":"Picks and files for opening locks and disarming traps.","Herbalism Kit":"Pouches and clippers for gathering herbs and brewing remedies like a Potion of Healing.","Disguise Kit":"Cosmetics, hair dye and props for changing how you look.","Smith's Tools":"Hammers and tongs for working metal.","Alchemist's Supplies":"Vials and reagents for identifying and making alchemical substances."}};
function factsHTML(){function t(tt,tip,inner,tag){tag=tag||"i";return '<'+tag+' tabindex="0"'+tipAttr(tt,tip)+'>'+inner+'</'+tag+'>'}
  function sk(n){for(var i=0;i<SKILLS.length;i++)if(SKILLS[i][0]===n)return 10+SKILLS[i][2];return 10}
  var PUSE={Perception:"notice hidden creatures, traps and sounds",Investigation:"pick up on clues and details",Insight:"sense a lie or a hidden motive"},h="";
  h+='<span>'+t("Passive senses","What you notice without rolling. The numbers shown are already your totals. The DM compares them to hidden creatures, clues and lies when you are not actively searching.","Passive","b")+" "+["Perception","Investigation","Insight"].map(function(n){var v=sk(n);return t("Passive "+n+" "+v,"The DM uses it to decide whether you "+PUSE[n]+" without a roll.\n* Base | 10\n* "+n+" | "+sign(v-10)+"\n* = Passive "+n+" | "+v,n+" "+v)}).join(", ")+'</span>';
  if(CHAR.darkvision)h+='<span>'+t("Darkvision","You can see in darkness as if it were dim light, in shades of gray, and in dim light as if it were bright light, out to the range shown.","Darkvision","b")+" "+t(CHAR.darkvision+" ft",CHAR.darkvision+" ft, or "+(CHAR.darkvision/5)+" squares on a grid. By the standard rules a diagonal square counts the same as a straight one. Some tables use the optional rule where every second diagonal counts double.",CHAR.darkvision+" ft")+'</span>';
  if(CHAR.resist.length)h+='<span>'+t("Resistance","You take half damage from the damage types listed here.","Resist","b")+" "+CHAR.resist.map(function(r){return t(r+" resistance","You take half damage from "+r.toLowerCase()+".",r)}).join(", ")+'</span>';
  if(CHAR.languages.length)h+='<span>'+t("Languages","The languages you can speak, read and write.","Speaks","b")+" "+CHAR.languages.map(function(l){return t(l,GLOSS.lang[l]||"A language you can speak, read and write.",l)}).join(", ")+'</span>';
  if(CHAR.tools.length)h+='<span>'+t("Tools","Tools you are proficient with. You add your +"+PB+" proficiency bonus to ability checks made using them.","Tools","b")+" "+CHAR.tools.map(function(l){return t(l,GLOSS.tool[l]||"A tool you are proficient with.",l)}).join(", ")+'</span>';
  return h}

/* ---------- skill and ability emblems (BG3 style medallions, colored by ability) ---------- */
/* ability watermark emblems: game-icons.net (Lorc, Delapouite), CC BY 3.0 */
var AB_WM={"STR": "M211.832 39.06c-15.022 15.31-15.894 22.83-23.473 43.903 2.69 9.14 5.154 16.927 9.148 25.117 5.158.283 10.765.47 15.342.43-6.11-10.208-8.276-19.32-4.733-35.274 4.3 19.05 12.847 29.993 21.203 34.332 3.032-.334 5.957-.714 8.776-1.146-6.255-10.337-8.494-19.47-4.914-35.588 3.897 17.27 11.287 27.876 18.86 32.94 4.658-1.043 9.283-2.243 13.927-3.534-5.517-9.69-7.36-18.692-3.97-33.957 3.357 14.876 9.307 24.81 15.732 30.516 5.095-1.57 9.296-2.898 13.852-4.347-.685-5.782-.416-12.187 1.064-19.115l1.883-8.8 17.603 3.76-1.88 8.804c-3.636 17.008 1.324 24.42 7.306 28.666 5.98 4.244 14.69 3.46 16.03 2.6l7.576-4.86 9.72 15.15c-3.857 2.34-7.9 5.44-11.822 7.06 18.65 27.678 32.183 61.465 24.756 93.55-2.365 9.474-6.03 18.243-11.715 24.986 12.725 12.13 21.215 22.026 31.032 34.5-3.713-2.387-7.586-4.844-11.692-7.37-11.397-7.01-23.832-14.214-34.98-19.802-16.012-7.8-31.367-18.205-47.73-20.523-22.552-2.967-46.27 4.797-73.32 21.06 7.872 8.72 13.282 15.474 20.312 24.288-6.98-4.338-14.652-9.07-23.16-14.23-32.554-17.48-65.39-48.227-100.438-49.99-30.56-1.092-59.952 14.955-89.677 38.568L18 254.293V494h31.963c45.184-17.437 80.287-57.654 97.03-94.52l.25-.564.325-.52c9.463-15.252 11.148-29.688 16.79-44.732 5.645-15.044 16.907-29.718 41.884-38.756 4.353-2.16 5.07-1.415 8.633 1.395 30.468 24.01 57.29 32.02 83.24 32.35 32.61-1.557 58.442-9.882 85.682-19.38-3.966 3.528-8.77 7.21-13.986 10.762-15.323 10.436-34.217 19.928-46.304 24.8-14.716 2.006-28.36 2.416-41.967.616-9.96 12.09-25.574 20.358-37.35 26.673 63.92 14.023 115.88.91 167.386-22.896-9.522-1.817-19.008-3.692-27.994-5.42 31.634-4.422 64.984-3.766 94.705-3.53 4.084-.02 7.213-.453 8.7-.886 14.167-51.072-4.095-97.893-34.294-145.216-30.263-47.425-72.18-94.107-101.896-143.04-21.1-17.257-48.6-31.455-77.522-46.175-20.386 4.25-41.026 9.336-61.443 14.1zm85.385 70.49c-11.678 3.6-23.71 7.425-33.852 10.012 2.527 4.93 3.735 10.664 3.395 16.202 11.028.877 21.082-2.018 28.965-6.356 4.845-2.666 8.74-6.048 11.414-8.96-3.854-2.735-7.26-6.41-9.923-10.9zm-54.213 14.698c-11.76 1.143-24.59 2.362-35.06 2.236 2.39 4.772 3.78 12.067 8.51 14.84 11.18 1.164 20.6 1.997 29.91-1.746 5.435-3.214 1.818-15.058-3.36-15.33zm-34.98 209.332c-17.593 7.233-22.586 15.14-26.813 26.406-3.998 10.66-6.227 25.076-14.48 41.014 32.29-6.38 69.625-21.23 93.852-40.088-17.017-5.098-34.553-13.852-52.557-27.332zm9.318 71.385c-18.723 7.237-40.836 16.144-59.696 14.062C143.774 446.68 124.012 474.03 91.762 494h84.68c21.564-29.798 38.067-56.575 40.9-89.035z", "DEX": "M494.25 21.125l-164.53 1.25c-15.463 27.984-33.913 52.67-54.163 75.8 6.012 1.497 12.073 2.995 18.027 4.497l13.69 3.453-8.528 11.254c-50.415 66.503-44.632 142.087-27.36 213.694l-18.17 4.383c-16.838-69.817-23.528-148.192 22.64-217.94-88.07-21.897-183.62-43.434-253.374-89.38-1.77 4.89-1.01 10.187 2.262 17.23 2.427 5.222 6.516 11.043 12.14 17.117 53.162 37.938 130.458 65.946 189.778 75.168l-2.87 18.467c-61.85-9.616-139.642-37.397-196.036-77.227.61 5.953 2.61 12.393 6.387 19.36 6.918 12.758 19.275 26.49 35.7 38.907.84.635 1.697 1.265 2.557 1.893 42.555 22.677 93.696 38.914 140.737 42.164l-1.287 18.644c-61.147-4.222-126.33-28.22-175.672-60.745 1.03 4.922 3.253 10.397 6.885 16.38 7.367 12.14 20.078 25.484 36.23 37.675 39.264 17.838 81.604 32.938 128.62 36.473l-1.4 18.636C150.41 244.06 101.38 224.536 57.41 203.57c3.7 19.623 17.285 34.4 38.926 46.805 26.818 15.373 65.26 25.424 105.822 31.328l7.457 1.086.52 7.517c1.074 15.51 4.568 22.832 9.742 31.672l-16.13 9.438c-4.93-8.426-9.286-18.45-11.292-32.436-32.304-5.087-63.402-12.616-89.365-24.265-6.44 7.75-12.784 15.74-18.994 24.033 16.515 23.758 30.6 43.036 52.78 65.78l27.095-9.467 9.343-3.25 2.718 9.53c15.066 53.052 59.564 93.564 113.595 113.813 48.005 17.99 103.003 19.633 150.063.594-68.673-37.578-114.617-123.708-135.782-199.875l-1.125-4.156 2.376-3.564C348.53 203.283 425.85 148.88 494.25 123.97V21.124z", "CON": "M371.28 18.906c-40.78.092-82.526 21.026-110.624 65.813-35.57-51.667-93.288-71.73-143.5-61.47-54.427 11.12-99.783 58.946-97.47 134.688 2.17 70.978 43.028 120.858 91.25 168.53 48.225 47.674 104.27 94.2 141.97 159.5L261 500l8.094-14.03c37.55-65.042 95.404-109.375 144.625-156.064 49.22-46.69 90.167-97.202 87.905-172.53C499.49 86.238 455.06 36.64 401.875 22.81c-9.972-2.593-20.252-3.93-30.594-3.906zm-.06 18.532c8.754.06 17.462 1.233 25.936 3.437 45.197 11.753 83.9 53.345 85.813 117.063 2.054 68.423-33.94 112.727-82.095 158.406-44.992 42.678-100.275 85.296-139.844 147-39.266-61.85-92.684-106.41-136.936-150.156-47.363-46.823-83.76-91.68-85.72-155.813C36.29 89.075 74.47 51.05 120.907 41.562c46.437-9.487 101.338 10.72 131.938 65.844l8.5 15.375 8-15.655C294.42 57.898 333.28 37.17 371.22 37.437zM358.81 58.343c-1.67-.023-3.264.033-4.78.156-6.066.49-10.737 2.085-13.782 4.156-3.045 2.07-4.678 4.384-5.5 8-1.644 7.233 2.136 19.413 12.188 32.03 10.05 12.62 25.672 25.346 43.937 34.44 18.265 9.092 35.618 12.667 47.75 11.686 6.066-.49 10.705-2.085 13.75-4.156 3.045-2.07 4.71-4.384 5.53-8 1.645-7.232-2.166-19.38-12.217-32-10.052-12.62-25.642-25.345-43.907-34.437-15.98-7.957-31.27-11.718-42.967-11.876zm-210 .03c-1.315-.017-2.565.03-3.75.126-4.736.38-8.26 1.594-10.437 3.063-2.176 1.468-3.208 2.934-3.78 5.437-1.148 5.006 1.59 14.41 9.593 24.375 8 9.964 20.55 20.132 35.218 27.375 14.667 7.243 28.56 10.04 38.03 9.28 4.738-.378 8.263-1.624 10.44-3.093 2.175-1.468 3.207-2.934 3.78-5.437 1.147-5.006-1.592-14.41-9.594-24.375-8-9.964-20.55-20.1-35.218-27.344-12.834-6.336-25.076-9.28-34.28-9.405zm114.313 130c-54.47 0-103.808 4.458-138.938 11.5-17.564 3.523-31.616 7.76-40.5 11.97-4.44 2.105-7.545 4.263-9.062 5.75-.73.715-1.024 1.135-1.156 1.344.13.215.424.658 1.155 1.375 1.517 1.486 4.62 3.613 9.063 5.718 8.883 4.212 22.935 8.448 40.5 11.97 35.13 7.043 84.466 11.53 138.937 11.53 54.47 0 103.808-4.487 138.938-11.53 17.564-3.522 31.616-7.758 40.5-11.97 4.44-2.104 7.545-4.23 9.062-5.718.73-.716 1.024-1.16 1.156-1.375-.13-.208-.425-.628-1.155-1.343-1.517-1.487-4.62-3.645-9.063-5.75-8.883-4.21-22.935-8.447-40.5-11.97-35.13-7.042-84.466-11.5-138.937-11.5zM452.78 218.94c.144.225.095.203.095 0 0-.204.048-.232-.094 0zm-379.31 0c-.143-.232-.095-.204-.095 0 0 .203-.05.225.094 0zm364.592 29c-9.2 3.16-20.002 5.93-32.343 8.406-36.928 7.403-87.112 11.875-142.595 11.875-55.483 0-105.7-4.473-142.625-11.876-11.487-2.303-21.663-4.86-30.438-7.75 43.797 57.35 119.452 106.2 170.688 184.937 28.976-43.9 66.72-77.32 101.78-108.374 29.198-25.858 56.307-50.194 75.533-77.22z", "INT": "M102.53 26.063l90 345.75 289.22 23.25-90.03-345.72-289.19-23.28zm-18.968 1.406c-30.44 11.894-55.62 53.07-49.687 75.28l3.25 11.813c.654-1.722 1.345-3.44 2.063-5.157C49.102 85.688 65.734 62.636 89.56 50.5l-6-23.03zM94.44 69.187c-16.66 10.016-29.916 28.1-38 47.437-5.2 12.44-8 25.417-8.75 36.25v.03L112.56 388.5c.305-.572.593-1.148.907-1.72 10.585-19.223 27.804-37.623 51.06-48.405L94.438 69.187zM154 107.968l239.78 16.188-1.28 18.625-239.75-16.155L154 107.97zM305.7 154.0C319.1 175.8 342.6 190.9 341.0 215.3C339.3 236.3 323.3 248.0 304.0 248.0C283.0 248.0 267.0 233.8 267.0 214.4C267.0 200.2 274.6 190.1 283.8 181.7C285.5 192.6 290.6 198.5 298.1 200.2C292.2 184.2 295.6 166.6 305.7 154.0ZM304.8 238.8C312.4 238.8 317.4 232.9 318.3 224.5C319.1 214.4 309.9 208.6 303.2 197.6C299.8 206.9 292.2 211.9 290.6 220.3C288.9 230.4 295.6 238.8 304.8 238.8ZM194.062 260.563l239.782 16.156-1.25 18.655-239.78-16.188 1.25-18.625zm-24.75 96.25c-17.637 9.072-31.065 23.708-39.468 38.968-4.49 8.153-7.307 16.452-8.72 23.876l11.626 42.156 1.688.157c-3.824-27.514 11.358-60.383 41.187-80.97l-6.313-24.188zm26.22 34c-32.403 17.28-46.273 52.303-41.657 72.78l289.78 24.532c-5.298-7.743-8.625-17.827-8.592-28.313l-22.47-9.03 46.626-7.313-13.69-13.064c5.552-6.838 13.54-12.915 24.47-17.53l-274.47-22.063z", "WIS": "M258.063 19.5c-117.45 0-215.188 85.162-234.844 197.03l-.44.345.314.406c-1.46 8.462-2.49 17.075-3.032 25.814 4.73-4 9.484-7.87 14.25-11.625l.063.06c146.48-115.9 305.707-112.07 447.344 0l.03-.03c4.787 3.76 9.572 7.615 14.313 11.625-.54-8.76-1.568-17.394-3.032-25.875l.283-.375c-.135-.106-.272-.206-.407-.313C473.26 104.68 375.522 19.5 258.062 19.5zm0 18.688c101.242 0 186.342 68.277 211.906 161.343-66.862-46.73-138.216-70.87-210.064-71.31-72.09-.444-144.657 22.953-213.72 71.25 25.59-93.032 110.66-161.282 211.876-161.282zm1.843 126.906c-19.728-.138-39.508 1.77-59.28 5.75-28.27 18.638-46.876 50.68-46.876 87.156 0 36.69 18.828 68.857 47.375 87.438 19.428 3.744 38.904 5.57 58.344 5.468 18.58-.098 37.148-1.952 55.624-5.53 28.473-18.593 47.25-50.737 47.25-87.376 0-36.436-18.573-68.447-46.78-87.094-18.504-3.747-37.068-5.682-55.658-5.812zM162 181.314c-44.358 15.08-88.47 40.774-131.625 77.624 42.734 36.39 87.183 61.755 132.22 76.5-17.2-21.155-27.532-48.113-27.532-77.438 0-28.983 10.098-55.64 26.937-76.688zm192.188.092C370.976 202.44 381.03 229.06 381.03 258c0 29.296-10.305 56.23-27.467 77.375 45.355-14.86 89.806-40.357 132.156-76.406-42.67-36.427-86.778-62.318-131.533-77.564zm-96.125 17.375c6.243 0 12.255.957 17.906 2.75-9.1 4.638-15.345 14.09-15.345 25 0 15.492 12.572 28.064 28.063 28.064 11.16 0 20.795-6.534 25.312-15.97 2.104 6.077 3.25 12.586 3.25 19.376 0 32.69-26.498 59.188-59.188 59.188S198.875 290.69 198.875 258c0-32.69 26.498-59.22 59.188-59.22zm237.875 76.095c-6.803 5.73-13.67 11.185-20.594 16.406-.022.147-.04.293-.063.44-68.965 55.238-142.036 83.367-215.467 83.842-73.467.476-147.678-26.688-218.97-83.78-.022-.146-.04-.292-.062-.438-6.914-5.218-13.78-10.697-20.593-16.438C28.874 398.63 132.153 496.47 258.063 496.47c125.92 0 229.204-97.856 237.875-221.595zm-448.782 45.22c68.69 50.006 140.915 74.62 212.78 74.155 71.622-.463 142.556-25.776 209.033-74.156-26.753 91.21-110.98 157.687-210.908 157.687-99.92 0-184.145-66.49-210.906-157.686z", "CHA": "M418.813 30.625c-21.178 26.27-49.712 50.982-84.125 70.844-36.778 21.225-75.064 33.62-110.313 38.06 2.048 6.063 4.316 12.15 6.813 18.25 16.01.277 29.366-.434 36.406-1.5l9.47-1.53 8.436-1.28.22 10.186c-.17 6.172-.535 12.41-1.095 18.72l56.625 8.843c.86-.095 1.713-.15 2.563-.157 11.188-.114 21.44 7.29 24.468 18.593.657 2.448.922 4.903.845 7.313 5.972-2.075 11.753-4.305 17.28-6.72l9.595-4.188 2.313 10.22c3.483 15.308 6.028 31.385 7.375 48.062C438.29 247.836 468.438 225.71 493 197.5c-3.22-36.73-16.154-78.04-39.125-117.813-.735-1.272-1.47-2.526-2.22-3.78l-27.56 71.374c5.154.762 10.123 3.158 14.092 7.126 9.81 9.807 9.813 25.69 0 35.5-9.812 9.81-25.722 9.807-35.53 0-8.86-8.858-9.69-22.68-2.532-32.5l38.938-100.844c-6.45-9.18-13.215-17.83-20.25-25.937zM51.842 118.72c-8.46 17.373-15.76 36.198-21.187 56.436-14.108 52.617-13.96 103.682-2.812 143.438 13.3-2.605 26.442-3.96 39.312-4.03 1.855-.012 3.688.02 5.53.06 20.857.48 40.98 4.332 59.97 11.5-1.08-11.156-1.656-22.574-1.656-34.218 0-27.8 3.135-54.377 9-78.937l2.47-10.407 9.655 4.562c29.467 13.98 66.194 23.424 106.28 25.22 5.136-20.05 8.19-39.78 9.408-58.75-35.198 4.83-75.387 2.766-116.407-8.22-38.363-10.272-72.314-26.78-99.562-46.656zm230.594 82.218c-1.535 10.452-3.615 21.03-6.218 31.687 15.873-.193 31.286-1.594 46-3.97-1.056-1.84-1.895-3.822-2.47-5.968-1.455-5.432-1-10.925.938-15.78l-38.25-5.97zM105 201.375l4.156 18.22-21.594 4.905c8.75 5.174 13.353 15.703 10.594 26-3.32 12.394-16.045 19.758-28.437 16.438-12.394-3.32-19.76-16.075-16.44-28.47.676-2.517 1.756-4.82 3.126-6.874l-21.062 4.78-4.125-18.218 73.78-16.78zm388.594 22.813c-25.53 25.46-55.306 45.445-86.906 60.5.05 2.397.093 4.8.093 7.218 0 9.188-.354 18.232-1.03 27.125 16.635 1.33 32.045-1.7 45.344-9.374 25.925-14.962 40.608-45.694 42.5-85.47zm-338.844 3c-4.03 19.993-6.33 41.31-6.406 63.593l.125-.342c30.568 10.174 62.622 17.572 95.25 21.375l7.5.875.718 7.5 5.687 60.125-18.625 1.75-2.53-26.75c-4.547 1.875-9.726 2.34-14.845.968-12.393-3.32-19.76-16.042-16.438-28.436.285-1.06.647-2.08 1.063-3.063-19.535-3.727-38.736-8.592-57.406-14.53 2.69 49.62 16.154 94.04 36.094 126.656 22.366 36.588 52.13 57.78 83.968 57.78 31.838.003 61.602-21.19 83.97-57.78 19.536-31.96 32.846-75.244 35.905-123.656-15.773 4.657-31.894 8.552-48.25 11.656 1.914 4.57 2.415 9.78 1.033 14.938-3.322 12.394-16.045 19.758-28.438 16.437-.732-.195-1.43-.427-2.125-.686l-2.5 26.47-18.594-1.752 5.688-60.125.72-7.5 7.498-.875c29.245-3.407 57.995-9.717 85.657-18.312v-1.594c0-21.573-2.27-42.23-6.064-61.75C351.132 242.653 313.092 250 272.312 250c-43.59 0-83.986-8.658-117.562-22.813zm-87.5 105.968c-10.87.102-21.995 1.22-33.375 3.313 12.695 31.62 33.117 53.07 59 60 16.9 4.523 34.896 2.536 52.813-5.25-4.382-13.89-7.874-28.606-10.344-43.97-21.115-9.623-43.934-14.32-68.094-14.094zm137.5 80.22h130.813c-40.082 44.594-92.623 42.844-130.813 0z"};
var AB_ICO={
STR:'<path fill="currentColor" d="M2.4 17.6c0-3.4 2.4-5.6 6-5.5 1-2.6 4.2-3.4 6.3-1.5l-.5-3.2c-1-.5-1.6-1.6-1.4-2.8.2-1.5 1.5-2.4 3-2.2l2.9.4c1.4.2 2.3 1.4 2.1 2.9l-1.1 8.9c-.5 3.9-3.4 6.4-7.2 6.4H5.6c-1.8 0-3.2-1.5-3.2-3.4z"/><path fill="none" stroke="rgba(0,0,0,.5)" stroke-width=".9" stroke-linecap="round" d="M14.4 6.2h5.6M8.4 12.1c-.3 1.8.3 3.4 1.8 4.4M14.7 10.6c.8 1.4 1 3 .5 4.6"/>',
DEX:'<path fill="currentColor" d="M9.6 3.6h5.2v9.6l5.2 2.1c1.1.4 1.7 1.3 1.7 2.4v2.7H9.6z"/><path fill="currentColor" d="M9 5.4C6 5.2 3.6 3.8 2.2 1.8c.2 2.6 1.3 4.7 3.3 6-1.3.1-2.4-.2-3.4-.9.7 2 2.2 3.3 4.2 3.8-.9.4-1.8.4-2.7.1 1 1.5 2.5 2.3 4.4 2.2H9z"/><path fill="none" stroke="rgba(0,0,0,.5)" stroke-width=".9" stroke-linecap="round" d="M9.6 18h12M9.6 6.6h5.2M12 13.4l2.8-.2"/>',
CON:'<path fill="currentColor" d="M12 21C4.8 15.8 2.2 12.2 2.2 8.5 2.2 5.6 4.4 3.4 7.2 3.4c1.9 0 3.7 1 4.8 2.7 1.1-1.7 2.9-2.7 4.8-2.7 2.8 0 5 2.2 5 5.1 0 3.7-2.6 7.3-9.8 12.5z"/><path fill="none" stroke="rgba(0,0,0,.5)" stroke-width="1.3" stroke-linecap="round" d="M5.2 8.6c0-1.5 1-2.6 2.4-2.7"/><path fill="rgba(0,0,0,.5)" d="M17.2 6.2l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z"/>',
INT:'<path fill="currentColor" d="M11.3 4.3C9.8 2.9 7.3 3.3 6.5 5.2 4.6 5.3 3.3 7 3.8 8.9 2.3 10 2.2 12.3 3.7 13.5 3.1 15.4 4.5 17.3 6.4 17.2c.7 1.7 2.9 2.3 4.3 1.2l.6-.5z"/><path fill="currentColor" d="M12.7 4.3c1.5-1.4 4-1 4.8.9 1.9.1 3.2 1.8 2.7 3.7 1.5 1.1 1.6 3.4.1 4.6.6 1.9-.8 3.8-2.7 3.7-.7 1.7-2.9 2.3-4.3 1.2l-.6-.5z"/><path fill="currentColor" d="M10.8 18.6h2.4l.6 2.9h-3.6z"/><path fill="none" stroke="rgba(0,0,0,.5)" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round" d="M6.5 5.4c.2 1.3 1.1 2.1 2.3 2.1M3.9 9c1.2-.3 2.3.1 2.9 1.1M3.8 13.4c1-.9 2.3-1 3.4-.3M8.7 10.2c-.9 1.1-.8 2.5.2 3.4M6.5 17c.2-1.2 1-2 2.2-2.1M17.5 5.4c-.2 1.3-1.1 2.1-2.3 2.1M20.1 9c-1.2-.3-2.3.1-2.9 1.1M20.2 13.4c-1-.9-2.3-1-3.4-.3M15.3 10.2c.9 1.1.8 2.5-.2 3.4M17.5 17c-.2-1.2-1-2-2.2-2.1"/>',
WIS:'<path fill="currentColor" d="M2.6 12C5 7.8 8.4 5.8 12 5.8s7 2 9.4 6.2c-2.4 4.2-5.8 6.2-9.4 6.2S5 16.2 2.6 12z"/><circle cx="12" cy="12" r="3.6" fill="rgba(0,0,0,.55)"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="13.3" cy="10.7" r=".7" fill="#fff"/>',
CHA:'<path fill="currentColor" opacity=".8" d="M11.2 3.2c2.9 1 6.7 1 9.6 0v6.3c0 3.4-2.1 5.9-4.8 5.9s-4.8-2.5-4.8-5.9z"/><path fill="none" stroke="rgba(0,0,0,.5)" stroke-width=".9" stroke-linecap="round" d="M13.2 7c.6.5 1.5.5 2.1 0M16.8 7c.6.5 1.5.5 2.1 0M14 12.4c1.2-1.2 2.8-1.2 4 0"/><path fill="currentColor" stroke="rgba(0,0,0,.5)" stroke-width=".7" d="M2.8 8.4c2.9 1 6.7 1 9.6 0v6.4c0 3.4-2.1 6-4.8 6s-4.8-2.6-4.8-6z"/><path fill="none" stroke="rgba(0,0,0,.5)" stroke-width=".9" stroke-linecap="round" d="M4.8 12.6c.6-.6 1.5-.6 2.1 0M8.4 12.6c.6-.6 1.5-.6 2.1 0M5.4 16.2c1.3 1.5 3.1 1.5 4.4 0"/>'
};
var SK_ICO={
"Acrobatics":'<circle cx="12" cy="16.6" r="1.7" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" d="M12 12.6 7.4 20.4M12 12.6l4.6 7.8M12 12.6V8M12 8 8.8 2.8M12 8l4.6-3.4"/><path fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" d="M5 21.6h14"/>',
"Animal Handling":'<ellipse cx="12" cy="15.6" rx="4.4" ry="3.8" fill="currentColor"/><ellipse cx="5.8" cy="10.4" rx="1.9" ry="2.5" transform="rotate(-18 5.8 10.4)" fill="currentColor"/><ellipse cx="9.4" cy="6.4" rx="1.9" ry="2.6" transform="rotate(-6 9.4 6.4)" fill="currentColor"/><ellipse cx="14.6" cy="6.4" rx="1.9" ry="2.6" transform="rotate(6 14.6 6.4)" fill="currentColor"/><ellipse cx="18.2" cy="10.4" rx="1.9" ry="2.5" transform="rotate(18 18.2 10.4)" fill="currentColor"/>',
"Arcana":'<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12" r="6.4" fill="none" stroke="currentColor" stroke-width=".6" opacity=".7"/><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" d="M12 5.6 17.6 15.4H6.4Z"/><circle cx="12" cy="12.4" r="1.6" fill="currentColor"/><path stroke="currentColor" stroke-width="1.2" stroke-linecap="round" d="M12 1.6v1.6M21.6 16.6l-1.4-.8M2.4 16.6l1.4-.8"/>',
"Athletics":'<circle cx="16" cy="4.6" r="2.1" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" d="M14.4 7.8 11.4 13.6M13.8 8.8l3.8 1.8 1.6-2.2M13.4 9 9.8 8.4 8.2 10.8M11.4 13.6l4 2.2.6 4.8M11.4 13.6l-2.8 3.2-4.2-.4"/><path fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" opacity=".75" d="M2.2 6.6h4M1.8 10h3.2M2.6 20.6h3.4"/>',
"Deception":'<path fill="currentColor" d="M3 7.6c3 .9 6 .9 9 0 3 .9 6 .9 9 0-.2 4.4-1.8 8.6-5.6 9.6-1.6.4-2.8-.6-3.4-1.8-.6 1.2-1.8 2.2-3.4 1.8C4.8 16.2 3.2 12 3 7.6z"/><path fill="rgba(0,0,0,.6)" d="M5.8 10.6c1-.8 2.6-.8 3.6.2-1 .8-2.6.8-3.6-.2zM14.6 10.8c1-1 2.6-1 3.6-.2-1 1-2.6 1-3.6.2z"/><path fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" d="M21 7.6c1-.2 1.8.6 1.4 1.6M3 7.6C2 7.4 1.2 8.2 1.6 9.2"/>',
"History":'<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M5.6 3.4h12.8M5.6 20.6h12.8"/><path fill="none" stroke="currentColor" stroke-width="1.4" d="M7.2 3.6c0 4.4 4 5.6 4 8.4s-4 4-4 8.4M16.8 3.6c0 4.4-4 5.6-4 8.4s4 4 4 8.4"/><path fill="currentColor" d="M9 7.4h6c-.6 1.6-2 2.4-3 3.4-1-1-2.4-1.8-3-3.4zM8.6 19.2c.6-2 2-2.6 3.4-3.6 1.4 1 2.8 1.6 3.4 3.6z"/>',
"Insight":'<path fill="currentColor" d="M15.6 3.2c-4 0-7 2.8-7.4 6.4l-2 3.4c-.2.4 0 .8.4.8h1.4v2.6c0 1.2 1 2 2.2 2h1.6v2.6h7.4v-4.6c1.8-1.4 2.8-3.4 2.8-5.6 0-4.2-2.8-7.6-6.4-7.6z"/><path fill="rgba(0,0,0,.55)" d="M15.2 6.6l.9 2.1 2.2.2-1.7 1.5.5 2.2-1.9-1.2-1.9 1.2.5-2.2-1.7-1.5 2.2-.2z"/>',
"Intimidation":'<path fill="currentColor" d="M12 3.2c-4.6 0-7.8 3.2-7.8 7.4 0 2.4 1 4.2 2.6 5.4v2.8c0 .8.6 1.4 1.4 1.4h7.6c.8 0 1.4-.6 1.4-1.4V16c1.6-1.2 2.6-3 2.6-5.4 0-4.2-3.2-7.4-7.8-7.4z"/><path fill="rgba(0,0,0,.62)" d="M7.4 10.8c0-1.2 1-2 2.2-1.8 1.2.2 1.8 1.4 1.4 2.4-.4 1-1.6 1.6-2.6 1.2-.6-.4-1-1-1-1.8zM16.6 10.8c0-1.2-1-2-2.2-1.8-1.2.2-1.8 1.4-1.4 2.4.4 1 1.6 1.6 2.6 1.2.6-.4 1-1 1-1.8zM12 13l1.2 2.2h-2.4z"/><path fill="none" stroke="rgba(0,0,0,.62)" stroke-width=".9" d="M9.6 17.4v2.2M12 17.4v2.2M14.4 17.4v2.2"/><path fill="currentColor" d="M5.6 6.4 2.2 1.8l4.8 2.6zM18.4 6.4l3.4-4.6L17 4.4z"/>',
"Investigation":'<circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="10" r="4.4" fill="currentColor" opacity=".22"/><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="m14.6 14.6 5.6 5.6"/><path fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".7" d="M7.2 8.4c.4-1 1.2-1.6 2.2-1.8"/>',
"Medicine":'<path fill="currentColor" d="M3.6 11.6h16.8c0 4-3 7.2-6.8 7.6l.8 1.6H9.6l.8-1.6c-3.8-.4-6.8-3.6-6.8-7.6z"/><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M13 10.2 18.6 3.6"/><path fill="currentColor" d="M5.6 9.8c.4-2 1.8-3.4 3.4-3.6-.2 1.8-1.4 3.2-3.4 3.6zM9.2 9.6c.8-1.4 2-2 3.2-1.8-.6 1.2-1.8 2-3.2 1.8z"/>',
"Nature":'<path fill="currentColor" d="M12 21.4V12M12 12c-5.6.2-8.6-3.6-8-9.2 5.4-.2 8.4 2.8 8 9.2zM12 15.4c4.6.4 7.8-2.4 8-7.6-4.6-.4-7.8 2.4-8 7.6z"/><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M12 21.4V11"/><path fill="none" stroke="rgba(0,0,0,.45)" stroke-width=".8" stroke-linecap="round" d="M11.4 11 6.4 5.4M12.6 14.6l5-5"/>',
"Perception":'<path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M12 3.2v2.2M5.6 5.4l1.4 1.6M18.4 5.4 17 7M2.6 10.4l2 .6M21.4 10.4l-2 .6"/><path fill="currentColor" d="M2.6 15c2.4-3.6 5.8-5.4 9.4-5.4s7 1.8 9.4 5.4c-2.4 3.6-5.8 5.4-9.4 5.4S5 18.6 2.6 15z"/><circle cx="12" cy="15" r="3.4" fill="rgba(0,0,0,.6)"/><circle cx="12" cy="15" r="1.4" fill="currentColor"/>',
"Performance":'<ellipse cx="8.4" cy="15.4" rx="5.6" ry="5.4" transform="rotate(-35 8.4 15.4)" fill="currentColor"/><circle cx="8.6" cy="15.2" r="1.7" fill="rgba(0,0,0,.6)"/><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M11.4 12.4 18.4 5.4"/><path fill="currentColor" d="M17 3.2l3.8 3.8-1.6 1.6-3.8-3.8z"/><path fill="none" stroke="rgba(0,0,0,.5)" stroke-width=".5" d="M5.2 17.4l10.6-10.6M6.2 18.4l10.6-10.6"/>',
"Persuasion":'<path fill="currentColor" d="M4.4 4h15.2c1 0 1.8.8 1.8 1.8v8.6c0 1-.8 1.8-1.8 1.8h-7.8l-5 4.2v-4.2H4.4c-1 0-1.8-.8-1.8-1.8V5.8c0-1 .8-1.8 1.8-1.8z"/><path fill="rgba(0,0,0,.55)" d="M12 14.2s-4-2.4-4-5c0-1.2.9-2 2-2 .8 0 1.6.4 2 1.2.4-.8 1.2-1.2 2-1.2 1.1 0 2 .8 2 2 0 2.6-4 5-4 5z"/>',
"Religion":'<circle cx="12" cy="12" r="4.6" fill="currentColor"/><path fill="currentColor" d="M12 1.6l1.2 4.4h-2.4zM12 22.4l-1.2-4.4h2.4zM1.6 12l4.4-1.2v2.4zM22.4 12l-4.4 1.2v-2.4zM4.6 4.6l3.8 2.4-1.4 1.4zM19.4 19.4 15.6 17l1.4-1.4zM19.4 4.6 17 8.4 15.6 7zM4.6 19.4 7 15.6l1.4 1.4z"/><circle cx="12" cy="12" r="2.2" fill="rgba(0,0,0,.5)"/>',
"Sleight of Hand":'<path fill="currentColor" d="M7.2 9.2h9.6c2 2 3 4.6 3 7.2 0 2.6-2.2 4.4-7.8 4.4s-7.8-1.8-7.8-4.4c0-2.6 1-5.2 3-7.2z"/><path fill="currentColor" d="M8.6 9.2 7.4 5.4c1.6.6 3 .8 4.6.8s3-.2 4.6-.8l-1.2 3.8z"/><path fill="none" stroke="rgba(0,0,0,.6)" stroke-width="1" stroke-linecap="round" d="M7.4 9.4c3 .8 6.2.8 9.2 0"/><circle cx="19.4" cy="5.4" r="2.6" fill="currentColor"/><circle cx="19.4" cy="5.4" r="1.5" fill="none" stroke="rgba(0,0,0,.45)" stroke-width=".7"/><path fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" d="M2.4 4.2 5.6 7.4"/>',
"Stealth":'<path fill="currentColor" d="M12 2.6c-4.6 0-7.6 4-7.6 9.2 0 3.6-1.2 6.4-2.4 8.6h20c-1.2-2.2-2.4-5-2.4-8.6 0-5.2-3-9.2-7.6-9.2z"/><path fill="rgba(0,0,0,.7)" d="M12 7.4c-2.6 0-4.4 2.2-4.4 5.4 0 2.4 1 4.4 2 5.6h4.8c1-1.2 2-3.2 2-5.6 0-3.2-1.8-5.4-4.4-5.4z"/><path fill="currentColor" opacity=".85" d="M9.6 12.6c.6-.4 1.4-.4 2 0-.6.4-1.4.4-2 0zM12.4 12.6c.6-.4 1.4-.4 2 0-.6.4-1.4.4-2 0z"/>',
"Survival":'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.4"/><path fill="currentColor" d="M12 3.6 14 12h-4z"/><path fill="currentColor" opacity=".55" d="M12 20.4 10 12h4z"/><path fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" d="M3 12h2M19 12h2M12 3v.4"/><circle cx="12" cy="12" r="1.3" fill="rgba(0,0,0,.55)"/>'
};
//@data skill_icons
//@data skill_emblems
function skIco(name,ab,cls){var a=ABC[ab],g=SK_GI[name];return '<span class="skico '+(g?(SK_G2[name]?"skg2 ab-"+ab+" ":"")+"skgi sk-"+name.toLowerCase().replace(/[^a-z]+/g,"")+" ":"")+(cls||"")+'" style="--c:'+a[6]+'">'+(SK_G2[name]?SK_G2[name]:g?'<svg viewBox="0 0 512 512" aria-hidden="true"><path fill="currentColor" d="'+g+'"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true">'+(SK_ICO[name]||AB_ICO[ab])+'</svg>')+'</span>'}
function abIco(ab,cls){var a=ABC[ab];return '<span class="skico abico '+(cls||"")+'" style="--c:'+a[6]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+AB_ICO[ab]+'</svg></span>'}

var SLOTS={1:4,2:2};
var CONDS=["Blinded","Charmed","Deafened","Frightened","Grappled","Incapacitated","Invisible","Paralyzed","Petrified","Poisoned","Prone","Restrained","Stunned","Unconscious"];
var CHAOS=["acid","cold","fire","force","lightning","poison","psychic","thunder"];
var TMEL=["acid","cold","fire","lightning","poison","thunder"], BEL=["acid","cold","fire","lightning","poison","psychic","thunder"];
var COL={fire:"#ff6a2b",radiant:"#ffd35a",heal:"#3fd0a2",arcane:"#a48cff",weapon:"#9fb2c4",chaos:"#ee5ad8",ward:"#5aa8ff"};
var ELEM={fire:"#ff6a2b",cold:"#9fe3ff",lightning:"#b9c6ff",acid:"#8ee04a",poison:"#5fd08a",thunder:"#7fa8ff",psychic:"#ff7ad9",force:"#c08cff",radiant:"#ffd35a",arcane:"#a48cff",heal:"#3fd0a2",phys:"#c9d3dc",chaos:"#ee5ad8"};
function cdice(){var L=(typeof S!=="undefined"&&S.charLvl)||3;return 1+(L>=5)+(L>=11)+(L>=17)}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
var ICO={
spear:'<path d="M4 20L16 8"/><path d="M14 4h6v6l-3.5 1-3.5-3.5z" fill="currentColor"/>',
unarmed:'<rect x="7" y="8" width="12" height="10" rx="3"/><path d="M10 8v4M13 8v4M16 8v4M7 15H6a2.5 2.5 0 0 1 0-5h1"/>',
swords:'<path d="M4 3.5l11.5 11.5M20 3.5L8.5 15" stroke-width="2"/><path d="M4 3.5l1 3.2 2.2-2.2zM20 3.5l-1 3.2-2.2-2.2z" fill="currentColor"/><path d="M12.5 17.5l5-5M11.5 17.5l-5-5M17 17l3.5 3.5M7 17l-3.5 3.5" stroke-width="2"/>',
sburst:'<circle cx="12" cy="12" r="3.2" fill="currentColor"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5L19 19M19 5l-3.5 3.5M8.5 15.5L5 19"/>',
firebolt:'<path d="M16 5c.5 2.5 4 4 4 8a5 5 0 0 1-10 0c0-2 1.5-3 2-4.5.8 1 1.2 1.5 2 1.5.5-2 1-3 2-5z" fill="currentColor"/><path d="M2 10h5M3 14h4M2 18h6"/>',
sflame:'<path d="M12 9c.5 2.5 4 4 4 7.5a4 4 0 0 1-8 0c0-3 3-4.5 4-7.5z" fill="currentColor"/><path d="M12 2v3.5M5.5 4L7 6.5M18.5 4L17 6.5"/>',
bward:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
guidance:'<path d="M12 21V11M7.5 15l4.5-4.5 4.5 4.5"/><path d="M12 2l1 2.7 2.7 1-2.7 1-1 2.7-1-2.7-2.7-1 2.7-1z" fill="currentColor"/>',
cflames:'<path d="M12 7.5c.5 2 3 3 3 6a3 3 0 0 1-6 0c0-2 2-3.5 3-6z" fill="currentColor"/><path d="M4 12a8 8 0 0 1 13.5-5.8M20 12a8 8 0 0 1-13.5 5.8"/><path d="M18 2.5v4h-4M6 21.5v-4h4"/>',
thaum:'<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8" fill="currentColor"/><path d="M12 1v2M12 21v2"/>',
retrieve:'<path d="M20 4c-6 0-10 3-11 8"/><path d="M5.5 9l3.5 4 4-3"/><rect x="5" y="16" width="11" height="5" rx="2.5"/>',
bhands:'<path d="M3 21L9 5M3 21L19 10M3 21L15.5 6.5"/><circle cx="9.5" cy="4" r="1.8" fill="currentColor"/><circle cx="16.5" cy="5.5" r="1.8" fill="currentColor"/><circle cx="20" cy="9.5" r="1.8" fill="currentColor"/>',
cbolt:'<path d="M13 2L5 13h5l-2 9 9-12h-5z" fill="currentColor"/><circle cx="19.5" cy="4.5" r="1.3" fill="currentColor"/><circle cx="4" cy="19.5" r="1.3" fill="currentColor"/><circle cx="20" cy="18" r="1" fill="currentColor"/>',
gbolt:'<path d="M3 21L14 10"/><path d="M4 16l-1 5 5-1"/><path d="M17 2l1.4 3.8L22 7l-3.6 1.4L17 12l-1.4-3.6L12 7l3.6-1.2z" fill="currentColor"/>',
cure:'<path d="M12 20.5S4.5 16 4.5 10a4 4 0 0 1 7.5-2 4 4 0 0 1 7.5 2c0 6-7.5 10.5-7.5 10.5z"/><path d="M12 9.5v5M9.5 12h5"/>',
flife:'<path d="M12 20.5S4.5 16 4.5 10a4 4 0 0 1 7.5-2 4 4 0 0 1 7.5 2c0 6-7.5 10.5-7.5 10.5z" stroke-dasharray="3 2.4"/><path d="M9.5 12l2 2 3-3.5"/>',
dmagic:'<circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/><path d="M10 6l1 2.8 2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1z" fill="currentColor"/>',
rebuke:'<path d="M5 2c0 3.5 1 5.5 3.5 6.5M19 2c0 3.5-1 5.5-3.5 6.5"/><path d="M12 8c.7 2.5 4.5 4 4.5 8a4.5 4.5 0 0 1-9 0c0-3 3.5-5 4.5-8z" fill="currentColor"/>',
sray:'<path d="M4 20L21 4M4 20L21 12M4 20L13 3"/><circle cx="4.5" cy="19.5" r="2.5" fill="currentColor"/>',
lresto:'<path d="M12 3c3 4.5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-6.5 6-11z"/><path d="M12 11v6M9 14h6"/>',
A:'<circle cx="12" cy="12" r="9" fill="currentColor"/>',BA:'<path d="M12 3l10 17H2z" fill="currentColor"/>',R:'<path d="M12 2l9 10-9 10-9-10z" fill="currentColor"/>',
die:'<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 8l-5 8h10z" fill="none" opacity=".6"/><path d="M12 2v6M3 7l4 9M21 7l-4 9M12 22l-5-6M12 22l5-6" fill="none" opacity=".35"/>',
star5:'<path d="M12 2.5l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400l-5.900 3.100 1.200-6.500L2.500 9.400l6.600-.9z" fill="currentColor"/>',
star:'<path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" fill="currentColor"/>',
ring:'<circle cx="12" cy="12" r="8" stroke-dasharray="4 3"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',
eye:'<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
shield:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
bolt:'<path d="M13 2L5 13h5l-2 9 9-12h-5z"/>',feet:'<path d="M5 6l6 6-6 6M13 6l6 6-6 6"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
str:'<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',
dex:'<path d="M20 4c-8 0-13 5-14 13l-2 3"/><path d="M20 4c0 7-4 11-11 12M11 11h5"/>',
con:'<path d="M12 20.5S4.5 16 4.5 10a4 4 0 0 1 7.5-2 4 4 0 0 1 7.5 2c0 6-7.5 10.5-7.5 10.5z"/><path d="M6.5 12h3l1.5-2.5 2 5 1.5-2.5h3"/>',
int:'<path d="M2 5h7a3 3 0 0 1 3 3v12a2.5 2.5 0 0 0-2.5-2.5H2zM22 5h-7a3 3 0 0 0-3 3v12a2.5 2.5 0 0 1 2.5-2.5H22z"/>',
wis:'<path d="M19 15A8 8 0 0 1 9 5a8 8 0 1 0 10 10z"/><path d="M17 3l.8 2.2L20 6l-2.2.8L17 9l-.8-2.2L14 6l2.2-.8z" fill="currentColor"/>',
cha:'<path d="M3 18h18M4 18L3 7l5 4 4-6 4 6 5-4-1 11"/><circle cx="12" cy="14" r="1.3" fill="currentColor"/>',
innate:'<circle cx="12" cy="12" r="9" stroke-dasharray="2 2.5"/><path d="M12 6l1.5 4.5L18 12l-4.5 1.5L12 18l-1.5-4.5L6 12l4.5-1.5z" fill="currentColor"/>',
font:'<path d="M12 3c2 3 3.5 4.5 3.5 6.5a3.5 3.5 0 0 1-7 0C8.5 7.5 10 6 12 3z" fill="currentColor"/><path d="M4 15h16l-2 6H6z"/><path d="M8 15c0-1.5 1.5-2.5 4-2.5s4 1 4 2.5"/>',
empower:'<path d="M12 2L5 13h5l-1 9 8-12h-5z" fill="currentColor"/><path d="M20 3v6M17 6h6"/>',
transmute:'<path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/><circle cx="6" cy="8" r="1.5" fill="currentColor"/><circle cx="18" cy="16" r="1.5" fill="currentColor"/>',
book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M12 7c.4 1.6 3 2.5 3 5a3 3 0 0 1-6 0c0-1.8 2-3 3-5z" fill="currentColor"/>',
darkv:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><path d="M14 9.2a3 3 0 1 0 0 5.6 3.5 3.5 0 0 1 0-5.6z" fill="currentColor"/>',
sun:'<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
e_fire:'<path d="M12 2c1 4 7 6 7 12a7 7 0 0 1-14 0c0-3.5 2.5-5.5 3.5-8.5 1.300 1.700 2.200 2.500 3 2.500.8-2.500.5-4.500.5-6z" fill="currentColor"/>',
e_cold:'<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>',
e_lightning:'<path d="M13 2L5 13h5l-2 9 9-12h-5z" fill="currentColor"/>',
e_acid:'<path d="M12 3c3 4.5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-6.5 6-11z" fill="currentColor"/>',
e_poison:'<circle cx="9" cy="14" r="5"/><circle cx="16.5" cy="7.5" r="3"/><circle cx="18" cy="16.5" r="1.800"/>',
e_thunder:'<path d="M8 8a5 5 0 0 0 0 8M5 5a9 9 0 0 0 0 14M16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>',
e_psychic:'<path d="M12 12a1.5 1.5 0 1 1 1.5 1.5 3 3 0 1 1-3-3 4.5 4.5 0 1 1 4.5 4.5 6 6 0 1 1-6-6"/>'
};
var RES={
l1:{g:"gEmber",c:"#ffb07a",p:'<path d="M12 2l8 7-8 13L4 9z"/><path d="M4 9h16M12 2l-3 7 3 13 3-13z" fill="none" opacity=".55"/>'},
l2:{g:"gRuby",c:"#ff9ab5",p:'<path d="M12 1.5l8.5 5v11l-8.5 5-8.5-5v-11z"/><path d="M8 9h8l-4 7z" fill="none" opacity=".7"/><path d="M3.5 6.5L8 9M20.5 6.5L16 9M12 22.5V16" fill="none" opacity=".45"/>'},
sp:{g:"gGold",c:"#ffe7a8",p:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5a4.5 4.5 0 1 1-4.5 4.5 2.6 2.6 0 0 1 4.6-1.6" fill="none" opacity=".75"/>'},
inn:{g:"gViolet",c:"#e2d8ff",p:'<path d="M12 1.5l2.4 8.100L22.5 12l-8.100 2.400L12 22.5l-2.400-8.100L1.5 12l8.100-2.400z"/>'},
hd:{g:"gJade",c:"#c9fbe8",p:'<rect x="2.5" y="2.5" width="19" height="19" rx="5"/><path d="M12 7v10M7 12h10" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>'}};
function ic(n,cls){return '<svg class="ic '+(cls||"")+'" viewBox="0 0 24 24" aria-hidden="true">'+ICO[n]+'</svg>'}
function rico(k,cls){var hg=/^l([3-9])$/.exec(k);if(hg){k="l2";cls=(cls?cls+" ":"")+"gem"+hg[1]}if(typeof ART3!=="undefined"){var r3=ART3.res(k,cls);if(r3)return r3}var R=RES[k];return '<svg class="ic ri '+(cls||"")+'" viewBox="0 0 24 24" style="fill:url(#'+R.g+');color:'+R.c+'">'+R.p+'</svg>'}
function eico(e){return '<svg class="ic" viewBox="0 0 24 24">'+(ICO["e_"+e]||ICO.sburst)+'</svg>'}
function nd(s){return String(s).replace(/ · /g,", ")}
function sj(a){return a.filter(Boolean).map(function(x){x=String(x).trim();return /[.!?)]$/.test(x)?x:x+"."}).join(" ")}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}
function rt(s){return esc(s).replace(/\{(l[1-9]|sp|inn|hd)\}/g,function(m,k){return rico(k)})}
function eye(){return '<span class="eye" tabindex="0" role="button" aria-label="More info">'+ic("eye")+'</span>'}
var SPELLS=[
{id:"spear",name:"Spear",lvl:-1,time:"A",range:"Melee or thrown 20/60 ft",atk:3,dmg:function(){return "1d6+1"},alt:"1d8+1",dtype:"piercing",el:"phys",t:"weapon",an:"a-swing",sum:"Simple weapon, 1d6 + 1 piercing. Pick the Two hands grip to use both hands for 1d8 + 1."},
{id:"unarmed",name:"Unarmed Strike",short:"Unarmed",lvl:-1,time:"A",range:"5 ft",atk:3,dmg:function(){return "2"},dtype:"bludgeoning",el:"phys",t:"weapon",an:"a-swing",sum:"Deal damage, or grapple or shove instead. The target makes a STR or DEX save against DC 11."},
{id:"sburst",name:"Sorcerous Burst",lvl:0,time:"A",range:"120 ft",sorc:1,atk:HIT,special:"burst",dmg:function(){return cdice()+"d8"},dtype:"your choice",el:"arcane",t:"arcane",an:"a-spin",sum:"Pick the element below for free. Every 8 you roll adds another d8, up to 4 extra dice. The roller handles that for you."},
{id:"firebolt",name:"Fire Bolt",lvl:0,time:"A",range:"120 ft",atk:HIT,dmg:function(){return cdice()+"d10"},dtype:"fire",el:"fire",t:"fire",an:"a-flick",sum:"Tiefling legacy cantrip. Lights unattended flammable objects."},
{id:"sflame",name:"Sacred Flame",lvl:0,time:"A",range:"60 ft",save:"DEX",dmg:function(){return cdice()+"d8"},dtype:"radiant",el:"radiant",t:"radiant",an:"a-flick",sum:"The target makes a DEX save or takes the damage. Cover does not help it. From Magic Initiate."},
{id:"bward",name:"Blade Ward",lvl:0,time:"A",range:"Self",sorc:1,conc:1,t:"ward",an:"a-pulse",sum:"For 1 minute, any creature that attacks you subtracts 1d4 from its attack roll."},
{id:"guidance",name:"Guidance",short:"Guid&shy;ance",lvl:0,time:"A",range:"Touch",conc:1,el:"radiant",t:"radiant",an:"a-bob",sum:"Pick a skill. For 1 minute the target adds 1d4 to checks with that skill. From Magic Initiate.",util:"1d4"},
{id:"cflames",name:"Control Flames",lvl:0,time:"A",range:"60 ft",sorc:1,t:"fire",an:"a-spin",sum:"Shape a nonmagical fire that fits in a 5 ft cube. Spread it, snuff it, change its brightness or color, or make simple shapes for up to an hour."},
{id:"thaum",name:"Thaumaturgy",short:"Thauma&shy;turgy",lvl:0,time:"A",range:"30 ft",t:"arcane",an:"a-pulse",sum:"A minor wonder for up to 1 minute. Booming voice, flickering flames, tremors, strange sounds, doors flying open or changed eyes."},
{id:"retrieve",name:"Retrieve",lvl:0,time:"BA",range:"15 ft",sorc:1,t:"arcane",an:"a-bob",sum:"An object of 10 lb or less that nobody is wearing or carrying flies to your open hand."},
{id:"bhands",name:"Burning Hands",lvl:1,time:"A",range:"15 ft cone",sorc:1,save:"DEX",half:1,dmg:function(l){return (3+l-1)+"d6"},dtype:"fire",el:"fire",up:1,t:"fire",an:"a-flick",sum:"Everything in the cone makes a DEX save. Half damage on a success. Sets loose flammable objects alight."},
{id:"cbolt",name:"Chaos Bolt",lvl:1,time:"A",range:"120 ft",sorc:1,atk:HIT,special:"chaos",dmg:function(l){return "2d8+"+l+"d6"},dtype:"random",el:"chaos",up:1,t:"chaos",an:"a-zap",sum:"The d8s pick the damage type. If both d8s match, the bolt leaps to a new target within 30 ft of the first. Make a new attack roll for it."},
{id:"gbolt",name:"Guiding Bolt",lvl:1,time:"A",range:"120 ft",sorc:1,atk:HIT,dmg:function(l){return (4+l-1)+"d6"},dtype:"radiant",el:"radiant",up:1,t:"radiant",an:"a-pulse",sum:"On a hit, the next attack roll against the target before the end of your next turn has Advantage."},
{id:"cure",name:"Cure Wounds",lvl:1,time:"A",range:"Touch",sorc:1,heal:1,dmg:function(l){return (2*l)+"d8+4"},dtype:"healing",el:"heal",up:1,free:"cure",t:"heal",an:"a-pulse",sum:"Restore hit points to a creature you touch. You have one free casting per Long Rest from Magic Initiate."},
{id:"flife",name:"False Life",lvl:1,time:"A",range:"Self",sorc:1,tmp:1,dmg:function(l){return "2d4+"+(4+5*(l-1))},dtype:"temp HP",el:"heal",up:1,t:"heal",an:"a-bob",sum:"Gain temporary HP. They do not stack with other temp HP."},
{id:"dmagic",name:"Detect Magic",lvl:1,time:"A",range:"Self, 30 ft",sorc:1,conc:1,ritual:1,t:"arcane",an:"a-bob",sum:"For 10 minutes you sense magic within 30 ft and can take an Action to see its aura and school. Cast it as a ritual in 10 extra minutes to keep the slot."},
{id:"rebuke",name:"Hellish Rebuke",lvl:1,time:"R",range:"60 ft",save:"DEX",half:1,dmg:function(l){return (2+l-1)+"d10"},dtype:"fire",el:"fire",up:1,free:"rebuke",t:"fire",an:"a-flick",sum:"When a creature you can see within 60 ft damages you. DEX save, half damage on a success. One free casting per Long Rest from your Fiendish Legacy."},
{id:"sray",rays:function(l){return 3+(l-2)},name:"Scorching Ray",short:"Scorch&shy;ing Ray",lvl:2,time:"A",range:"120 ft",sorc:1,atk:HIT,dmg:function(){return "2d6"},dtype:"fire",el:"fire",t:"fire",an:"a-pulse",sum:"Three rays. Roll a separate attack for each and aim them at one target or several."},
{id:"lresto",name:"Lesser Restoration",lvl:2,time:"BA",range:"Touch",sorc:1,t:"heal",an:"a-bob",sum:"End one condition on a creature: Blinded, Deafened, Paralyzed or Poisoned."}
];
var GROUPS=[[0,"Weapons and cantrips"]];for(var gl=1;gl<=9;gl++)GROUPS.push([gl,"Level "+gl]);
/* Traits, in three columns by where they come from. tg are the small tags: an @ name is a live count from traitTag(). */
var FEATS=[
{g:"Sorcerer",from:"class",list:[
{n:"Innate Sorcery",i:"innate",t:"arcane",an:"a-spin",tg:["Bonus Action","@innate"],d:"* 2 per Long Rest {inn}\n* Lasts 10 rounds\n* +1 spell save DC for Sorcerer spells\n* Advantage on Sorcerer spell attacks"},
{n:"Font of Magic",i:"font",t:"radiant",an:"a-bob",tg:["@sp"],d:"* 3 Sorcery Points {sp} per Long Rest\n* 2 {sp} creates a level 1 slot {l1} (Bonus Action)\n* 3 {sp} creates a level 2 slot {l2} (Bonus Action)\n* Convert a slot to {sp} equal to its level (no action)"},
{n:"Empowered Spell",i:"empower",t:"arcane",an:"a-zap",tg:["Costs 1 {sp}"],d:"* Reroll up to 4 damage dice\n* Offered right after a damage roll, once per roll"},
{n:"Transmuted Spell",i:"transmute",t:"arcane",an:"a-pulse",tg:["Costs 1 {sp}"],d:"* Swap damage to acid, cold, fire, lightning, poison or thunder\n* Great when an enemy resists fire"}]},
{g:"Spellfire",from:"subclass",list:[
{n:"Spellfire Burst",i:"sburst",t:"fire",an:"a-spin",tg:["@burst"],d:"* When you spend {sp} on your turn as part of a Magic action or Bonus Action, choose one:\n* Bolstering Flames: you or an ally gains 1d4 + 4 temp HP\n* Radiant Fire: one creature takes 1d4 fire or radiant"},
{n:"Spellfire Spells",i:"book",t:"fire",an:"a-bob",tg:["Always prepared"],d:"* Cure Wounds\n* Guiding Bolt\n* Lesser Restoration\n* Scorching Ray"}]},
{g:"Tiefling and feats",from:"species, origin",list:[
{n:"Fiendish Legacy (Infernal)",i:"rebuke",t:"fire",an:"a-flick",tg:["@rebuke"],d:"* Fire damage to you is halved\n* Fire Bolt at will\n* Hellish Rebuke free once per Long Rest"},
{n:"Otherworldly Presence",i:"thaum",t:"arcane",an:"a-pulse",tg:["At will"],d:"* You know Thaumaturgy\n* It uses Charisma"},
{n:"Darkvision",i:"darkv",t:"ward",an:"a-pulse",tg:["60 ft"],d:"* Darkness looks like dim light, in shades of gray"},
{n:"Magic Initiate (Cleric)",i:"sun",t:"radiant",an:"a-spin",tg:["@cure"],d:"* Guidance and Sacred Flame at will\n* Cure Wounds free once per Long Rest\n* All use Charisma"}]}
];

/* ---------- spell art (48x48, tiered) ---------- */
var ART=(function(){
var DEFS='<linearGradient id="aSkin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4a52"/><stop offset="1" stop-color="#2a181c"/></linearGradient>'+
'<linearGradient id="aFlO" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff8a1f"/><stop offset=".55" stop-color="#ff3d1f"/><stop offset="1" stop-color="#a8120a"/></linearGradient>'+
'<linearGradient id="aFlM" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#ff8a2b"/></linearGradient>'+
'<radialGradient id="aBall" cx=".45" cy=".42" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#fff1a8"/><stop offset=".55" stop-color="#ffab3d"/><stop offset=".85" stop-color="#ff4a1c"/><stop offset="1" stop-color="#b8180c"/></radialGradient>'+
'<linearGradient id="aTail" gradientUnits="userSpaceOnUse" x1="32" y1="16" x2="6" y2="42"><stop offset="0" stop-color="#ffc35a"/><stop offset=".5" stop-color="#ff5a1f" stop-opacity=".75"/><stop offset="1" stop-color="#ff3d1f" stop-opacity="0"/></linearGradient>'+
'<linearGradient id="aHorn" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#1a0c0e"/><stop offset=".6" stop-color="#4a262b"/><stop offset="1" stop-color="#9a6a62"/></linearGradient>'+
'<linearGradient id="aChaos" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5ad8"/><stop offset=".35" stop-color="#a06bff"/><stop offset=".7" stop-color="#5ad8ff"/><stop offset="1" stop-color="#9dff5a"/></linearGradient>'+
'<radialGradient id="aGold" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#fff0b0"/><stop offset=".7" stop-color="#ffc24a"/><stop offset="1" stop-color="#c47a12"/></radialGradient>'+
'<linearGradient id="aBeam" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d0" stop-opacity=".95"/><stop offset="1" stop-color="#ffc24a" stop-opacity="0"/></linearGradient>'+
'<radialGradient id="aHeal" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#eafff7"/><stop offset=".45" stop-color="#5fe0b6"/><stop offset="1" stop-color="#0f6b4f"/></radialGradient>'+
'<radialGradient id="aGhost" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f4efff"/><stop offset=".5" stop-color="#a08af0"/><stop offset="1" stop-color="#34246e"/></radialGradient>'+
'<linearGradient id="aRay" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#fff6d0"/><stop offset=".35" stop-color="#ffb347"/><stop offset="1" stop-color="#ff3d1f"/></linearGradient>'+
'<radialGradient id="aDrop" cx=".38" cy=".45" r=".7"><stop offset="0" stop-color="#f3fffc"/><stop offset=".5" stop-color="#5ce0cb"/><stop offset="1" stop-color="#0d544b"/></radialGradient>'+
'<linearGradient id="aHolyO" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#ff9f1c"/></linearGradient>'+
'<linearGradient id="aHolyBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d0" stop-opacity="0"/><stop offset=".5" stop-color="#fff6d0" stop-opacity=".75"/><stop offset="1" stop-color="#ffd35a" stop-opacity=".15"/></linearGradient>'+
'<radialGradient id="aLens" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f3edff" stop-opacity=".75"/><stop offset=".55" stop-color="#a48cff" stop-opacity=".45"/><stop offset="1" stop-color="#3a2280" stop-opacity=".8"/></radialGradient>'+
'<linearGradient id="aSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f8fc"/><stop offset=".5" stop-color="#9aa9bc"/><stop offset="1" stop-color="#3e4757"/></linearGradient>'+
'<linearGradient id="aWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c08a52"/><stop offset="1" stop-color="#5c3a1c"/></linearGradient>'+
'<radialGradient id="aIris" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe08a"/><stop offset=".55" stop-color="#ff6a2b"/><stop offset="1" stop-color="#8f1d0c"/></radialGradient>'+
'<radialGradient id="aSclera" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#fff8f0"/><stop offset="1" stop-color="#c9b4ae"/></radialGradient>'+
'<radialGradient id="aGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>';
function n(v){return Math.round(v*100)/100}
var FLU=[[.5,1],[.18,1,.05,.78,.12,.55],[.16,.42,.26,.36,.27,.2],[.36,.32,.38,.42,.37,.5],[.42,.36,.47,.2,.5,0],[.6,.2,.72,.3,.7,.47],[.76,.41,.79,.33,.77,.24],[.93,.4,.97,.62,.9,.78],[.84,.93,.7,1,.5,1]];
function fl(x,yb,w,h,fill,op){function P(u,v){return n(x+(u-.5)*w)+","+n(yb-(1-v)*h)}
  var d="M"+P(FLU[0][0],FLU[0][1]);for(var i=1;i<FLU.length;i++){var c=FLU[i];d+=" C"+P(c[0],c[1])+" "+P(c[2],c[3])+" "+P(c[4],c[5])}
  return '<path d="'+d+'Z" fill="'+fill+'"'+(op?' opacity="'+op+'"':'')+'/>'}
function flames(x,yb,w,h,o,m,c){return fl(x,yb,w,h,o||"url(#aFlO)")+fl(x,yb-h*.03,w*.66,h*.7,m||"url(#aFlM)")+fl(x,yb-h*.04,w*.34,h*.4,c||"#fff4c8")}
function emb(pts,col){return pts.map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(p[2]||1)+'" fill="'+(col||"#ffb347")+'"/>'}).join("")}
function glow(cx,cy,r,col,op){return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+col+'" opacity="'+(op||.25)+'"/>'}
function star(cx,cy,R,r,k,fill,rot){var d="";for(var i=0;i<k*2;i++){var a=(rot||0)+i*Math.PI/k-Math.PI/2,rr=i%2?r:R;d+=(i?"L":"M")+n(cx+Math.cos(a)*rr)+","+n(cy+Math.sin(a)*rr)}return '<path d="'+d+'Z" fill="'+fill+'"/>'}
var HAND='<path d="M3,13 Q3,10.5 5.5,10.5 L14,10.5 Q16.5,10.5 16.5,13 L16.5,18.5 Q16.5,23.5 10,23.5 Q3.5,23.5 3.5,18.5 Z"/>'+
  '<rect x="3.3" y="5.5" width="3" height="8.5" rx="1.5"/><rect x="6.6" y="2.5" width="3.1" height="11" rx="1.55"/><rect x="10" y="1.5" width="3.1" height="12" rx="1.55"/><rect x="13.4" y="3.2" width="3" height="10.3" rx="1.5"/>'+
  '<path d="M15.5,17 Q18.8,15.6 20.2,12.6 Q21,10.8 19.6,10.2 Q18.4,9.8 17.4,11.4 L15.2,13.6 Z"/>';
function hand(tx,ty,s,mir,rot){return '<g transform="translate('+tx+' '+ty+')'+(rot?' rotate('+rot+')':'')+' scale('+(mir?-s:s)+' '+s+')"><g fill="url(#aSkin)" stroke="#0f0809" stroke-width=".7">'+HAND+'</g>'+
  '<g fill="#e6d2c4"><ellipse cx="4.8" cy="5.9" rx=".9" ry=".7"/><ellipse cx="8.15" cy="2.9" rx=".9" ry=".7"/><ellipse cx="11.55" cy="1.9" rx=".9" ry=".7"/><ellipse cx="14.9" cy="3.6" rx=".9" ry=".7"/></g>'+
  '<path d="M6,18 l1.6,-1 M9.2,20 l1.6,-1 M12,17 l1.4,-1 M7.5,14.5 l1.2,-.8" stroke="#c0263c" stroke-width=".8" stroke-linecap="round"/></g>'}
function heart(cx,cy,s){return "M"+n(cx)+","+n(cy+.9*s)+" C"+n(cx-1.35*s)+","+n(cy+.05*s)+" "+n(cx-1.05*s)+","+n(cy-1*s)+" "+n(cx)+","+n(cy-.42*s)+" C"+n(cx+1.05*s)+","+n(cy-1*s)+" "+n(cx+1.35*s)+","+n(cy+.05*s)+" "+n(cx)+","+n(cy+.9*s)+"Z"}
function ring(cx,cy,r,col,w,dash,op){return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="'+(w||1)+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+' opacity="'+(op||1)+'"/>'}
var A={
bhands:function(T){var s="";
  if(T>=4)s+=glow(24,14,22,"#ff6a2b",.22);
  if(T===1)s+=flames(11.5,25,8,11)+flames(36.5,25,8,11);
  else if(T===2)s+=flames(24,27,24,24)+flames(10,25,9,13)+flames(38,25,9,13);
  else if(T===3)s+=flames(24,29,38,34)+flames(7,26,12,19)+flames(41,26,12,19)+emb([[6,6,1.2],[42,8,1],[16,2,1],[33,1,1.3]]);
  else s+=flames(24,30,48,44)+flames(5,27,14,24)+flames(43,27,14,24)+emb([[3,3,1.4],[45,4,1.2],[14,-4,1.2],[35,-5,1.5],[24,-10,1.2]],"#ffd36b");
  return s+hand(3,23,1,false)+hand(45,23,1,true)},
firebolt:function(T){var r=[0,6,7.3,8.6,10][T],L=20+5*T,c=.7071,x=32,y=16,s="";
  if(T>=3)s+=glow(x,y,r+6,"#ff6a2b",.25);
  s+='<path d="M'+n(x+c*r)+','+n(y+c*r)+' Q'+n(x-c*L*.45)+','+n(y+c*L*.7)+' '+n(x-c*L)+','+n(y+c*L)+' Q'+n(x-c*L*.7)+','+n(y+c*L*.45)+' '+n(x-c*r)+','+n(y-c*r)+'Z" fill="url(#aTail)"/>';
  for(var i=0;i<1+T;i++){var off=(i-(T)/2)*5;s+='<g transform="rotate('+(225+off*3)+' '+x+' '+y+')">'+fl(x,y+r*.2,r*1.1,r*2+T*1.5,"url(#aFlO)",.9)+'</g>'}
  s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#aBall)"/>';
  if(T>=2)s+=emb([[14,28,1],[19,36,.8],[10,33,.9]].slice(0,T));
  if(T>=4)s+=ring(x,y,r+3,"#ffd36b",1,"2 2.5",.8);
  return s},
rebuke:function(T){var s="";if(T>=3)s+=glow(24,28,20,"#ff3d1f",.22);
  var hl='<path d="M17,41 C10,35 5,25 4.5,8 C9.5,17 14,25 21,34 Z" fill="url(#aHorn)" stroke="#0a0405" stroke-width=".6"/><path d="M6.5,13 C8,22 11,28 16,34" stroke="#c89a8e" stroke-width=".7" fill="none" opacity=".6"/>';
  s+=hl+'<g transform="translate(48 0) scale(-1 1)">'+hl+'</g>';
  s+=flames(24,42,8+5*T,12+8*T);
  if(T>=2)s+=flames(4.8,11,4+T,6+2*T)+flames(43.2,11,4+T,6+2*T);
  if(T>=3)s+=emb([[12,14,1],[36,12,1.1],[24,6,1]]);
  if(T>=4)s+=ring(24,30,17,"#ff8a2b",1,"3 2",.8);
  return s},
cbolt:function(T){var s="",cols=["#8ee04a","#9fe3ff","#ff6a2b","#c08cff","#b9c6ff","#5fd08a","#ff7ad9","#7fa8ff"];
  if(T>=3)s+=glow(24,24,22,"#a06bff",.25);
  s+='<path d="M29,1 L13,24 L22,24 L15,47 L37,18 L27,18 L35,1 Z" fill="url(#aChaos)" stroke="#ffffff" stroke-width=".8" stroke-opacity=".7"/>';
  if(T>=2)s+='<path d="M33,22 L42,26 L38,28 L45,34" stroke="url(#aChaos)" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  var k=2+2*T;for(var i=0;i<k;i++){var a=i/k*6.283+.4,R=19;s+='<circle cx="'+n(24+Math.cos(a)*R)+'" cy="'+n(24+Math.sin(a)*R)+'" r="'+(1.6+T*.25)+'" fill="'+cols[i%8]+'"/>'}
  if(T>=4)s+=ring(24,24,22,"#ffffff",.8,"1 3",.7);
  return s},
gbolt:function(T){var cx=33,cy=14,R=6+2*T,s="";
  s+='<path d="M'+(cx-R*.5)+','+(cy-R*.3)+' L4,44 L'+(cx+R*.3)+','+(cy+R*.5)+'Z" fill="url(#aBeam)"/>';
  if(T>=2)s+=glow(cx,cy,R+5,"#ffd35a",.3);
  if(T>=3)for(var i=0;i<8;i++){var a=i/8*6.283;s+='<line x1="'+n(cx+Math.cos(a)*(R+2))+'" y1="'+n(cy+Math.sin(a)*(R+2))+'" x2="'+n(cx+Math.cos(a)*(R+6))+'" y2="'+n(cy+Math.sin(a)*(R+6))+'" stroke="#fff0b0" stroke-width="1.2" stroke-linecap="round"/>'}
  s+=star(cx,cy,R,R*.38,4,"url(#aGold)")+star(cx,cy,R*.6,R*.25,4,"#ffffff",Math.PI/4);
  if(T>=4)s+=ring(cx,cy,R+9,"#ffd35a",1,"2 2",.8);
  return s},
cure:function(T){var s="",hs=8+2.6*T;
  if(T>=2){s+=glow(24,25,14+T*3,"#3fd0a2",.22+T*.04);var k=T*4;for(var i=0;i<k;i++){var a=i/k*6.283;s+='<line x1="'+n(24+Math.cos(a)*(hs+1))+'" y1="'+n(25+Math.sin(a)*(hs+1))+'" x2="'+n(24+Math.cos(a)*(hs+4+T*1.5))+'" y2="'+n(25+Math.sin(a)*(hs+4+T*1.5))+'" stroke="#bfffe6" stroke-width="'+(i%2?1:1.6)+'" stroke-linecap="round" opacity=".8"/>'}}
  if(T>=3){for(var j=0;j<8;j++){var b=j/8*6.283-1.57,lx=24+Math.cos(b)*(hs+9),ly=25+Math.sin(b)*(hs+9);s+='<ellipse cx="'+n(lx)+'" cy="'+n(ly)+'" rx="4.2" ry="1.9" fill="#4fc98f" stroke="#1d7a52" stroke-width=".5" transform="rotate('+n(b*57.3+90)+' '+n(lx)+' '+n(ly)+')"/>'}}
  if(T>=4)s+=ring(24,25,hs+14,"#ffd35a",1.4,"3 2",.9);
  s+='<path d="'+heart(24,25,hs)+'" fill="url(#aHeal)" stroke="#0b4a37" stroke-width=".8"/>';
  var pw=hs*.5;s+='<path d="M24,'+n(25-pw*.55)+'v'+n(pw*1.1)+'M'+n(24-pw*.55)+',25h'+n(pw*1.1)+'" stroke="#ffffff" stroke-width="'+n(2+T*.6)+'" stroke-linecap="round"/>';
  s+='<ellipse cx="'+n(24-hs*.6)+'" cy="'+n(25-hs*.55)+'" rx="'+n(hs*.22)+'" ry="'+n(hs*.14)+'" fill="#ffffff" opacity=".5"/>';
  if(T>=2){var pp=[[6,10],[42,12],[40,40],[8,40],[24,2]].slice(0,T+1);pp.forEach(function(q){s+='<path d="M'+q[0]+','+(q[1]-2.5)+'v5M'+(q[0]-2.5)+','+q[1]+'h5" stroke="#d8fff0" stroke-width="1.6" stroke-linecap="round"/>'})}
  return s},
flife:function(T){var s="",hs=8+2.4*T;
  if(T>=2){s+=glow(24,25,16+T*2.5,"#a08af0",.28);s+='<path d="M24,'+n(25-hs-8)+' L'+n(24+hs+7)+','+n(25-hs-3)+' L'+n(24+hs+7)+','+n(25+2)+' C'+n(24+hs+7)+','+n(25+hs+2)+' '+n(24+6)+','+n(25+hs+7)+' 24,'+n(25+hs+10)+' C'+n(24-6)+','+n(25+hs+7)+' '+n(24-hs-7)+','+n(25+hs+2)+' '+n(24-hs-7)+','+n(25+2)+' L'+n(24-hs-7)+','+n(25-hs-3)+' Z" fill="#a08af0" fill-opacity="'+(T>=3?.28:.12)+'" stroke="#d9ccff" stroke-width="1.3" stroke-dasharray="'+(T>=3?"0":"3 2")+'"/>'}
  if(T>=3){s+='<path d="M8,40 C4,32 10,28 6,20 M40,40 C44,32 38,28 42,20 M24,4 C20,8 28,10 24,14" stroke="#e2d8ff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".75"/>'}
  if(T>=4)s+=ring(24,25,hs+17,"#c9bcff",1.2,"1.5 2.5",.9);
  s+='<path d="'+heart(27,23,hs*.85)+'" fill="#a08af0" opacity=".3"/>';
  s+='<path d="'+heart(24,26,hs)+'" fill="url(#aGhost)" opacity=".95" stroke="#e2d8ff" stroke-width="1" stroke-dasharray="'+(T>=2?"0":"2.5 1.8")+'"/>';
  s+='<path d="M'+n(24-hs*.45)+','+n(26)+' l'+n(hs*.32)+','+n(hs*.32)+' l'+n(hs*.62)+','+n(-hs*.68)+'" stroke="#ffffff" stroke-width="'+n(2+T*.5)+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  return s},
sray:function(T){var k=2+T,s="";if(T>=2)s+=glow(14,34,10,"#ff6a2b",.3);
  for(var i=0;i<k;i++){var a=-1.25+i*(1.0/(k-1||1)),ex=n(16+Math.cos(a)*34),ey=n(32+Math.sin(a)*34);
    s+='<line x1="16" y1="32" x2="'+ex+'" y2="'+ey+'" stroke="#ff3d1f" stroke-width="4.5" stroke-linecap="round" opacity=".35"/><line x1="16" y1="32" x2="'+ex+'" y2="'+ey+'" stroke="url(#aRay)" stroke-width="2" stroke-linecap="round"/>'+
    '<circle cx="'+ex+'" cy="'+ey+'" r="2.2" fill="#ffd36b"/>'}
  return s+hand(2,30,.9,false,-30)},
lresto:function(T){var s="";if(T>=2)s+=glow(24,28,19,"#59e0c8",.28);
  s+='<path d="M24,4 C30,14 37,21 37,29 A13,13 0 0 1 11,29 C11,21 18,14 24,4 Z" fill="url(#aDrop)" stroke="#0b4a42" stroke-width=".8"/>';
  s+='<path d="M17,27 C17,23 19,20 21,18" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>';
  s+=star(29,30,5,1.6,4,"#ffffff");return s},
sburst:function(T,col){col=col||"#a48cff";var R=10+2.5*T,s="";
  s+=glow(24,24,R+4,col,.25)+star(24,24,R,5+T,6+2*T,col)+star(24,24,R*.62,3+T*.6,6+2*T,"#ffffff",Math.PI/(6+2*T))+'<circle cx="24" cy="24" r="'+(3.2+T*.5)+'" fill="#ffffff"/>';
  if(T>=3)s+=ring(24,24,R+5,col,1.2,"2 2.5",.9);
  return s},
sflame:function(T){var s='<rect x="'+(19-T)+'" y="-2" width="'+(10+2*T)+'" height="40" fill="url(#aHolyBeam)"/>';
  if(T>=2)s+=ring(24,6,4+T,"#fff0b0",1.2,null,.9);
  s+=flames(24,44,12+5*T,16+7*T,"url(#aHolyO)","#fff0b0","#ffffff");
  if(T>=3)s+=emb([[12,20,1],[36,18,1.1],[16,10,.9],[32,8,1]],"#fff0b0");
  return s},
dmagic:function(){return glow(21,20,16,"#a48cff",.25)+'<rect x="30" y="31" width="5" height="15" rx="2" transform="rotate(-45 32 38)" fill="url(#aWood)" stroke="#2a1608" stroke-width=".6"/>'+
  '<circle cx="21" cy="20" r="13" fill="url(#aLens)" stroke="url(#aSteel)" stroke-width="3"/>'+star(21,20,6,2,4,"#f3edff")+'<path d="M13,14 a10,10 0 0 1 7,-4" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>'},
bward:function(){return glow(24,24,21,"#5aa8ff",.25)+'<path d="M24,4 L40,10 L40,24 C40,34 33,40 24,45 C15,40 8,34 8,24 L8,10 Z" fill="url(#aSteel)" stroke="#5aa8ff" stroke-width="1.5"/>'+
  '<path d="M24,9 L35,13.5 L35,24 C35,31 30,35.5 24,39.5 Z" fill="#ffffff" opacity=".25"/>'+star(24,24,7,2.5,4,"#cfe6ff")},
guidance:function(){return glow(24,12,13,"#ffd35a",.35)+star(24,11,8,2.6,4,"url(#aGold)")+star(24,11,4,1.3,4,"#ffffff",Math.PI/4)+hand(14,22,1,false)},
cflames:function(){return '<path d="M8,24 A16,16 0 0 1 35,12" stroke="#ffb347" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M35,6 L36,13 L29,13" fill="none" stroke="#ffb347" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'+
  '<path d="M40,24 A16,16 0 0 1 13,36" stroke="#ffb347" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M13,42 L12,35 L19,35" fill="none" stroke="#ffb347" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'+flames(24,34,14,20)},
thaum:function(){return '<path d="M38,14 a14,14 0 0 1 0,20 M42,10 a20,20 0 0 1 0,28 M10,14 a14,14 0 0 0 0,20 M6,10 a20,20 0 0 0 0,28" stroke="#ffd35a" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>'+
  '<path d="M7,24 C13,13 35,13 41,24 C35,35 13,35 7,24 Z" fill="url(#aSclera)" stroke="#2a181c" stroke-width="1"/><circle cx="24" cy="24" r="8" fill="url(#aIris)"/><ellipse cx="24" cy="24" rx="1.8" ry="6" fill="#120608"/><circle cx="21" cy="21" r="1.6" fill="#ffffff"/>'},
retrieve:function(){return '<path d="M4,14 h9 M2,20 h11 M5,26 h8" stroke="#c9bcff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>'+glow(17,20,8,"#a48cff",.35)+'<circle cx="17" cy="20" r="5" fill="url(#aLens)" stroke="#e2d8ff" stroke-width="1"/>'+hand(26,20,1.05,false,20)},
spear:function(){return '<line x1="7" y1="43" x2="33" y2="17" stroke="#2a1608" stroke-width="4.4" stroke-linecap="round"/><line x1="7" y1="43" x2="33" y2="17" stroke="url(#aWood)" stroke-width="3" stroke-linecap="round"/>'+
  '<path d="M31,19 L36,8 L44,4 L40,12 L29,17 Z" fill="url(#aSteel)" stroke="#2c323c" stroke-width=".8"/><path d="M33,15 L40,7" stroke="#ffffff" stroke-width=".8" opacity=".7"/><path d="M28,20 l3,3 M26.5,21.5 l3,3" stroke="#c9a46a" stroke-width="1.4"/>'},
unarmed:function(){return star(30,18,16,7,8,"#ffd36b")+star(30,18,9,4,8,"#ffffff")+
  '<g fill="url(#aSkin)" stroke="#0f0809" stroke-width=".8"><path d="M8,22 Q8,17 13,17 L28,17 Q32,17 32,21 L32,33 Q32,40 24,40 L15,40 Q8,40 8,33 Z"/></g>'+
  '<path d="M13,17 v7 M18,17 v7 M23,17 v7 M8,26 Q13,24 21,28" stroke="#0f0809" stroke-width=".9" fill="none"/><path d="M11,31 l2,-1 M16,34 l2,-1" stroke="#c0263c" stroke-width=".8" stroke-linecap="round"/>'}
};
var TIERED={bhands:1,firebolt:1,rebuke:1,cbolt:1,gbolt:1,cure:1,flife:1,sray:1,lresto:1,sburst:1,sflame:1};
function art(id,T,col,cls){T=Math.max(1,Math.min(4,T||1));if(typeof ART3!=="undefined"&&ART3.has(id))return ART3.art(id,T,col,cls);if(typeof ART2!=="undefined"&&ART2.has(id))return ART2.art(id,T,col,cls);var f=A[id];if(!f)return null;
  return '<svg class="art '+(cls||"")+'" viewBox="0 0 48 48" aria-hidden="true">'+f(TIERED[id]?T:1,col)+'</svg>'}
return {art:art,defs:DEFS,has:function(id){return !!A[id]},tiered:TIERED,h:{flames:flames,star:star,glow:glow,emb:emb}}})();

function artFor(sp,T,cls){if(sp.book)return bookArt(sp,cls);var col=sp.special==="burst"?ELEM[ui.bel]:null;return ART.art(sp.id,T,col,cls)||'<svg class="ic '+(cls||"")+'" viewBox="0 0 24 24">'+ICO[sp.id]+'</svg>'}
function baseTier(sp){return sp.lvl===0?cdice():1}
(function(){var d=document.querySelector("svg defs");if(d)d.insertAdjacentHTML("beforeend",ART.defs)})();

/* ---------- cast button charge sparks ---------- */
setInterval(function(){if(RM||document.hidden)return;Array.prototype.forEach.call(document.querySelectorAll(".btn.charge:not([disabled])"),function(b){var r=b.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return;FX.rise(b,getComputedStyle(b).getPropertyValue("--ec").trim()||"#ff8a3a",3)})},420);
/* ---------- inventory ---------- */
var ITEMDEF={
spear:{sl:"hand",n:"Spear",t:"Simple weapon",w:1,h:4,wt:3,c:"1 gp",d:"1d6 + 1 piercing, or 1d8 + 1 with two hands. Thrown 20/60 ft.",act:"spear"},
dagger:{sl:"hand",n:"Dagger",t:"Simple weapon",w:1,h:2,wt:1,c:"2 gp",d:"1d4 + 1 piercing. Finesse, light, thrown 20/60 ft.",act:"dagger"},
pelt:{sl:"cloak",n:"Coyote Pelt of Survival",sn:"Coyote Pelt",t:"Custom item",w:2,h:2,wt:0,c:"",skb:{Survival:1},d:"+1 to Survival while you wear it. Smells like wet dog if you get wet."},
sdoll:{n:"Straw doll that looks like me",sn:"Straw doll",t:"Custom item",w:1,h:2,wt:0,c:"",d:"A little straw doll made to look just like you. A keepsake with no effect in play."},
robe:{sl:"body",n:"Robe",t:"Clothing",w:2,h:3,wt:4,c:"1 gp",d:"Acolyte vestments of the Twin Gods."},
book:{n:"Book",t:"Adventuring gear",w:2,h:2,wt:5,c:"25 gp",d:"A book of lore or scripture."},
callig:{n:"Calligrapher's Supplies",sn:"Calligrapher's Supplies",t:"Tools · proficient",w:2,h:2,wt:5,c:"10 gp",d:"Ink, quills and parchment for fine lettering."},
crystal:{sl:"hand",n:"Crystal",t:"Arcane focus",w:1,h:1,wt:1,c:"10 gp",d:"Your spellcasting focus. Hold it in place of material components."},
holy:{sl:"neck",n:"Holy Symbol",t:"Holy symbol",w:1,h:1,wt:0,c:"5 gp",d:"Emblem of the Twin Gods (Lovers)."},
parch:{n:"Parchment",t:"Adventuring gear",w:1,h:1,wt:0,c:"1 sp each",d:"Sheets for writing.",stack:1},
potion:{n:"Potion of Healing",t:"Potion",r:"Common",w:1,h:1,wt:.5,c:"50 gp each",d:"Bonus Action to drink. You regain 2d4 + 2 HP.",stack:1,use:"potion"},
pepper:{n:"Spicy Brother's Flame Thrower Pepper Powder",sn:"Flame Thrower Pepper",t:"Custom item",w:1,h:1,wt:0,c:"",d:"30 ft line of fire, 2d6 fire damage, DC 15 save for half. Or stir it into tea and bluff with Deception.",stack:1,use:"pepper"},
caltrops:{n:"Caltrops",t:"Adventuring gear",w:1,h:1,wt:.1,c:"1 gp per bag of 20",d:"A bag of 20 small spikes. Action (Utilize): cover a 5 ft square. A creature entering it makes a DC 15 DEX save or takes 1 piercing and its Speed drops to 0.",stack:1},
crowbar:{n:"Crowbar",t:"Adventuring gear",w:1,h:3,wt:5,c:"2 gp",d:"Advantage on Strength checks where leverage helps."},
oil:{n:"Oil (flask)",t:"Adventuring gear",w:1,h:1,wt:1,c:"1 sp each",d:"Douse a target. If it takes fire damage before the oil dries, it takes 5 extra fire damage.",stack:1},
rations:{n:"Rations",t:"Adventuring gear",w:2,h:1,wt:2,c:"5 sp each",d:"One day of food each.",stack:1},
rope:{n:"Rope",t:"Adventuring gear",w:2,h:2,wt:5,c:"1 gp",d:"50 ft of hempen rope."},
tinder:{n:"Tinderbox",t:"Adventuring gear",w:1,h:1,wt:1,c:"5 sp",d:"Light a fire. Lighting a torch takes a Bonus Action."},
torch:{sl:"hand",n:"Torch",t:"Adventuring gear",w:1,h:2,wt:1,c:"1 cp each",d:"Burns 1 hour. Bright light 20 ft, dim light 20 ft more.",stack:1},
waterskin:{n:"Waterskin",t:"Adventuring gear",w:1,h:2,wt:5,c:"2 sp",d:"Holds 4 pints of water."}};
var GRIDS={eq:{cols:7,rows:5,name:"On your person",to:"To your person"},bp:{cols:8,rows:5,name:"Backpack",to:"To your backpack",cap:30}};
function defaultInv(){return [
{k:"spear",g:"eq",x:0,y:0,q:1},{k:"dagger",g:"eq",x:1,y:0,q:1},{k:"dagger",g:"eq",x:1,y:2,q:1},{k:"robe",g:"eq",x:2,y:0,q:1},{k:"pelt",g:"worn",s:"cloak",q:1},{k:"book",g:"eq",x:4,y:0,q:1},{k:"callig",g:"eq",x:4,y:2,q:1},
{k:"crystal",g:"eq",x:6,y:0,q:1},{k:"holy",g:"eq",x:6,y:1,q:1},{k:"potion",g:"eq",x:6,y:2,q:2},{k:"pepper",g:"eq",x:6,y:3,q:1},{k:"parch",g:"eq",x:2,y:3,q:10},
{k:"rope",g:"bp",x:0,y:0,q:1},{k:"crowbar",g:"bp",x:2,y:0,q:1},{k:"rations",g:"bp",x:3,y:0,q:10},{k:"torch",g:"bp",x:5,y:0,q:10},{k:"waterskin",g:"bp",x:6,y:0,q:1},{k:"caltrops",g:"bp",x:7,y:0,q:20},{k:"oil",g:"bp",x:7,y:1,q:2},{k:"tinder",g:"bp",x:3,y:1,q:1},{k:"sdoll",g:"bp",x:4,y:1,q:1}]}
var IART=(function(){var H=ART.h;
function sv(W,Hh,inner){return '<svg class="iart" viewBox="0 0 '+W+' '+Hh+'" preserveAspectRatio="xMidYMid meet">'+inner+'</svg>'}
var D={
spear:function(){return sv(24,96,'<line x1="12" y1="93" x2="12" y2="22" stroke="#1a0c04" stroke-width="4.6" stroke-linecap="round"/><line x1="12" y1="93" x2="12" y2="22" stroke="url(#aWood)" stroke-width="3" stroke-linecap="round"/><path d="M12,2 C17,11 16.5,19 12,27 C7.5,19 7,11 12,2Z" fill="url(#aSteel)" stroke="#2c323c" stroke-width=".7"/><path d="M12,5 L12,24" stroke="#ffffff" stroke-width=".7" opacity=".7"/><rect x="9.4" y="26" width="5.2" height="7" rx="1.2" fill="#c9a46a" stroke="#5a3a1c" stroke-width=".5"/><path d="M9.6,28.5h4.8M9.6,31h4.8" stroke="#5a3a1c" stroke-width=".6"/>')},
dagger:function(){return sv(24,48,'<path d="M12,2 L15.2,9 L15,29 L9,29 L8.8,9 Z" fill="url(#aSteel)" stroke="#2c323c" stroke-width=".6"/><path d="M12,5 V27" stroke="#ffffff" stroke-width=".7" opacity=".6"/><rect x="4.5" y="28.5" width="15" height="3.2" rx="1.4" fill="url(#aGold)" stroke="#5a3a1c" stroke-width=".5"/><rect x="10" y="31.5" width="4" height="11" rx="1.2" fill="#5a2a1a" stroke="#2a1008" stroke-width=".5"/><path d="M10,34h4M10,37h4M10,40h4" stroke="#2a1008" stroke-width=".6"/><circle cx="12" cy="44.3" r="2.6" fill="url(#aGold)" stroke="#5a3a1c" stroke-width=".5"/>')},
robe:function(){return sv(48,72,'<defs><linearGradient id="iCloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a2a36"/><stop offset="1" stop-color="#3a0a14"/></linearGradient></defs><path d="M24,3 C16,3 12,9 12,15 L7,23 L3,67 Q24,72 45,67 L41,23 L36,15 C36,9 32,3 24,3Z" fill="url(#iCloth)" stroke="#1a0408" stroke-width=".8"/><path d="M18,14 C18,8 30,8 30,14 C28,18 20,18 18,14Z" fill="#1a0408"/><path d="M24,18 V68" stroke="#d9b35a" stroke-width="1.6"/><path d="M12,15 L7,23 M36,15 L41,23" stroke="#d9b35a" stroke-width="1"/><rect x="13" y="36" width="22" height="3" fill="#d9b35a"/><path d="M5,62 Q24,67 43,62" stroke="#d9b35a" stroke-width="1.2" fill="none"/>')},
book:function(){return sv(48,48,'<defs><linearGradient id="iLeather" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a6234"/><stop offset="1" stop-color="#3e2210"/></linearGradient></defs><rect x="37" y="7" width="5" height="35" rx="1" fill="#efe2c4" stroke="#8a7a5a" stroke-width=".5"/><rect x="6" y="5" width="34" height="38" rx="3" fill="url(#iLeather)" stroke="#1e1006" stroke-width=".8"/><rect x="9" y="8" width="28" height="32" rx="2" fill="none" stroke="#d9b35a" stroke-width=".8" opacity=".8"/><path d="M6,5 h6 l-6,6Z M40,5 h-6 l6,6Z M6,43 h6 l-6,-6Z M40,43 h-6 l6,-6Z" fill="#d9b35a"/>'+H.flames(23,31,12,15)+'<rect x="38" y="20" width="6" height="7" rx="1.5" fill="url(#aGold)"/>')},
callig:function(){return sv(48,48,'<path d="M8,20 h14 v18 a4,4 0 0 1 -4,4 h-6 a4,4 0 0 1 -4,-4Z" fill="#1c1838" stroke="#9aa9bc" stroke-width=".9"/><rect x="11.5" y="13" width="7" height="7" rx="1" fill="#7a5a3a"/><path d="M10,24 h3" stroke="#ffffff" stroke-width="1.2" opacity=".5"/><path d="M44,3 C36,10 28,20 22,34 L20,42 L24,36 C30,24 38,14 44,3Z" fill="#f3ead8" stroke="#9a8a6a" stroke-width=".6"/><path d="M42,6 L23,35" stroke="#9a8a6a" stroke-width=".6"/><path d="M20,42 l2,-4" stroke="#1a1a1a" stroke-width="1.4"/><rect x="26" y="36" width="18" height="8" rx="1" fill="#e8dcc0" stroke="#8a7a5a" stroke-width=".5" transform="rotate(-6 35 40)"/>')},
crystal:function(){return sv(24,24,H.glow(12,12,11,"#a48cff",.35)+'<path d="M12,2 L16,9 L14.5,21 L9.5,21 L8,9Z" fill="url(#aLens)" stroke="#e2d8ff" stroke-width=".7"/><path d="M12,2 L12,21 M8,9 L16,9" stroke="#ffffff" stroke-width=".5" opacity=".6"/><path d="M5,13 L7.5,10 L9,20 L6,20Z M19,12 L17,9.5 L15.5,20 L18.5,20Z" fill="#8a74d6" stroke="#e2d8ff" stroke-width=".5"/>')},
holy:function(){return sv(24,24,'<path d="M6,3 Q12,7 18,3" stroke="#b89a6a" stroke-width=".8" fill="none"/><circle cx="12" cy="14" r="8.5" fill="url(#aGold)" stroke="#5a3a1c" stroke-width=".7"/><path d="M5.5,18 L9,10.5 L12,15 L15,10.5 L18.5,18Z" fill="#3a1a0c"/><path d="M8.5,11.5 l.5,-2 .6,2 M14.4,11.5 l.6,-2 .5,2" stroke="#ff6a2b" stroke-width="1"/><circle cx="12" cy="8.3" r="1.3" fill="#fff6d0"/>')},
parch:function(){return sv(24,24,'<rect x="5" y="7" width="14" height="11" fill="#eadbb4" stroke="#8a7a5a" stroke-width=".6"/><ellipse cx="5" cy="12.5" rx="2" ry="5.8" fill="#d9c79a" stroke="#8a7a5a" stroke-width=".6"/><ellipse cx="19" cy="12.5" rx="2" ry="5.8" fill="#d9c79a" stroke="#8a7a5a" stroke-width=".6"/><path d="M8,10h8M8,12.5h7M8,15h8" stroke="#8a7a5a" stroke-width=".6"/><path d="M11,18 l1,4 1,-4" fill="#b3263a"/>')},
potion:function(){return sv(24,24,'<defs><radialGradient id="iPot" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="#ff9aa6"/><stop offset=".5" stop-color="#e01e3c"/><stop offset="1" stop-color="#6a0716"/></radialGradient></defs>'+H.glow(12,15,10,"#ff4f5e",.3)+'<rect x="10" y="3.5" width="4" height="5.5" rx="1" fill="#cfe6f0" opacity=".8" stroke="#9aa9bc" stroke-width=".5"/><rect x="9.6" y="2" width="4.8" height="3" rx="1" fill="#8a5a32"/><circle cx="12" cy="15" r="7.5" fill="url(#iPot)" stroke="#e8eef2" stroke-width=".8"/><ellipse cx="9.4" cy="12.4" rx="2.2" ry="1.4" fill="#ffffff" opacity=".55"/>')},
pepper:function(){return sv(24,24,'<path d="M7,9 Q5,22 12,22 Q19,22 17,9Z" fill="#a8301a" stroke="#3a0c06" stroke-width=".7"/><path d="M7,9 Q12,6 17,9" fill="#c84a24" stroke="#3a0c06" stroke-width=".6"/><path d="M9,6 Q12,3 15,6" stroke="#d9b35a" stroke-width="1.1" fill="none"/>'+H.flames(12,19,6,8))},
caltrops:function(){return sv(24,24,'<path d="M5,12 Q4,21 12,21 Q20,21 19,12Z" fill="#7a5a3a" stroke="#2a1608" stroke-width=".6"/><path d="M5,12 Q12,9 19,12" fill="#9a7a4a"/>'+H.star(8,7,4,1,4,"url(#aSteel)",.4)+H.star(15,6,4,1,4,"url(#aSteel)")+H.star(12,9.5,3.4,.9,4,"url(#aSteel)",.8))},
crowbar:function(){return sv(24,72,'<path d="M7,6 Q3,10 7.5,13.5 L13,17 L13,66 Q13,70.5 17.5,68.5" fill="none" stroke="#20242c" stroke-width="5" stroke-linecap="round"/><path d="M7,6 Q3,10 7.5,13.5 L13,17 L13,66 Q13,70.5 17.5,68.5" fill="none" stroke="url(#aSteel)" stroke-width="3.2" stroke-linecap="round"/><path d="M12,20 V62" stroke="#ffffff" stroke-width=".7" opacity=".5"/>')},
oil:function(){return sv(24,24,'<path d="M9.5,3 h5 v4 l2.5,3 v10 a2,2 0 0 1 -2,2 h-6 a2,2 0 0 1 -2,-2 v-10 l2.5,-3Z" fill="#b07a2a" stroke="#3a2208" stroke-width=".7"/><rect x="9" y="2" width="6" height="2.5" rx="1" fill="#5a3a1c"/><path d="M12,11 C13.5,13.5 14.5,14.5 14.5,16 a2.5,2.5 0 0 1 -5,0 C9.5,14.5 10.5,13.5 12,11Z" fill="#ffe08a" opacity=".85"/>')},
rations:function(){return sv(48,24,'<rect x="4" y="6" width="40" height="13" rx="5" fill="#c9a06a" stroke="#5a3a1c" stroke-width=".7"/><path d="M15,6 v13 M33,6 v13" stroke="#7a4a1a" stroke-width="2"/><ellipse cx="24" cy="12.5" rx="6" ry="4" fill="#a8743f" stroke="#5a3a1c" stroke-width=".5"/><path d="M20,12 q4,-2 8,0" stroke="#e0b87a" stroke-width=".8" fill="none"/>')},
rope:function(){return sv(48,48,'<circle cx="24" cy="24" r="17" fill="none" stroke="#6a4a22" stroke-width="5"/><circle cx="24" cy="24" r="17" fill="none" stroke="#c9a06a" stroke-width="3.4" stroke-dasharray="2.5 1.5"/><circle cx="24" cy="24" r="11" fill="none" stroke="#6a4a22" stroke-width="5"/><circle cx="24" cy="24" r="11" fill="none" stroke="#c9a06a" stroke-width="3.4" stroke-dasharray="2.5 1.5"/><path d="M41,24 Q46,34 40,44" stroke="#c9a06a" stroke-width="3.4" fill="none" stroke-linecap="round"/>')},
tinder:function(){return sv(24,24,'<rect x="4" y="10" width="16" height="10" rx="1.5" fill="url(#aSteel)" stroke="#2c323c" stroke-width=".6"/><rect x="4" y="7.5" width="16" height="3.5" rx="1" fill="#7d8ca0" stroke="#2c323c" stroke-width=".5"/>'+H.star(17,5,3.5,1,4,"#ffd36b")+'<circle cx="10" cy="15" r="1.4" fill="#2c323c"/>')},
torch:function(){return sv(24,48,'<rect x="10.2" y="18" width="3.6" height="28" rx="1.4" fill="url(#aWood)" stroke="#2a1608" stroke-width=".5"/><rect x="8.5" y="15" width="7" height="6" rx="1.5" fill="#8a6a42" stroke="#3a2208" stroke-width=".5"/>'+H.flames(12,17,12,16))},
waterskin:function(){return sv(24,48,'<path d="M10,3 h4 v6 C21,13 21,20 20,30 C19,40 16,45 12,45 C8,45 5,40 4,30 C3,20 3,13 10,9Z" fill="#8a5a32" stroke="#2a1608" stroke-width=".7"/><rect x="9.5" y="1.5" width="5" height="3" rx="1" fill="#3a2208"/><path d="M7,18 C6,26 7,34 10,40" stroke="#c09060" stroke-width="1" fill="none" opacity=".7"/><path d="M5,22 C10,24 14,24 19,22" stroke="#4a2a12" stroke-width=".8" fill="none"/>')}};
return function(k){return D[k]?D[k]():""}})();
function invWeight(g){var t=0;S.inv.forEach(function(it){if(!g||it.g===g||(g==="eq"&&it.g==="worn"))t+=ITEMDEF[it.k].wt*it.q});return Math.round(t*10)/10}
function fits(g,x,y,w,hh,ex){var G=GRIDS[g];if(x<0||y<0||x+w>G.cols||y+hh>G.rows)return false;for(var i=0;i<S.inv.length;i++){if(i===ex)continue;var o=S.inv[i],d=ITEMDEF[o.k];if(o.g!==g)continue;if(x<o.x+d.w&&x+w>o.x&&y<o.y+d.h&&y+hh>o.y)return false}return true}
var COINS=[["pp","Platinum","#e6eef6"],["gp","Gold","#ffc24a"],["ep","Electrum","#d6e0a0"],["sp","Silver","#c9d3dc"],["cp","Copper","#d0865a"]];
function coinSvg(c){return '<svg class="coin" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.5" fill="'+c+'" stroke="#2a1a0c" stroke-width="1"/><circle cx="10" cy="10" r="6" fill="none" stroke="#2a1a0c" stroke-width=".8" opacity=".5"/><ellipse cx="7.5" cy="7" rx="2.5" ry="1.5" fill="#ffffff" opacity=".45"/></svg>'}
function renderInv(){var box=$("#inv");if(!box)return;var tot=Math.round((invWeight()+5)*10)/10,cap=ABC.STR[2]*15,worth=purse(),fk=invFocusKey();
  var h='<div class="invtop"><div class="coins">'+COINS.map(function(c){return '<label class="cn"'+tipAttr(c[1]+" pieces","Tap the number to edit it.")+'>'+coinSvg(c[2])+'<input type="number" min="0" data-coin="'+c[0]+'" value="'+(S.coins[c[0]]||0)+'" aria-label="'+c[1]+'"><span>'+c[0]+'</span></label>'}).join("")+'</div>'+
    '<div class="worth"'+tipAttr("Purse total","All your coins counted in gold.\n* 1 pp | 10 gp\n* 1 ep | 0.5 gp\n* 1 sp | 0.1 gp\n* 1 cp | 0.01 gp")+'>'+coinSvg("#ffc24a")+'Worth <b>'+worth+'</b> gp</div></div>';
  h+='<div class="iv2"><div class="iv2L"><div class="bagh ivh"><b'+tipAttr("Equipped","Drag gear from your bags onto a slot, or tap a slot to see what fits.")+'>'+ic("shield")+'Equipped</b></div>'+renderDoll()+'</div><div class="iv2R">';
  h+='<div class="ivcarry"><div class="bagh ivh"><b>'+bagIcon()+'Carried</b><button class="btn addit" data-own="new">Add item</button></div><div class="wbar'+(tot>cap?" over":"")+'"'+tipAttr("Carrying weight","How much you can carry is 15 × your Strength score.\n* On your person | "+invWeight("eq")+" lb\n* In the backpack | "+invWeight("bp")+" lb\n* The backpack itself | 5 lb\n* = Carried | "+tot+" lb\n* Limit (15 × "+ABC.STR[2]+") | "+cap+" lb\nCoins are not counted.")+'><span>'+ic("str")+'<b>'+tot+'</b> / '+cap+' lb</span><div class="bar"><i style="width:'+Math.min(100,tot/cap*100)+'%"></i></div><small>'+(tot>cap?(Math.round((tot-cap)*10)/10)+' lb too heavy':(Math.round((cap-tot)*10)/10)+' lb free')+'</small></div></div>';
  var qk=[];S.inv.forEach(function(it,i){var U=IUSE[it.k]||[];if(it.q>0&&U.some(function(u){return u.c===1&&u.b})&&!qk.some(function(j){return S.inv[j].k===it.k}))qk.push(i)});
  if(qk.length)h+='<div class="ivq"><div class="bagh ivh sub"><b'+tipAttr("Combat items","Everything you are carrying that has a use in combat. Pick one to see what it does.")+'>'+ic("spear")+'Combat items</b></div><div class="ivqr">'+qk.map(function(i){var it=S.inv[i],D=ITEMDEF[it.k];return '<button class="qk'+(ui.invSel===i?" sel":"")+'" data-pick="'+i+'" data-itip="'+i+'" data-tip="1" aria-pressed="'+(ui.invSel===i)+'"><span class="qki">'+IART(it.k)+(it.q>1?'<b class="iq">'+it.q+'</b>':'')+'</span><span class="qkn">'+esc(D.sn||D.n)+'</span></button>'}).join("")+'</div></div>';
  h+='<div class="bags">';["eq","bp"].forEach(function(g){var G=GRIDS[g],w=invWeight(g),over=G.cap&&w>G.cap;
    h+='<div class="bag"><div class="bagh"><b>'+(g==="bp"?bagIcon():ic("shield"))+G.name+'</b><em class="'+(over?"over":"")+'"'+(over?tipAttr("Over capacity","A backpack holds 30 lb and you have "+w+" lb inside. Move something to your person or ask your DM. This limit is separate from how much you can carry."):"")+'>'+w+(G.cap?" / "+G.cap:"")+' lb'+(over?' · '+(Math.round((w-G.cap)*10)/10)+' over':'')+'</em></div>'+(G.cap?'<div class="bcap'+(over?" over":"")+'"><i style="width:'+Math.min(100,w/G.cap*100)+'%"></i></div>':'<div class="bcap none"></div>')+'<div class="igrid" data-grid="'+g+'" data-cols="'+G.cols+'" style="--cols:'+G.cols+';--rows:'+G.rows+'">';
    S.inv.forEach(function(it,i){if(it.g!==g)return;var d=ITEMDEF[it.k];h+='<div class="it'+(ui.invSel===i?" sel":"")+(d.use&&it.q>0?" usable":"")+(it.q<1?" none":"")+'" tabindex="0" role="button" aria-label="'+esc(d.n)+(it.q!==1?", "+it.q:"")+'" data-it="'+i+'" data-itip="'+i+'" style="grid-column:'+(it.x+1)+' / span '+d.w+';grid-row:'+(it.y+1)+' / span '+d.h+'"'+tipAttr(d.n,d.t+(it.q>1?", ×"+it.q:"")+"\n"+d.d)+'>'+IART(it.k)+(it.q!==1?'<b class="iq">'+it.q+'</b>':'')+'</div>'});
    h+='</div></div>'});h+='</div>';
  var LG=[["worn","Equipped"],["eq","On your person"],["bp","Backpack"]],n=S.inv.filter(function(it){return it.q>0}).length;
  h+='<div class="ivl"><div class="bagh ivh sub"><b'+tipAttr("All items","Every item by name, sorted by where it is. Pick one to open it.")+'>'+ic("book")+'All items</b><em>'+n+' items</em></div>'+(!ui.invAll?"":'<div class="ivlc" id="ivlc">'+LG.map(function(g){var R=[];S.inv.forEach(function(it,i){if(it.g===g[0])R.push(i)});if(!R.length)return "";R.sort(function(x,y){return ITEMDEF[S.inv[x].k].n<ITEMDEF[S.inv[y].k].n?-1:1});
    return '<div class="ivlg"><h4>'+g[1]+'</h4>'+R.map(function(i){var it=S.inv[i],D=ITEMDEF[it.k],w=Math.round(D.wt*it.q*10)/10;return '<button class="lrow'+(ui.invSel===i?" sel":"")+(it.q<1?" none":"")+'" data-pick="'+i+'" data-itip="'+i+'" data-tip="1" aria-pressed="'+(ui.invSel===i)+'"><span class="lmi">'+IART(it.k)+'</span><span class="ln">'+esc(D.sn||D.n)+(g[0]==="worn"?' <i>'+SLOTN[it.s][1]+'</i>':'')+'</span>'+(it.q<1?'<span class="lq">None left</span>':it.q>1?'<span class="lq">×'+it.q+'</span>':'')+'<span class="lw">'+w+' lb</span></button>'}).join("")+'</div>'}).join("")+'</div>')+'<button class="btn ivall" data-act="invAll" aria-expanded="'+!!ui.invAll+'">'+(ui.invAll?"Close the list":"Show all "+n+" items")+'</button></div>';
  h+='</div></div>';
  box.innerHTML=h;if(!dockOn())box.appendChild(INVD);renderInvDetail();invFocusBack(fk)}
function bagIcon(){return '<svg class="ic" viewBox="0 0 24 24"><path d="M8 8a4 4 0 0 1 8 0"/><rect x="4" y="8" width="16" height="13" rx="3"/><path d="M4 13h16M10 13v3h4v-3"/></svg>'}
function renderInvDetail(){var d=$("#invd");if(!d)return;var ob=d.querySelector(".ibody"),ok_=d.dataset.k,ot=ob?ob.scrollTop:0,nk=ui.slotSel&&ui.invSel==null?"s"+ui.slotSel:"i"+ui.invSel;d.dataset.k=nk;drawInvDetail(d);if(ok_===nk&&ot){var nb=d.querySelector(".ibody");if(nb)nb.scrollTop=ot}}
function drawInvDetail(d){if(ui.slotSel&&ui.invSel==null){renderSlotDetail(d);dockState();return}var i=ui.invSel,it=S.inv[i];if(i==null||!it){d.innerHTML='';dockState();return}
  var D=ITEMDEF[it.k],a="",U=IUSE[it.k]||[],ux="";
  function grp(cv,lab,icn){var L=U.map(function(u,n){return [u,n]}).filter(function(x){return x[0].c===cv});if(!L.length)return "";
    return '<div class="ugrp"><span class="ul">'+icn+lab+'</span>'+L.map(function(x){var u=x[0],n=x[1];return '<button class="uchip'+(ui.invUse===n?" on":"")+(u.b?" act":"")+'" data-iu="'+i+'|'+n+'">'+(u.t==="A"||u.t==="BA"?ic(u.t,"tm "+u.t):u.t==="time"?HGI:'')+u.n+'</button>'}).join("")+'</div>'}
  var uh=grp(1,"In combat",ic("spear"))+grp(0,"Out of combat",ic("darkv"));
  var cu=U[ui.invUse];if(cu)ux='<div class="ubox"><div class="uhd"><b>'+cu.n+'</b><span class="ucost">'+useCost(cu)+'</span></div><ul>'+cu.d.split("\n").map(function(l){return '<li>'+rt(esc(l.replace(/^\* /,"")))+'</li>'}).join("")+'</ul>'+(cu.b?'<div class="acts">'+cu.b.map(function(b,bi){return '<button class="btn '+(bi?"":"hot")+'" data-iux="'+b[1]+'|'+i+'"'+(it.q<1&&b[1]!=="x:calup"?" disabled":"")+'>'+b[0]+'</button>'}).join("")+'</div>':'')+'</div>';
  if(it.g==="worn")a+='<button class="btn" data-uneq="'+i+'">'+ic("x")+'Unequip ('+SLOTN[it.s][1].toLowerCase()+')</button>';
  else if(D.sl){if(D.sl==="hand"){a+='<button class="btn hot" data-eq="'+i+'|main">'+sIco("hand")+'Equip (main hand)</button><button class="btn" data-eq="'+i+'|off">Equip (off hand)</button>'}else{var tsl=SLOTS_EQ.filter(function(x){return x[2]===D.sl})[0][0];a+='<button class="btn hot" data-eq="'+i+'|'+tsl+'">'+sIco(D.sl)+'Equip ('+SLOTN[tsl][1].toLowerCase()+')</button>'}}
  if(D.stack)a+='<div class="seg qty"><button data-iq="'+i+'|-1" aria-label="One less">−</button><span class="num">'+it.q+'</span><button data-iq="'+i+'|1" aria-label="One more">+</button></div>';
  if(D.own)a+='<button class="btn" data-own="edit:'+i+'">Edit</button>';a+='<button class="btn ghost" data-own="del:'+i+'"'+tipAttr("Remove","* Takes it off your sheet, for when you sell, lose or give it away\n* You can undo it")+'>Remove</button>';
  d.innerHTML=nd('<div class="idc"><span class="grab" aria-hidden="true"></span><button class="dx" data-act="invClose" aria-label="Close item">'+ic("x")+'</button><div class="ibody"><div class="ibig">'+IART(it.k)+'</div><h3'+(D.n.length>24?' class="lng"':'')+'>'+esc(D.n)+(it.q>1?' <span class="tag l">×'+it.q+'</span>':'')+'</h3><div class="dchips"><span class="dchip">'+D.t+'</span><span class="dchip">'+ic("str")+(Math.round(D.wt*it.q*10)/10)+' lb</span>'+(D.c?'<span class="dchip">'+coinSvg("#ffc24a")+D.c+'</span>':'')+'<span class="dchip">'+(it.g==="worn"?"Equipped: "+SLOTN[it.s][1]:it.g==="bp"?"In backpack":"On your person")+'</span></div><p class="sum">'+esc(D.d)+'</p>'+cmpHTML(i)+(a?'<div class="acts">'+a+'</div>':'')+(uh?'<div class="uses">'+uh+'</div>'+ux:'')+'</div></div>');dockState()}
var drag=null;
document.addEventListener("pointerdown",function(e){var el=e.target.closest(".it");if(!el||e.button>0||el.classList.contains("ghost"))return;var i=+el.dataset.it,r=el.getBoundingClientRect();
  if(el.classList.contains("worn")){var ig=document.querySelector(".igrid"),cl=ig?ig.getBoundingClientRect().width/+ig.dataset.cols:44,DD=ITEMDEF[S.inv[i].k];
    drag={i:i,el:el,sx:e.clientX,sy:e.clientY,ox:cl/2,oy:cl/2,co:[0,0],moved:false,w:DD.w*cl,h:DD.h*cl,tgt:null,worn:1};e.preventDefault();return}
  var g=el.parentElement,gr=g.getBoundingClientRect(),cell=gr.width/+g.dataset.cols;
  drag={i:i,el:el,sx:e.clientX,sy:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,co:[Math.floor((e.clientX-r.left)/cell),Math.floor((e.clientY-r.top)/cell)],moved:false,w:r.width,h:r.height,tgt:null};el.setPointerCapture&&el.setPointerCapture(e.pointerId)});
document.addEventListener("pointermove",function(e){if(!drag)return;if(!drag.moved){if(Math.abs(e.clientX-drag.sx)+Math.abs(e.clientY-drag.sy)<6)return;drag.moved=true;(function(){var k=S.inv[drag.i]&&S.inv[drag.i].k;document.body.classList.add("dragging-item");Array.prototype.forEach.call(document.querySelectorAll(".eslot"),function(x){x.classList.toggle("can",!!(k&&accepts(x.dataset.slot,k)))})})();tipEl.hidden=true;
    var gh=drag.el.cloneNode(true);gh.className="it ghost";gh.removeAttribute("style");gh.style.width=drag.w+"px";gh.style.height=drag.h+"px";document.body.appendChild(gh);drag.gh=gh;drag.el.classList.add("dragging")}
  drag.gh.style.left=(e.clientX-drag.ox)+"px";drag.gh.style.top=(e.clientY-drag.oy)+"px";
  var g=null,es=null;Array.prototype.forEach.call(document.querySelectorAll(".igrid"),function(x){var b=x.getBoundingClientRect();if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)g=x});
  Array.prototype.forEach.call(document.querySelectorAll(".eslot"),function(x){x.classList.remove("dok","dbad");var b=x.getBoundingClientRect();if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)es=x});
  var fp=document.querySelector(".ifp");if(fp)fp.remove();drag.tgt=null;
  if(es){var okk=accepts(es.dataset.slot,S.inv[drag.i].k);es.classList.add(okk?"dok":"dbad");if(okk)drag.tgt={slot:es.dataset.slot};return}
  if(!g)return;
  var gr=g.getBoundingClientRect(),cell=gr.width/+g.dataset.cols,D=ITEMDEF[S.inv[drag.i].k],cx=Math.floor((e.clientX-gr.left)/cell)-drag.co[0],cy=Math.floor((e.clientY-gr.top)/cell)-drag.co[1],ok=fits(g.dataset.grid,cx,cy,D.w,D.h,drag.i);
  fp=document.createElement("div");fp.className="ifp "+(ok?"ok":"bad");fp.style.gridColumn=(Math.max(0,cx)+1)+" / span "+D.w;fp.style.gridRow=(Math.max(0,cy)+1)+" / span "+D.h;g.appendChild(fp);if(ok)drag.tgt={g:g.dataset.grid,x:cx,y:cy}});
document.addEventListener("pointerup",function(e){if(!drag)return;document.body.classList.remove("dragging-item");Array.prototype.forEach.call(document.querySelectorAll(".eslot.can"),function(x){x.classList.remove("can")});var d=drag;drag=null;var fp=document.querySelector(".ifp");if(fp)fp.remove();
  Array.prototype.forEach.call(document.querySelectorAll(".eslot"),function(x){x.classList.remove("dok","dbad")});
  if(!d.moved&&d.held)return;
  if(!d.moved){invFrom=null;if(ui.invSel!==d.i)ui.invUse=null;ui.invSel=d.i;ui.slotSel=null;if(d.worn){renderInv();bringIntoView(document.querySelector("#invd .idc"));return}Array.prototype.forEach.call(document.querySelectorAll(".it.sel"),function(x){x.classList.remove("sel")});d.el.classList.add("sel");renderInvDetail();bringIntoView(document.querySelector("#invd .idc"));return}
  if(d.gh)d.gh.remove();d.el.classList.remove("dragging");
  tipEl.hidden=true;if(d.tgt&&d.tgt.slot){equip(d.i,d.tgt.slot);return}
  if(d.tgt&&S.inv[d.i].g==="worn"){unequip(d.i,d.tgt);return}
  if(d.tgt){var it=S.inv[d.i],moved=it.g!==d.tgt.g;mut(function(){it.g=d.tgt.g;it.x=d.tgt.x;it.y=d.tgt.y;if(!phoneOn())ui.invSel=d.i},moved?{k:"note",icon:"item:"+it.k,title:"Moved "+ITEMDEF[it.k].n,brk:GRIDS[d.tgt.g].to}:null);renderInv();var ne=document.querySelector('.it[data-it="'+d.i+'"]');if(ne){ne.classList.add("drop");FX.burst(ne,"#ffd27a",10,3)}}});
document.addEventListener("change",function(e){var c=e.target.dataset&&e.target.dataset.coin;if(!c)return;var v=parseInt(e.target.value,10);if(!(v>=0)||v===(S.coins[c]||0)){e.target.value=S.coins[c]||0;return}remember("Coins: "+v+" "+c);S.coins[c]=v;e.target.value=v;log({k:"note",title:"Coins: "+v+" "+c});save();var wb=document.querySelector("#inv .worth b");if(wb)wb.textContent=purse()});
/* keyboard: Enter or Space opens a bag item or an equipment slot */
document.addEventListener("keydown",function(e){if(e.key!=="Enter"&&e.key!==" ")return;var el=e.target;if(!el.classList||!(el.classList.contains("it")||el.classList.contains("eslot"))||!el.closest("#inv"))return;e.preventDefault();invFrom=null;var w=el.classList.contains("eslot")?el.querySelector(".it"):el;ui.invUse=null;if(w){ui.invSel=+w.dataset.it;ui.slotSel=null}else{ui.invSel=null;ui.slotSel=el.dataset.slot}renderInv();focusCard()});
function focusCard(){var c=document.querySelector("#invd .idc .dx");if(c)c.focus({preventScroll:true})}
function purse(){var C=S.coins;return Math.round(((C.pp||0)*10+(C.gp||0)+(C.ep||0)/2+(C.sp||0)/10+(C.cp||0)/100)*100)/100}
/* the inventory is redrawn on every change, so put the focus back on the same control */
function invFocusKey(){var a=document.activeElement;if(!a||!a.closest||!a.closest("#inv,#invd"))return null;var d=a.dataset||{},q=["coin","pick","slot","it","iu","iux","iq","eq","uneq","act"];for(var i=0;i<q.length;i++)if(d[q[i]]!=null)return {q:'[data-'+q[i]+'="'+d[q[i]]+'"]',c:a.classList.contains("lrow")?".lrow":a.classList.contains("qk")?".qk":""};return null}
function invFocusBack(k){if(!k)return;var e=document.querySelector("#inv "+k.c+k.q)||document.querySelector("#invd "+k.q);if(e&&document.activeElement!==e)e.focus({preventScroll:true})}



/* ---------- equipment (paper doll) ---------- */
var SLOTS_EQ=[["head","Head","head"],["neck","Neck","neck"],["cloak","Cloak","cloak"],["body","Body","body"],["hands","Hands","hands"],["waist","Waist","waist"],["feet","Feet","feet"],["ring1","Ring","ring"],["ring2","Ring","ring"],["main","Main hand","hand"],["off","Off hand","hand"]];
var SLOTN={};SLOTS_EQ.forEach(function(x){SLOTN[x[0]]=x});
var SICO={head:'<path d="M5 15c0-5 3-9 7-9s7 4 7 9"/><path d="M4 15h16v3H4z"/><path d="M12 6V3"/>',neck:'<path d="M6 3c0 6 3 9 6 9s6-3 6-9"/><circle cx="12" cy="16" r="3.5"/>',cloak:'<path d="M8 3h8l3 18H5z"/><path d="M10 3c0 3 4 3 4 0"/>',body:'<path d="M7 4l-4 4 3 3v10h12V11l3-3-4-4h-3a2 2 0 0 1-4 0z"/>',hands:'<path d="M8 21v-7L5 10l1.5-1L9 11V4h2v7h1V3h2v8h1V5h2v9c0 4-2 7-5 7z"/>',waist:'<rect x="3" y="9" width="18" height="6" rx="1"/><rect x="10" y="8" width="5" height="8" rx="1"/>',feet:'<path d="M7 3h5v10l7 3v4H6z"/><path d="M6 17h13"/>',ring:'<circle cx="12" cy="14" r="6"/><path d="M9 6l3-3 3 3-3 2z"/>',hand:'<path d="M14 3l7 0 0 7-9 9-3-3-2 2-2-2 2-2-3-3z"/><path d="M5 19l-2 2"/>'};
function sIco(t){return '<svg class="ic" viewBox="0 0 24 24">'+SICO[t]+'</svg>'}
var ATTUNE_MAX=3;
function applyDefaultEquip(st){var want={main:"spear",off:"crystal",body:"robe",neck:"holy"};for(var sl in want){if(st.inv.some(function(it){return it.g==="worn"&&it.s===sl}))continue;for(var i=0;i<st.inv.length;i++){var it=st.inv[i];if(it.k===want[sl]&&it.g!=="worn"){it.g="worn";it.s=sl;break}}}st.eqvDone=1}
function worn(sl){for(var i=0;i<S.inv.length;i++)if(S.inv[i].g==="worn"&&S.inv[i].s===sl)return i;return -1}
function accepts(sl,k){var D=ITEMDEF[k];return !!(D&&D.sl&&D.sl===SLOTN[sl][2])}
function findSpot(k,ex){var D=ITEMDEF[k];var gs=["eq","bp"];for(var a=0;a<2;a++){var G=GRIDS[gs[a]];for(var y=0;y<G.rows;y++)for(var x=0;x<G.cols;x++)if(fits(gs[a],x,y,D.w,D.h,ex))return {g:gs[a],x:x,y:y}}return null}
function calcAC(){var b=worn("body"),D=b>=0?ITEMDEF[S.inv[b].k]:null,dex=ABC.DEX[3],sh=S.act.shield?5:0,st=sh?" + 5 Shield":"";if(D&&D.ac){var dx=Math.min(dex,D.dexMax==null?99:D.dexMax);return {ac:D.ac+dx+sh,base:D.ac,from:D.n,dex:dx,sh:sh,why:D.n+" "+D.ac+" + "+dx+" DEX"+st}}var ba=S.mage?13:10;return {ac:ba+dex+sh,base:ba,from:S.mage?"Mage Armor":"Base",dex:dex,sh:sh,why:ba+" + "+dex+" DEX, "+(S.mage?"Mage Armor":"no armor")+st}}
function equip(i,sl){var it=S.inv[i];if(!it||!accepts(sl,it.k)){toastMsg("That doesn't go in the "+SLOTN[sl][1].toLowerCase()+" slot");return false}
  var j=worn(sl);if(j===i)return true;if(it.q<1){toastMsg("No "+ITEMDEF[it.k].n.toLowerCase()+" left");return false}var from={g:it.g,x:it.x,y:it.y,s:it.s},ok=true;
  mut(function(){if(it.q>1&&ITEMDEF[it.k].stack&&from.g!=="worn"){it.q--;it={k:it.k,g:"none",q:1};S.inv.push(it);i=S.inv.length-1;from={g:"none"}}
    if(j>=0){var o=S.inv[j];if(from.g==="worn"&&accepts(from.s,o.k)){o.s=from.s}else if(from.g!=="worn"&&from.g!=="none"&&fits(from.g,from.x,from.y,ITEMDEF[o.k].w,ITEMDEF[o.k].h,i)){o.g=from.g;o.x=from.x;o.y=from.y;delete o.s}else if(stackHome(o)){}else{var sp=findSpot(o.k,i);if(!sp){ok=false;return}o.g=sp.g;o.x=sp.x;o.y=sp.y;delete o.s}}
    if(ok){it.g="worn";it.s=sl;S.inv=S.inv.filter(function(z){return z.g!=="gone"});ui.invSel=S.inv.indexOf(it);ui.slotSel=null}},{k:"note",icon:"item:"+it.k,title:"Equipped "+ITEMDEF[it.k].n,brk:SLOTN[sl][1]});
  if(!ok){var hb=hist.pop();if(hb){S=JSON.parse(hb.s);addGear();histSave();save();render()}toastMsg("No room in your bags to swap that out")}
  renderInv();var se=document.querySelector('.eslot[data-slot="'+sl+'"]');if(se){se.classList.add("pulse");FX.burst(se,"#ffc24a",16,3)}return ok}
/* a stackable item goes back to its stack if there is one */
function stackHome(o){if(!ITEMDEF[o.k].stack)return false;var h=S.inv.filter(function(z){return z!==o&&z.k===o.k&&(z.g==="eq"||z.g==="bp")})[0];if(!h)return false;h.q+=o.q;o.g="gone";return h}
function unequip(i,to){var it=S.inv[i];if(!it||it.g!=="worn")return;
  if(ITEMDEF[it.k].stack&&S.inv.some(function(z){return z!==it&&z.k===it.k&&z.g!=="worn"})){mut(function(){var h=stackHome(it);S.inv=S.inv.filter(function(z){return z.g!=="gone"});ui.invSel=S.inv.indexOf(h)},{k:"note",icon:"item:"+it.k,title:"Unequipped "+ITEMDEF[it.k].n,brk:"Back to the stack"});renderInv();return}var sp=to||findSpot(it.k,i);if(!sp){toastMsg("No room in your bags. Make space first.");return}
  var sl=it.s;mut(function(){it.g=sp.g;it.x=sp.x;it.y=sp.y;delete it.s;ui.invSel=i},{k:"note",icon:"item:"+it.k,title:"Unequipped "+ITEMDEF[it.k].n,brk:GRIDS[sp.g].to});renderInv()}
function toastMsg(m){show({title:m,total:"!",brk:"",col:"#ff9a6a"})}
function handItem(sl,x){var i=worn(sl);if(i<0)return "";var k=S.inv[i].k;if(typeof ART3!=="undefined"){var U3=ART3.iurl(k);if(U3){var L3={spear:[x-14,14,28,224],dagger:[x-10,112,20,40],torch:[x-13,96,26,52],crystal:[x-12,116,24,24]}[k];if(L3)return '<g class="'+(k==="crystal"?"pd-crystal":k==="spear"?"pd-spear":"")+'">'+(k==="crystal"?'<circle cx="'+x+'" cy="128" r="13" fill="#a48cff" opacity=".25"/>':'')+'<image href="'+U3[0]+'" x="'+L3[0]+'" y="'+L3[1]+'" width="'+L3[2]+'" height="'+L3[3]+'" preserveAspectRatio="xMidYMid meet"/></g>'}}
  if(k==="spear")return '<g class="pd-spear"><line x1="'+x+'" y1="236" x2="'+x+'" y2="46" stroke="#1a0c04" stroke-width="5" stroke-linecap="round"/><line x1="'+x+'" y1="236" x2="'+x+'" y2="46" stroke="url(#aWood)" stroke-width="3.2" stroke-linecap="round"/><path d="M'+x+',22 C'+(x+6)+',32 '+(x+5.5)+',40 '+x+',50 C'+(x-5.5)+',40 '+(x-6)+',32 '+x+',22Z" fill="url(#aSteel)" stroke="#2c323c" stroke-width=".7"/></g>';
  if(k==="dagger")return '<g><path d="M'+x+',110 l3,7 -0.3,20 h-5.4 l-0.3,-20z" fill="url(#aSteel)" stroke="#2c323c" stroke-width=".5"/><rect x="'+(x-7)+'" y="136" width="14" height="3" rx="1.2" fill="url(#aGold)"/></g>';
  if(k==="torch")return '<g><rect x="'+(x-2)+'" y="112" width="4" height="40" rx="1.5" fill="url(#aWood)"/><g class="pd-flame">'+ART.h.flames(x,116,14,18)+'</g></g>';
  if(k==="crystal")return '<g class="pd-crystal"><circle cx="'+x+'" cy="128" r="13" fill="#a48cff" opacity=".28"/><path d="M'+x+',114 l5,8 -2,13 h-6 l-2,-13z" fill="url(#aLens)" stroke="#e2d8ff" stroke-width=".7"/></g>';
  return ""}
function dollSvg(){var robe=worn("body")>=0,holy=worn("neck")>=0;if(typeof ART3!=="undefined"&&ART3.doll(robe,holy))return '<svg class="pdoll n3" viewBox="0 0 160 240" aria-hidden="true"><defs><radialGradient id="pdAura" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="#ff6a2b" stop-opacity=".5"/><stop offset=".6" stop-color="#a8300f" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><ellipse class="pd-aura" cx="80" cy="128" rx="74" ry="112" fill="url(#pdAura)"/><ellipse cx="80" cy="232" rx="42" ry="6" fill="#000" opacity=".45"/><image href="'+ART3.doll(robe,holy)+'" x="0" y="0" width="160" height="240"/>'+handItem("main",40)+handItem("off",120)+'</svg>';
  return '<svg class="pdoll" viewBox="0 0 160 240" aria-hidden="true"><defs><radialGradient id="pdAura" cx=".5" cy=".55" r=".55"><stop offset="0" stop-color="#ff6a2b" stop-opacity=".55"/><stop offset=".6" stop-color="#a8300f" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><linearGradient id="pdSkin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4574a"/><stop offset="1" stop-color="#6e1e1c"/></linearGradient><linearGradient id="pdRobe" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a83040"/><stop offset="1" stop-color="#3a0a14"/></linearGradient><linearGradient id="pdTunic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3e52"/><stop offset="1" stop-color="#241c2a"/></linearGradient></defs>'+
  '<ellipse class="pd-aura" cx="80" cy="128" rx="74" ry="112" fill="url(#pdAura)"/><ellipse cx="80" cy="232" rx="42" ry="6" fill="#000" opacity=".5"/>'+
  '<path d="M96,168 C122,176 136,200 128,214 C124,222 138,222 142,208" fill="none" stroke="#1a0606" stroke-width="7" stroke-linecap="round"/><path d="M96,168 C122,176 136,200 128,214 C124,222 138,222 142,208" fill="none" stroke="url(#pdSkin)" stroke-width="4.5" stroke-linecap="round"/><path d="M142,208 l6,-9 -1,11 -9,3z" fill="#8a2a26" stroke="#1a0606" stroke-width=".8"/>'+
  (robe?'':'<path d="M63,150 L61,224 L76,224 L79,160 L82,160 L85,224 L100,224 L97,150Z" fill="#2a2230" stroke="#0e0a10" stroke-width="1"/>')+
  '<path d="M60,222 h17 v8 h-19z M84,222 h17 l2,8 h-19z" fill="#2a1608" stroke="#0e0604" stroke-width=".8"/>'+
  '<path d="M57,80 Q46,108 40,140" fill="none" stroke="#1a0606" stroke-width="12" stroke-linecap="round"/><path d="M57,80 Q46,108 40,140" fill="none" stroke="url(#pdSkin)" stroke-width="9.5" stroke-linecap="round"/>'+
  '<path d="M103,80 Q114,108 120,140" fill="none" stroke="#1a0606" stroke-width="12" stroke-linecap="round"/><path d="M103,80 Q114,108 120,140" fill="none" stroke="url(#pdSkin)" stroke-width="9.5" stroke-linecap="round"/>'+
  (robe?'<path d="M56,72 Q80,64 104,72 L110,90 L106,104 L122,226 Q80,236 38,226 L54,104 L50,90Z" fill="url(#pdRobe)" stroke="#1a0408" stroke-width="1"/><path d="M50,90 Q44,112 36,134 L46,138 Q52,116 57,98Z M110,90 Q116,112 124,134 L114,138 Q108,116 103,98Z" fill="#7a1e2c" stroke="#1a0408" stroke-width=".8"/><path d="M72,70 L80,96 L88,70" fill="none" stroke="#d9b35a" stroke-width="1.6"/><path d="M80,96 V230" stroke="#d9b35a" stroke-width="1.6"/><rect x="54" y="140" width="52" height="4" fill="#d9b35a"/><path d="M40,224 Q80,232 120,224" stroke="#d9b35a" stroke-width="1.4" fill="none"/>'
        :'<path d="M56,72 Q80,64 104,72 L106,104 L100,154 L60,154 L54,104Z" fill="url(#pdTunic)" stroke="#0e0a10" stroke-width="1"/><rect x="58" y="146" width="44" height="5" fill="#5a3a1c"/>')+
  '<rect x="74" y="58" width="12" height="12" fill="url(#pdSkin)"/>'+
  '<path d="M70,40 C62,30 58,22 54,10 C64,16 70,24 74,34Z M90,40 C98,30 102,22 106,10 C96,16 90,24 86,34Z" fill="#2a1a14" stroke="#0e0604" stroke-width=".8"/>'+
  '<ellipse cx="80" cy="46" rx="14" ry="16" fill="url(#pdSkin)" stroke="#1a0606" stroke-width="1"/><path d="M66,42 Q70,28 80,28 Q92,28 95,42 Q88,34 80,36 Q72,34 66,42Z" fill="#160a0c"/>'+
  '<circle class="pd-eye" cx="74.5" cy="47" r="1.9" fill="#ffd36b"/><circle class="pd-eye" cx="85.5" cy="47" r="1.9" fill="#ffd36b"/>'+
  (holy?'<path d="M72,70 Q80,86 88,70" fill="none" stroke="#b89a6a" stroke-width=".8"/><circle cx="80" cy="88" r="5" fill="url(#aGold)" stroke="#5a3a1c" stroke-width=".6"/><circle cx="80" cy="88" r="1.6" fill="#ff6a2b"/>':'')+
  '<circle cx="40" cy="141" r="5.5" fill="url(#pdSkin)" stroke="#1a0606" stroke-width=".8"/><circle cx="120" cy="141" r="5.5" fill="url(#pdSkin)" stroke="#1a0606" stroke-width=".8"/>'+
  handItem("main",40)+handItem("off",120)+'</svg>'}
function renderDoll(){var h='<div class="paper"><div class="doll">';
  function slot(sl){var x=SLOTN[sl],i=worn(sl),it=i>=0?S.inv[i]:null;return '<div class="eslot'+(it?" full":"")+(ui.slotSel===sl||(it&&ui.invSel===i)?" sel":"")+'" tabindex="0" role="button" aria-label="'+x[1]+' slot, '+(it?esc(ITEMDEF[it.k].n):"empty")+'" data-slot="'+sl+'" style="grid-area:'+sl+'"'+tipAttr(x[1],it?ITEMDEF[it.k].n+"\nDrag it to a bag to unequip it.":"Empty. Drag an item here, or tap to see what fits.")+'>'+(it?'<div class="it worn'+(ITEMDEF[it.k].h>=3&&ITEMDEF[it.k].w===1?" tall":"")+'" data-it="'+i+'" data-itip="'+i+'" data-tip="1">'+IART(it.k)+'</div>':'<span class="sghost">'+sIco(x[2])+'</span>')+'<small>'+x[1].replace(" hand","")+'</small></div>'}
  SLOTS_EQ.forEach(function(x){h+=slot(x[0])});
  h+='<div class="dfig" style="grid-area:fig">'+dollSvg()+'</div></div>';
  var ac=calcAC(),mi=worn("main"),oi=worn("off"),mk=mi>=0?S.inv[mi].k:null,ok2=oi>=0?S.inv[oi].k:null,att=0,lines=[];
  var focus=mk==="crystal"||ok2==="crystal",free=mi<0||oi<0;
  lines.push(focus?['ok','Focus in hand','Your crystal covers material components, and the hand holding it can make the gestures too.','star']:['warn','No focus in hand','Hold your crystal to cast spells that need material components.','star']);
  if(mk==="spear"||ok2==="spear")lines.push(free?['ok','Spear 1d8 + 1','Your off hand is free, so you can stab two handed for 1d8 + 1.','spear']:['info','Spear 1d6 + 1','The spear is in one hand right now. Free the other hand for 1d8 + 1.','spear']);
  lines.push(free?['ok','One hand free','You can grapple, drink a potion or open a door.','unarmed']:['info','Both hands full','Stow something to grapple or use the rope.','unarmed']);
  h+='<div class="pstats"><div class="pst big"'+tipAttr("Armor Class",ac.why)+'><span class="spgl">Armor Class</span><b>'+ac.ac+'</b><small>'+ac.why+'</small></div>'+
    '<div class="pst"'+tipAttr("Attunement","* Some magic items need attunement to work\n* You can be attuned to 3 at a time\n* Attuning takes a Short Rest with the item")+'><span class="spgl">Attuned</span><b>'+att+' / '+ATTUNE_MAX+'</b><div class="apips">'+[0,1,2].map(function(n){return '<i class="'+(n<att?"on":"")+'"></i>'}).join("")+'</div></div>'+
    '<div class="pst hands"><span class="spgl">Hands</span><div class="hrow"><em>Main</em>'+(mk?ITEMDEF[mk].n:'<i>Empty</i>')+'</div><div class="hrow"><em>Off</em>'+(ok2?ITEMDEF[ok2].n:'<i>Empty</i>')+'</div></div>'+
    '<ul class="pnotes">'+lines.map(function(l){return '<li class="'+l[0]+'" tabindex="0"'+tipAttr(l[1],l[2])+'>'+ic(l[3])+l[1]+'</li>'}).join("")+'</ul></div></div>';
  return h}
function renderSlotDetail(d){tipHide();clearTimeout(tipTimer);var sl=ui.slotSel,x=SLOTN[sl],c=[];S.inv.forEach(function(it,i){if(it.g!=="worn"&&accepts(sl,it.k)&&!c.some(function(z){return S.inv[z].k===it.k}))c.push(i)});
  d.innerHTML='<div class="idc"><span class="grab" aria-hidden="true"></span><button class="dx" data-act="invClose" aria-label="Close">'+ic("x")+'</button><div class="ibody"><div class="ibig">'+sIco(x[2])+'</div><h3>'+x[1]+' slot</h3><p class="sum">'+(c.length?"Tap an item to equip it here, or drag one in from your bag.":(x[2]==="hand"?"Nothing else in your bags fits a hand.":"Nothing you carry fits here yet. Magic "+({head:"hats and helms",neck:"amulets",cloak:"cloaks",body:"armor and robes",hands:"gloves and bracers",waist:"belts",feet:"boots",ring:"rings"}[x[2]])+" will go here, and attuned items count toward your 3 attunement slots."))+'</p>'+
    (c.length?'<div class="acts">'+c.map(function(i){return '<button class="btn" data-eq="'+i+'|'+sl+'"><span class="mini">'+IART(S.inv[i].k)+'</span>'+ITEMDEF[S.inv[i].k].n+'</button>'}).join("")+'</div>':'')+'</div></div>'}


/* ---------- item tooltips with compare ---------- */
var IST={spear:{dmg:"1d6+1",dt:"piercing",vers:"1d8+1",thr:"20/60",hit:3,props:["Versatile","Thrown"],pref:"main"},
  dagger:{dmg:"1d4+1",dt:"piercing",thr:"20/60",hit:3,props:["Finesse","Light","Thrown"],pref:"main"},
  torch:{dmg:"1",dt:"fire",hit:3,light:1,props:["Light source","Burns 1 hour"],pref:"off"},
  crystal:{focus:1,props:["Arcane focus"],pref:"off"},
  robe:{ac:0,props:["Ceremonial"]},pelt:{props:["Smells like wet dog when wet"]},sdoll:{props:["Keepsake"]},holy:{props:["Holy symbol"]},
  potion:{heal:"2d4+2"},pepper:{dmg:"2d6",dt:"fire",save:"DC 15, half on success"},oil:{save:"DC 11 DEX",extra:"+5 fire if lit"}};
function avgOf(x){if(!x)return 0;var m=/^(\d+)d(\d+)([+-]\d+)?$/.exec(x);if(!m)return +x||0;return +m[1]*(+m[2]+1)/2+(+(m[3]||0))}
function fmtD(x){return x.replace(/\+/g," + ")}
function cmpFor(i){var it=S.inv[i],D=ITEMDEF[it.k],T=IST[it.k]||{};if(!D.sl)return null;if(it.g==="worn")return {worn:1};
  var sl=D.sl==="hand"?(T.pref||"main"):SLOTS_EQ.filter(function(x){return x[2]===D.sl})[0][0],j=worn(sl),ck=j>=0?S.inv[j].k:null,C=ck?(IST[ck]||{}):{},L=[];
  function line(up,t){L.push([up?"up":"down",t])}
  if(sl==="main"){var cd=ck?C.dmg:"2",a=avgOf(T.dmg),b=avgOf(cd),df=a-b;if(Math.abs(df)>0.01)line(df>0,(df>0?"+":"−")+Math.abs(df).toFixed(1)+" average damage ("+a.toFixed(1)+" vs "+b.toFixed(1)+")");
    if(T.vers&&!C.vers)line(1,"Two handed option: "+fmtD(T.vers));if(!T.vers&&C.vers)line(0,"No two handed option");
    if(T.thr&&!C.thr)line(1,"Can be thrown "+T.thr+" ft");if(!T.thr&&C.thr)line(0,"Can't be thrown");
    if(T.props&&T.props.indexOf("Light")>=0&&!(C.props&&C.props.indexOf("Light")>=0))line(1,"Light: off hand strike with a second light weapon");
    if(T.dt&&C.dt&&T.dt!==C.dt)line(1,"Deals "+T.dt+" instead of "+C.dt)}
  if(sl==="off"){if(T.focus&&!C.focus)line(1,"Spellcasting focus in hand");if(!T.focus&&C.focus)line(0,"Lose your spellcasting focus. Material components need a free hand or the crystal");
    if(T.light&&!C.light)line(1,"Lights 20 ft bright, 20 ft dim");if(!T.light&&C.light)line(0,"Lose your light source");
    if(T.dmg&&!C.dmg)line(1,"Can attack with it ("+fmtD(T.dmg)+" "+T.dt+")")}
  if(sl==="body"){var ac0=calcAC().ac,ac1=10+1+(T.ac||0);if(ac1!==ac0)line(ac1>ac0,(ac1>ac0?"+":"")+(ac1-ac0)+" AC")}
  for(var sb in D.skb||{})line(1,sign(D.skb[sb])+" "+sb);
  return {sl:sl,ck:ck,lines:L}}
function cmpHTML(i){var c=cmpFor(i);if(!c)return "";if(c.worn)return '<div class="icmp eqd">Equipped: '+SLOTN[S.inv[i].s][1]+'</div>';
  return '<div class="icmp"><span>vs '+(c.ck?ITEMDEF[c.ck].n:(c.sl==="main"?"Unarmed Strike":"an empty slot"))+' in '+SLOTN[c.sl][1].toLowerCase()+'</span>'+(c.lines.length?'<ul>'+c.lines.map(function(l){return '<li class="'+l[0]+'"><i>'+(l[0]==="up"?"▲":"▼")+'</i>'+l[1]+'</li>'}).join("")+'</ul>':'<em class="same">No change to your stats</em>')+'</div>'}
function itemTip(i){var it=S.inv[i],D=ITEMDEF[it.k],T=IST[it.k]||{},st=[];
  if(T.dmg&&T.hit)st.push(['Damage',fmtD(T.dmg)+' '+T.dt]);if(T.vers)st.push(['Two hands',fmtD(T.vers)]);if(T.hit)st.push(['To hit','+'+T.hit]);if(T.thr)st.push(['Thrown',T.thr+' ft']);
  if(T.heal)st.push(['Heals',fmtD(T.heal)+' HP']);if(T.dmg&&!T.hit)st.push(['Damage',fmtD(T.dmg)+' '+T.dt]);if(T.save)st.push(['Save',T.save]);if(T.extra)st.push(['Bonus',T.extra]);
  if(T.focus)st.push(['Focus','Covers material components']);if(T.light)st.push(['Light','20 ft bright + 20 ft dim']);for(var sb in D.skb||{})st.push([sb,sign(D.skb[sb])+' while worn']);if(D.sl==="body")st.push(['Armor','+'+(T.ac||0)+' AC']);
  var U=(IUSE[it.k]||[]).map(function(u){return u.n});
  return '<div class="ith"><b>'+esc(D.n)+(it.q>1?' <small>×'+it.q+'</small>':'')+'</b><span>'+D.t+(D.r?', '+D.r.toLowerCase():'')+'</span></div>'+
    (st.length?'<div class="ist">'+st.map(function(r){return '<div><em>'+r[0]+'</em><span>'+r[1]+'</span></div>'}).join("")+'</div>':'')+
    (T.props?'<div class="iprops">'+T.props.join(", ")+'</div>':'')+
    '<p class="idesc">'+esc(D.d)+'</p>'+(U.length?'<div class="iuses"><em>Uses</em>'+U.join(", ")+'</div>':'')+cmpHTML(i)+
    '<div class="ift"><span>'+(Math.round(D.wt*it.q*10)/10)+' lb</span>'+(D.c?'<span>'+D.c+'</span>':'')+'</div>'}

/* ---------- item uses ---------- */
var HGI='<svg class="ic" viewBox="0 0 24 24"><path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/></svg>';
var IUSE={
spear:[
 {c:1,n:"Stab",t:"A",d:"* Melee attack, reach 5 ft\n* +3 to hit, 1d6 + 1 piercing",b:[["Roll to hit","w:spear1"]]},
 {c:1,n:"Two handed stab",t:"A",d:"* Versatile: both hands deal 1d8 + 1\n* Your crystal has to be stowed or in your belt to free the hand",b:[["Roll to hit","w:spear2"]]},
 {c:1,n:"Throw",t:"A",d:"* Range 20 ft, out to 60 ft with Disadvantage\n* +3 to hit, 1d6 + 1 piercing\n* It lands by the target, so you'll need to pick it up",b:[["Throw, roll to hit","w:spearT"]]},
 {c:0,n:"Probe ahead",t:"free",d:"* Poke suspicious floors, piles and murky water from 5 ft away\n* A classic, safe way to set off traps"}],
dagger:[
 {c:1,n:"Stab",t:"A",d:"* Melee attack, reach 5 ft\n* +3 to hit, 1d4 + 1 piercing\n* Finesse: uses STR or DEX (both +1 for you)",b:[["Roll to hit","w:dag"]]},
 {c:1,n:"Throw",t:"A",d:"* Range 20 ft, out to 60 ft with Disadvantage\n* +3 to hit, 1d4 + 1 piercing\n* You carry two, so you can throw one and keep one",b:[["Throw, roll to hit","w:dagT"]]},
 {c:1,n:"Off hand strike",t:"BA",d:"* Light weapon rule: after you take the Attack action with a light weapon, attack with your other dagger as a Bonus Action\n* +3 to hit, 1d4 piercing with no +1\n* Uses your Bonus Action for the turn",b:[["Roll to hit","w:dagO"]]},
 {c:0,n:"Utility blade",t:"free",d:"* Small enough to hide in a sleeve or boot\n* Cut rope, carve marks, pry small things"}],
robe:[
 {c:0,n:"Ceremonial access",t:"free",d:"* A robe has ceremonial meaning\n* Some temples and events only admit people in the right robes\n* Leans into your Acolyte of the Twin Gods story"}],
pelt:[
 {c:0,n:"Out in the wild",t:"free",d:"* +1 to Survival checks while it is on: tracking, foraging, finding your way\n* Smells like wet dog if you get wet",b:[["Roll Survival","k:pelt"]]}],
sdoll:[
 {c:0,n:"Keepsake",t:"free",d:"* It looks just like you\n* No effect in play"}],
book:[
 {c:0,n:"Research",t:"time",tl:"Minutes",d:"* Consulting an accurate nonfiction book about its topic gives +5 to Intelligence checks about that topic\n* If it's scripture of the Twin Gods: Religion +3, +5 from the book = +8\n* Takes time, so not for combat",b:[["Roll Religion +8","k:book"]]}],
callig:[
 {c:0,n:"Forge proof writing",t:"time",tl:"Minutes",d:"* Dexterity plus your tool proficiency: +3\n* Write with flourishes that are hard to forge (DC 15)",b:[["Roll tools +3","k:callig"]]},
 {c:0,n:"Official looking notes",t:"time",tl:"Minutes",d:"* Letters, signs, invitations and passes that look the part\n* Pairs well with a Deception bluff\n* Can craft ink, and spell scrolls with enough time and gold (ask your DM)"}],
crystal:[
 {c:1,n:"Spellcasting focus",t:"free",d:"* Hold it in one hand to replace material components that have no gold cost\n* Keep that hand free while casting\n* Components with a gold cost still need the real item"}],
holy:[
 {c:0,n:"Faith and roleplay",t:"free",d:"* Clerics and paladins use it as a focus. As a sorcerer, your crystal is your focus instead\n* Show it to followers of the Twin Gods to prove who you are\n* Good prop for Religion or Persuasion with the faithful (DM call)"}],
parch:[
 {c:0,n:"Write",t:"time",tl:"Minutes",d:"* One sheet holds about 250 handwritten words\n* Map the dungeon, note clues, pass silent messages\n* With Calligrapher's Supplies, make it look official",b:[["Use a sheet","q:parch"]]}],
potion:[
 {c:1,n:"Drink",t:"BA",d:"* Regain 2d4 + 2 HP\n* Uses your Bonus Action",b:[["Drink, roll 2d4 + 2","p:me"]]},
 {c:1,n:"Feed an ally",t:"BA",d:"* Give it to a creature within 5 ft as a Bonus Action\n* They regain 2d4 + 2 HP\n* Best for an ally at 0 HP",b:[["Roll for ally","p:ally"]]},
 {c:0,n:"Patch up after a fight",t:"free",d:"* Save it if you can. A Short Rest with Hit Dice heals you for free"}],
pepper:[
 {c:1,n:"Fire line",t:"A",d:"* 30 ft line of fire\n* Each creature in it makes a DC 15 save, half damage on a success\n* 2d6 fire\n* Custom item, so confirm the action type with your DM",b:[["Roll 2d6 fire","pep"]]},
 {c:0,n:"Fire tea",t:"free",d:"* Stir it into a drink for the fire in the belly trick\n* Pass it off as a dare or a remedy with Deception"}],
caltrops:[
 {c:1,n:"Scatter",t:"A",d:"* Action (Utilize): cover a 5 ft square within 5 ft of you\n* A creature entering it for the first time on a turn makes a DC 15 DEX save, or takes 1 piercing and its speed drops to 0 until its next turn\n* Best in doorways and halls to stop chasers",b:[["Scatter a bag","x:calt"]]},
 {c:0,n:"Guard the camp",t:"time",tl:"10 min",d:"* Spread them across a door or path while you rest\n* Picking them back up takes 10 minutes",b:[["Pick up a bag","x:calup"]]}],
crowbar:[
 {c:0,n:"Pry open",t:"A",d:"* Advantage on Strength checks where leverage helps: doors, crates, chests, loose bars\n* Athletics +1, rolled with Advantage",b:[["Roll Athletics","k:pry"]]},
 {c:1,n:"Improvised weapon",t:"A",d:"* Swing it like a club\n* +1 to hit with no proficiency, 1d4 + 1 bludgeoning\n* Some DMs treat it as a club, which would make it +3"},{c:1,n:"",hide:1}],
oil:[
 {c:1,n:"Douse a foe",t:"A",d:"* Replaces one attack: throw it at a creature or object within 20 ft\n* It makes a DC 11 DEX save or gets covered in oil\n* If it takes fire damage before the oil dries (1 minute), it takes 5 extra fire\n* Combo: douse, then hit it with Fire Bolt",b:[["Throw oil","x:oilT"]]},
 {c:1,n:"Fire trap",t:"A",d:"* Action (Utilize): pour it on a 5 ft square within 5 ft\n* Once lit, it burns for about 2 rounds and deals 5 fire to anyone who enters or ends a turn there\n* Light it with Fire Bolt, a torch or your tinderbox",b:[["Pour oil","x:oilP"]]},
 {c:0,n:"Lamp fuel",t:"free",d:"* One flask burns 6 hours in a lamp or lantern"}],
rations:[
 {c:0,n:"Eat",t:"time",tl:"Daily",d:"* One ration feeds you for a day\n* Going without food risks exhaustion",b:[["Eat one","q:rations"]]}],
rope:[
 {c:1,n:"Bind a foe",t:"A",d:"* Step 1, grapple: an Unarmed Strike option. The target makes a STR or DEX save vs DC 11. You need a free hand\n* Step 2, tie: you can only bind a creature that is Grappled, Incapacitated or Restrained (Action (Utilize))\n* Bound legs = Restrained until it escapes with DC 15 Acrobatics",b:[["Grapple DC 11","x:grap"],["Roll Sleight of Hand","k:knot"]]},
 {c:1,n:"Trip line",t:"A",d:"* Stretch it across a hall or doorway at ankle height\n* Your DM sets the check, often a DEX save or Perception to spot it"},
 {c:0,n:"Climb or lower",t:"time",tl:"Minutes",d:"* Tie off and climb walls, cliffs and wells\n* Lower gear or allies into a pit\n* Knots take a DC 10 Sleight of Hand check",b:[["Roll Sleight of Hand","k:knot"]]},
 {c:0,n:"Tie up a prisoner",t:"time",tl:"Minutes",d:"* Works on anyone grappled, knocked out or restrained\n* Slipping free is DC 15 Acrobatics. Bursting the rope is DC 20 Athletics"},
 {c:0,n:"Safety line",t:"free",d:"* Tether the party in fog, darkness or a river crossing\n* 50 ft long"}],
tinder:[
 {c:1,n:"Light it",t:"BA",d:"* Lighting a torch, candle, lamp or exposed fuel takes a Bonus Action\n* Light a spilled oil trap if you're standing next to it",b:[["Light","x:light"]]},
 {c:0,n:"Campfire",t:"time",tl:"1 min",d:"* Lighting any other fire takes 1 minute"}],
torch:[
 {c:1,n:"Burning club",t:"A",d:"* Swing it as a simple melee weapon\n* +3 to hit, 1 fire damage\n* Can light spilled oil",b:[["Roll to hit","w:torch"]]},
 {c:0,n:"Light the way",t:"free",d:"* Bright light 20 ft, dim light 20 ft more\n* Burns 1 hour\n* You have darkvision 60 ft, but allies without it need light",b:[["Light one","q:torch"]]}],
waterskin:[
 {c:0,n:"Drink",t:"free",d:"* Holds 4 pints\n* Not drinking enough risks exhaustion"},
 {c:0,n:"Douse",t:"A",d:"* Splash out a small fire or a burning ally (DM call)"}]};
IUSE.crowbar[1].b=[["Roll to hit","w:crow"]];IUSE.crowbar.pop();
var WPN={spear1:["Spear",3,"1d6+1","piercing","spear","A"],spear2:["Spear, two hands",3,"1d8+1","piercing","spear","A"],spearT:["Spear throw",3,"1d6+1","piercing","spear","A"],
  dag:["Dagger",3,"1d4+1","piercing","dagger","A"],dagT:["Dagger throw",3,"1d4+1","piercing","dagger","A"],dagO:["Off hand dagger",3,"1d4","piercing","dagger","BA"],
  torch:["Torch",3,"1","fire","torch","A"],crow:["Crowbar",1,"1d4+1","bludgeoning","crowbar","A"]};
function useCost(u){return u.t==="A"||u.t==="BA"||u.t==="R"?ic(u.t,"tm "+u.t)+TIME[u.t]:u.t==="time"?HGI+(u.tl||"Time"):'<span class="free">Free</span>'}
function iuRun(key,i){if(/^(w|p|pep|x)\b/.test(key)&&cant(function(){iuRun(key,i)}))return;var it=S.inv[i],D=ITEMDEF[it.k],k=key.split(":"),ty=k[0],a=k[1];
  if(ty==="w"){var w=WPN[a];mut(function(){useTok(w[5])});var p=d20(w[0]+" attack",w[1],{icon:"item:"+w[4],attack:1,col:w[3]==="fire"?"#ff6a2b":"#c9d3dc",el:w[3]==="fire"?"fire":"phys",note:a.slice(-1)==="T"?"Disadvantage past 20 ft":"",
    actions:[{label:"Roll damage",cls:"hot",keep:1,fn:function(){var o=w[2]==="1"?{total:1,brk:"1 fire"+(p===20?". Only dice double on a critical hit":""),dice:[]}:rollExpr(w[2],p===20);show({icon:"item:"+w[4],kind:"dmg",title:w[0]+" "+w[3]+" damage",total:o.total,brk:o.brk,note:p===20?"Critical hit":"",cls:p===20?"crit":"",col:w[3]==="fire"?"#ff6a2b":"#c9d3dc",dcol:"#9aa9bc",el:w[3]==="fire"?"fire":"phys"},o.dice)}}]});return}
  if(ty==="k"){var c={book:["Religion with the book",skOf("Religion")[2]+5,{}],callig:["Calligrapher's Supplies",ABC.DEX[3]+PB,{note:"DC 15 for forge proof work"}],pry:["Pry with crowbar (Athletics)",skOf("Athletics")[2],{adv:true,advWhy:"the crowbar",ab:"STR",sk:"Athletics"}],knot:["Tie a knot (Sleight of Hand)",skOf("Sleight of Hand")[2],{note:"DC 10"}],pelt:["Survival",ABC.WIS[3]+PB+gearSum(gearSk("Survival")),{note:it.g==="worn"?"Coyote Pelt +1 included":"Wear the pelt for +1"}]}[a];
    c[2].icon="item:"+it.k;c[2].col="#ffc24a";c[2].kind="check";d20(c[0],c[1],c[2]);return}
  if(ty==="q"){if(it.q<1)return;var msg={parch:"Used a sheet of parchment",rations:"Ate a ration",torch:"Lit a torch · 1 hour of light"}[a];if(a==="torch"&&it.g==="worn"){log({k:"note",icon:"item:torch",title:"Lit the torch in your hand",brk:"Burns for 1 hour"});save();show({icon:"item:torch",title:"Lit the torch in your hand",total:"✓",brk:"Burns for 1 hour. Tap − on its card when it goes out.",col:"#ffc24a"});return}mut(function(){it.q--},{k:"note",icon:"item:"+it.k,title:msg,brk:it.q-1+" left"});
    show({icon:"item:"+it.k,title:msg,total:"✓",brk:(it.q)+" left",col:"#ffc24a"});if(a==="torch")FX.rise(document.querySelector('.it[data-it="'+i+'"]'),"#ffb347",16);renderInv();return}
  if(ty==="p"){if(it.q<1)return;var po=rollExpr("2d4+2");remember(a==="me"?"Drank a Potion of Healing":"Fed a potion to an ally");it.q--;useTok("BA");save();render();
    var hpB=S.hp,gain=Math.min(MAXHP-hpB,po.total),un=undoN;
    show({icon:"item:potion",kind:a==="me"?"roll":"heal",title:a==="me"?"Potion of Healing":"Potion for an ally",total:po.total,brk:po.brk,note:a==="me"?"Bonus Action · "+it.q+" left":"Bonus Action · "+it.q+" left · your ally regains this many HP",col:"#ff4f5e",dcol:"#e01e3c",el:"heal",
      verdict:a==="me"?"ok":null,vlabel:a==="me"?"Healed "+gain:null,vsub:a==="me"?"HP "+Math.min(MAXHP,hpB+po.total)+" / "+MAXHP:null,
      onReveal:a==="me"?function(){if(un===undoN)heal(po.total,1)}:null},po.dice);renderInv();return}
  if(key==="pep"){var pe=rollExpr("2d6");show({icon:"item:pepper",kind:"dmg",title:"Flame Thrower Pepper Powder",total:pe.total,brk:pe.brk,note:"30 ft line · DC 15 save for half",col:"#ff6a2b",dcol:"#ff6a2b",el:"fire"},pe.dice);return}
  if(ty==="x"){var X={calt:["A","Scattered caltrops","DC 15","5 ft square within 5 ft. A creature entering it makes a DC 15 DEX save or takes 1 piercing and its Speed drops to 0.",20],
      calup:[null,"Picked up caltrops","+20","That took 10 minutes.",-20],
      oilT:["A","Threw oil","DC "+(8+PB+ABC.DEX[3]),"Target makes a DC "+(8+PB+ABC.DEX[3])+" DEX save or is covered in oil. Fire damage before it dries adds 5 fire.",1],
      oilP:["A","Poured an oil trap","5 fire","5 ft square. Once lit it burns about 2 rounds, 5 fire to anyone entering or ending a turn there.",1],
      grap:["A","Grapple","DC "+(8+PB+ABC.STR[3]),"Target makes a STR or DEX save (its choice) vs DC "+(8+PB+ABC.STR[3])+". On a fail it is Grappled. You need a free hand.",0],
      light:["BA","Lit it","🔥","Torch, candle, lamp or exposed fuel catches.",0]}[a];
    if(X[4]>0&&it.q<1)return;if(a==="calup"&&!(it.out>0)){show({title:"Nothing to pick up",total:"0",brk:"You have no caltrops scattered right now.",col:"#ffc24a"});return}
    mut(function(){if(X[0])useTok(X[0]);if(a==="calt"){var cn=Math.min(20,it.q);it.q-=cn;it.out=(it.out||0)+cn}else if(a==="calup"){var cu=Math.min(20,it.out);it.out-=cu;it.q+=cu}else if(X[4])it.q--},{k:"note",icon:"item:"+it.k,title:X[1],brk:X[3]});
    show({icon:"item:"+it.k,title:X[1],total:X[2],brk:X[3],col:a.indexOf("oil")===0||a==="light"?"#ffb347":"#ffc24a"});
    FX.burst(document.querySelector('.it[data-it="'+i+'"]'),a.indexOf("oil")===0?"#ffcf6b":"#c9d3dc",14,3);if(X[4])renderInv();return}}

function popCover(){Array.prototype.forEach.call(document.querySelectorAll(".popa"),function(pa){var row=pa.previousElementSibling,p=pa.querySelector(".pop");if(!row||!p||p.classList.contains("cover"))return;p.style.top=(row.getBoundingClientRect().top-pa.getBoundingClientRect().top-2)+"px";p.classList.add("cover")});
  var c=document.querySelector("#skl .skinfo"),sk=document.querySelector("#skl .rowb.on"),host=document.getElementById("skl");if(c&&sk&&host&&!c.classList.contains("cover")){var hr=host.getBoundingClientRect(),rr=sk.getBoundingClientRect(),w=Math.min(hr.width,Math.max(rr.width,340)),l=rr.left-hr.left;if(l+w>hr.width)l=hr.width-w;c.classList.add("cover");c.style.top=(rr.top-hr.top-3)+"px";c.style.left=l+"px";c.style.width=w+"px"}}
(function(){var mo=new MutationObserver(function(){popCover()});function go(){["#abil","#skl"].forEach(function(q){var e=document.querySelector(q);if(e)mo.observe(e,{childList:true,subtree:true})});popCover()}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else setTimeout(go,0)})();
function popH(title,col,desc,rows,roll,rollLabel,closeAttr){return '<div class="popa"><div class="pop" style="--c:'+col+'" role="dialog" aria-label="'+esc(title)+'"><div class="poph"><b>'+title+'</b><button class="popx" '+closeAttr+' aria-label="Close">'+ic("x")+'</button></div><p>'+desc+'</p><ul class="popm">'+rows.map(function(r){return '<li><span>'+r[0]+'</span><b>'+r[1]+'</b></li>'}).join("")+'</ul><button class="btn hot poproll" data-roll="'+roll+'">'+ic("die")+rollLabel+'</button></div></div>'}
/* skill bonuses from what is worn right now, so taking the pelt off takes its +1 off */
function gearSk(n){var r=[];S.inv.forEach(function(it){var D=ITEMDEF[it.k];if(it.g==="worn"&&D&&D.skb&&D.skb[n])r.push([D.sn||D.n,D.skb[n]])});return r}
function gearSum(r){return r.reduce(function(t,x){return t+x[1]},0)}
function gearSig(){return SKILLS.map(function(k){return gearSum(gearSk(k[0]))}).join()}
/* why a skill is proficient, when it isn't obvious */
var SKWHY={"Survival":"Your proficiency comes from Acolyte. It gives Religion, which you already had from Sorcerer, so you chose Survival instead."};
function skText(n){return SKDESC[n]+(SKWHY[n]?"\n"+SKWHY[n]:"")}
/* reading order of the six panels: the three with the most skills on top */
var PANELS=["CHA","WIS","INT","DEX","STR","CON"].map(function(k){return ABC[k]});
function renderAbil(){var el=$("#abil");if(!el)return;el.innerHTML=PANELS.map(function(a){return '<div class="ab ab2 ab3" style="--c:'+a[6]+'"><span class="abwm" aria-hidden="true"><svg viewBox="0 0 512 512"><path fill="currentColor" d="'+AB_WM[a[0]]+'"/></svg></span><button class="chk ab2main" data-absel="'+a[0]+':check" aria-expanded="'+(ui.abSel===a[0]+":check")+'"'+tipAttr(a[1]+" "+a[2],ABDESC[a[0]]+"\n* Score | "+a[2]+"\n* Minus 10 | "+(a[2]-10)+"\n* Halved, rounded down | "+a[3]+"\n* = Modifier | "+sign(a[3]))+'><span class="ab2mod">'+a[2]+'</span><span class="ab2name">'+a[1]+'</span><span class="ab3row"><i>Modifier</i><b>'+sign(a[3])+'</b></span></button>'+(ui.abSel===a[0]+":check"?popH(a[1]+" check",a[6],ABDESC[a[0]],[["Score",a[2]],["Minus 10",a[2]-10],["Halved, rounded down",a[3]],[a[1]+" modifier",sign(a[3])]],a[1]+" check|"+a[3]+"|"+a[6]+"|"+a[7]+"|check|"+a[0],rollBtn(a[1],a[3],"check",a[0]),'data-absel="'+a[0]+':check"'):"")+'<button class="sv ab2save'+(a[5]?" p":"")+'" data-absel="'+a[0]+':save" aria-expanded="'+(ui.abSel===a[0]+":save")+'"'+tipAttr(a[1]+" save "+sign(a[4]),SVDESC[a[0]]+"\n* "+a[1]+" modifier | "+sign(a[3])+"\n* "+(a[5]?"Proficiency | +"+PB:"No proficiency | +0")+"\n* = Save | "+sign(a[4]))+'><span class="ab3row"><i>Save</i><b>'+sign(a[4])+'</b></span>'+(a[5]?'<em class="profp"'+tipAttr("Proficient","You are proficient in "+a[1]+" saves, so your +"+PB+" proficiency bonus is added to this save. The bonus grows with your level."+PROFTBL)+'>P</em>':'')+'</button>'+(ui.abSel===a[0]+":save"?popH(a[1]+" save",a[6],SVDESC[a[0]],[[a[1]+" modifier",sign(a[3])],[a[5]?"Proficiency":"No proficiency",a[5]?"+"+PB:"+0"],[a[1]+" save",sign(a[4])]],a[1]+" save|"+a[4]+"|"+a[6]+"|shield|save|"+a[0],rollBtn(a[1]+" save",a[4],"save",a[0]),'data-absel="'+a[0]+':save"'):"")+'</div>'}).join("");}
function renderSkills(){var el=$("#skl");if(!el)return;var colMode=!!(ui.view!=="all"&&el.closest(".tomepages")),SK=SKILLS.map(function(k){var g=gearSk(k[0]);return g.length?[k[0],k[1],k[2]+gearSum(g),k[3],g]:k});ui.gearSig=gearSig();el.classList.toggle("skcols",colMode);var h="",R=[],sel=ui.skSel,cols=Math.max(1,(getComputedStyle(el).gridTemplateColumns||"x").split(" ").length),si=-1,card="";var n=SK.length,rows=Math.ceil(n/cols),ORD=[];for(var r0=0;r0<rows;r0++)for(var c0=0;c0<cols;c0++){var ix=c0*rows+r0;if(ix<n)ORD.push(SK[ix])}if(colMode){ORD=[];PANELS.forEach(function(a){SK.forEach(function(k){if(k[1]===a[0])ORD.push(k)})})}ORD.forEach(function(s,i){if(s[0]===sel)si=i});var at=si<0?-1:Math.min(ORD.length-1,si-si%cols+cols-1);
  ORD.forEach(function(s,i){var a=ABC[s[1]],on=sel===s[0];R[i]='<button class="rowb'+(s[3]?" p":"")+(on?" on":"")+'" data-sk="'+s[0]+'" aria-expanded="'+on+'" style="--c:'+a[6]+'"'+tipAttr(s[0]+" "+sign(s[2]),skText(s[0])+"\n* "+a[1]+" modifier | "+sign(a[3])+"\n* "+(s[3]?"Proficiency | "+sign(s[2]-a[3]-gearSum(s[4]||[])):"No proficiency | +0")+(s[4]||[]).map(function(g){return "\n* "+g[0]+" | "+sign(g[1])}).join("")+"\n* = "+s[0]+" | "+sign(s[2]))+'>'+skIco(s[0],s[1])+'<span>'+s[0]+'<i class="skab2">'+s[1]+'</i>'+(s[3]?'<em class="profp"'+tipAttr("Proficient","You are proficient in "+s[0]+", so your +"+PB+" proficiency bonus is added to it. The bonus grows with your level."+PROFTBL)+'>P</em>':'')+'</span><b>'+sign(s[2])+'</b></button>';
    if(on){var mod=a[3];card='<div class="skinfo" style="--c:'+a[6]+'"><div class="skh">'+skIco(s[0],s[1],"big")+'<b>'+s[0]+'</b><span class="skab">'+a[1]+'</span>'+(s[3]?'<span class="skp">Proficient</span>':'')+'</div><p>'+skText(s[0]).replace("\n"," ")+'</p>'+
      '<div class="skmath"><span>'+a[1]+' modifier '+sign(mod)+'</span>'+(s[3]?'<span class="pb">+ proficiency '+sign(PB)+'</span>':'<span class="np">+ no proficiency +0</span>')+(s[4]||[]).map(function(g){return '<span class="pb">+ '+g[0]+' '+sign(g[1])+'</span>'}).join("")+'<span class="eq">= <b>'+sign(s[2])+'</b></span></div>'+
      '<div class="acts"><button class="btn hot" data-roll="'+s[0]+'|'+s[2]+'|'+a[6]+'|'+a[7]+'|check|'+s[1]+'|'+s[0]+'">'+ic("die")+rollBtn(s[0],s[2],"check",s[1],s[0])+'</button><button class="btn ghost" data-sk="'+s[0]+'">Close</button></div></div>'}
    if(!colMode){h+=R[i];if(i===ORD.length-1)h+=card}});
  if(colMode){h=PANELS.map(function(a){var c="";ORD.forEach(function(k,i){if(k[1]===a[0]){c+=R[i];if(k[0]===sel)c+=popH(k[0],a[6],skText(k[0]).replace("\n"," "),[[a[1]+" modifier",sign(a[3])],[k[3]?"Proficiency":"No proficiency",k[3]?sign(k[2]-a[3]-gearSum(k[4]||[])):"+0"]].concat((k[4]||[]).map(function(g){return [g[0],sign(g[1])]}),[[k[0],sign(k[2])]]),k[0]+"|"+k[2]+"|"+a[6]+"|"+a[7]+"|check|"+k[1]+"|"+k[0],rollBtn(k[0],k[2],"check",k[1],k[0]),'data-sk="'+k[0]+'"')}});return '<div class="skcol" style="--c:'+a[6]+'">'+(c||'<span class="sknone">Concentration uses the '+sign(a[4])+' save.</span>')+'</div>'}).join("")}
  el.innerHTML=h}
["#floatres","#dockres"].forEach(function(q){var fl=$(q);if(!fl)return;
  fl.addEventListener("mouseenter",function(){if(!RT.on||fl.classList.contains("paused")||!fl.contains($("#result")))return;clearTimeout(RT.t);RT.left-=Date.now()-RT.start;fl.classList.add("paused")});
  fl.addEventListener("mouseleave",function(){if(!RT.on||!fl.classList.contains("paused"))return;fl.classList.remove("paused");RT.start=Date.now();RT.t=setTimeout(resDone,Math.max(300,RT.left))})});
(function(){var r=$("#result");if(!r||!window.MutationObserver)return;var busy=false;function f(){if(busy)return;busy=true;var t=r.querySelector(".tot");if(t)t.classList.toggle("sm",t.textContent.trim().length>3);busy=false}new MutationObserver(f).observe(r,{childList:true,characterData:true,subtree:true});f()})();
(function(){var bg=$("#decideBg");if(!bg)return;bg.addEventListener("click",function(){var r=document.querySelector("#floatres .result");if(!r)return;r.classList.remove("nudge");void r.offsetWidth;r.classList.add("nudge")});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&document.body.classList.contains("decide")){e.stopPropagation();keepRoll()}},true)})();

/* ---------- 3D icon lighting + per-die icons ---------- */
var DIEP={4:'<path class="db" d="M20 3 37 34H3z"/><path class="fct" d="M20 3v31"/>',
 6:'<path class="db" d="M5 11 20 4l15 7v18l-15 7-15-7z"/><path class="fct" d="M5 11l15 7 15-7M20 18v18"/>',
 8:'<path class="db" d="M20 2 37 20 20 38 3 20z"/><path class="fct" d="M3 20h34"/>',
 10:'<path class="db" d="M20 2 37 16 32 31 20 38 8 31 3 16z"/><path class="fct" d="M3 16 20 24 37 16M20 24v14"/>',
 12:'<path class="db" d="M20 2 37 14 31 35H9L3 14z"/><path class="fct" d="M20 9l9 7-3 10h-12l-3-10z"/>',
 20:'<path class="db" d="M20 2 36 11v18l-16 9-16-9V11z"/><path class="fct" d="M20 8 31 27H9z"/>',
 100:'<path class="db" d="M13 4 25 14 21 28 13 34 5 28 1 14z" opacity=".55"/><path class="db" d="M27 6 39 16 35 30 27 36 19 30 15 16z"/>'};
function dieIco(n){if(typeof ART3!=="undefined"){var r3=ART3.die(n);if(r3)return r3}return '<svg class="ic dieico d'+n+'" viewBox="0 0 40 40" aria-hidden="true">'+DIEP[n]+'</svg>'}
(function(){var RMi=matchMedia("(prefers-reduced-motion:reduce)").matches;
  var f=document.createElementNS("http://www.w3.org/2000/svg","svg");f.setAttribute("width","0");f.setAttribute("height","0");f.setAttribute("aria-hidden","true");f.style.position="absolute";
  f.innerHTML='<defs><filter id="ic3d" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="b"/><feSpecularLighting in="b" surfaceScale="2.6" specularConstant=".95" specularExponent="16" lighting-color="#fff2d2" result="s"><fePointLight id="ic3dLight" x="-18" y="-26" z="46"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".62" k4="0" result="lit"/><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" seed="7" result="nz"/><feColorMatrix in="nz" type="saturate" values="0" result="nzg"/><feComposite in="lit" in2="nzg" operator="arithmetic" k1="0" k2="1" k3=".34" k4="-.17" result="tx"/><feComposite in="tx" in2="SourceAlpha" operator="in" result="tx2"/><feDropShadow in="tx2" dx="0" dy="2.4" stdDeviation="1.5" flood-color="#000" flood-opacity=".8"/></filter><linearGradient id="dieBone" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fbf1da"/><stop offset=".55" stop-color="#e3cfa6"/><stop offset="1" stop-color="#b8996a"/></linearGradient><linearGradient id="dieIron" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#4a3a30"/><stop offset=".5" stop-color="#2a1f1a"/><stop offset="1" stop-color="#120c0a"/></linearGradient></defs>';
  document.body.appendChild(f);
  if(RMi)return;
  var cur=null;
  document.addEventListener("pointermove",function(e){if(e.pointerType==="touch")return;var t=e.target.closest&&e.target.closest(".tile");if(cur&&cur!==t){cur.style.removeProperty("--rx");cur.style.removeProperty("--ry");cur.classList.remove("tilt");cur=null}
    if(!t)return;var r=t.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;cur=t;t.classList.add("tilt");t.style.setProperty("--rx",(-py*26).toFixed(1)+"deg");t.style.setProperty("--ry",(px*30).toFixed(1)+"deg");
    var L=document.getElementById("ic3dLight");if(L){L.setAttribute("x",(-18+px*70).toFixed(0));L.setAttribute("y",(-26+py*70).toFixed(0))}},{passive:true});
  document.addEventListener("pointerleave",function(){if(cur){cur.style.removeProperty("--rx");cur.style.removeProperty("--ry");cur.classList.remove("tilt");cur=null}},true)})();

/* ---------- ART2: redrawn spell and weapon icons (64 unit artboards) ---------- */
var ART2=(function(){
var D='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+
'<filter id="n2B3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>'+
'<filter id="n2B6" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>'+
'<linearGradient id="n2Steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7fafd"/><stop offset=".42" stop-color="#b3bfcf"/><stop offset=".58" stop-color="#7a8698"/><stop offset="1" stop-color="#363f4c"/></linearGradient>'+
'<linearGradient id="n2Gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4c8"/><stop offset=".45" stop-color="#f0bf4a"/><stop offset="1" stop-color="#8a5610"/></linearGradient>'+
'<linearGradient id="n2Wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3214"/><stop offset=".45" stop-color="#b07a42"/><stop offset="1" stop-color="#4a2a10"/></linearGradient>'+
'<linearGradient id="n2Skin" x1="0" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="#f6d2b4"/><stop offset=".5" stop-color="#dca07a"/><stop offset="1" stop-color="#9a5e3c"/></linearGradient>'+
'<linearGradient id="n2SkinL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe0c8"/><stop offset="1" stop-color="#d49470"/></linearGradient>'+
'<radialGradient id="n2FireCore" cx=".42" cy=".38" r=".62"><stop offset="0" stop-color="#ffffff"/><stop offset=".22" stop-color="#fff3b0"/><stop offset=".48" stop-color="#ffb43c"/><stop offset=".76" stop-color="#ff5a14"/><stop offset="1" stop-color="#a81c08"/></radialGradient>'+
'<linearGradient id="n2Tongue" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6c8"/><stop offset=".28" stop-color="#ffc448"/><stop offset=".62" stop-color="#ff6a1a"/><stop offset="1" stop-color="#c0200a"/></linearGradient>'+
'<linearGradient id="n2Hell" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd27a"/><stop offset=".3" stop-color="#ff6a1a"/><stop offset=".7" stop-color="#c0160a"/><stop offset="1" stop-color="#4a0404"/></linearGradient>'+
'<linearGradient id="n2HolyT" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#fff0a8"/><stop offset=".7" stop-color="#ffc83a"/><stop offset="1" stop-color="#d88a0e"/></linearGradient>'+
'<linearGradient id="n2Beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0" stop-opacity="0"/><stop offset=".35" stop-color="#fff2b8" stop-opacity=".55"/><stop offset="1" stop-color="#ffffff" stop-opacity=".95"/></linearGradient>'+
'<linearGradient id="n2Tail" gradientUnits="userSpaceOnUse" x1="40" y1="24" x2="6" y2="58"><stop offset="0" stop-color="#fff2b8"/><stop offset=".3" stop-color="#ff9a30"/><stop offset=".7" stop-color="#e0400e" stop-opacity=".6"/><stop offset="1" stop-color="#a01808" stop-opacity="0"/></linearGradient>'+
'<linearGradient id="n2HolyTail" gradientUnits="userSpaceOnUse" x1="46" y1="18" x2="6" y2="58"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#ffe48a"/><stop offset=".75" stop-color="#ffb428" stop-opacity=".4"/><stop offset="1" stop-color="#ffb428" stop-opacity="0"/></linearGradient>'+
'<radialGradient id="n2Heal" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#f4fffb"/><stop offset=".3" stop-color="#8ff5d2"/><stop offset=".66" stop-color="#1fbf90"/><stop offset="1" stop-color="#095a48"/></radialGradient>'+
'<radialGradient id="n2Arc" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#faf6ff"/><stop offset=".3" stop-color="#cbb6ff"/><stop offset=".66" stop-color="#7a5cf0"/><stop offset="1" stop-color="#2a1872"/></radialGradient>'+
'<radialGradient id="n2Holy" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#fff2b8"/><stop offset=".65" stop-color="#ffcf4a"/><stop offset="1" stop-color="#c8860c"/></radialGradient>'+
'<linearGradient id="n2Shield" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#eaf6ff"/><stop offset=".3" stop-color="#8fc6f6"/><stop offset=".72" stop-color="#2d6cc0"/><stop offset="1" stop-color="#142f66"/></linearGradient>'+
'<radialGradient id="n2Iris" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#fff3b0"/><stop offset=".32" stop-color="#ffb030"/><stop offset=".7" stop-color="#e2500e"/><stop offset="1" stop-color="#6a1200"/></radialGradient>'+
'<linearGradient id="n2Sclera" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e2c9a8"/></linearGradient>'+
'<radialGradient id="n2Necro" cx=".4" cy=".34" r=".75"><stop offset="0" stop-color="#f0e8ff"/><stop offset=".32" stop-color="#b394f2"/><stop offset=".68" stop-color="#5e34b8"/><stop offset="1" stop-color="#1c0e40"/></radialGradient>'+
'<linearGradient id="n2Water" x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#ecfffc"/><stop offset=".35" stop-color="#86f2e2"/><stop offset=".72" stop-color="#1eaeb0"/><stop offset="1" stop-color="#08505e"/></linearGradient>'+
'<linearGradient id="n2Prism" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5ad8"/><stop offset=".35" stop-color="#a874ff"/><stop offset=".7" stop-color="#4fbcff"/><stop offset="1" stop-color="#7affc0"/></linearGradient>'+
'<linearGradient id="n2Horn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5a4a"/><stop offset=".45" stop-color="#3a1c14"/><stop offset="1" stop-color="#120604"/></linearGradient>'+
'<linearGradient id="n2Cloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4ead2"/><stop offset="1" stop-color="#b49a6a"/></linearGradient>'+
'<clipPath id="n2ShieldClip"><path d="M32 7 52 13C52 30 47 46 32 57 17 46 12 30 12 13z"/></clipPath>'+
'</defs></svg>';
function H(cx,cy,r,c,o){return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+c+'" opacity="'+o+'" filter="url(#n2B6)"/>'}
function SP(x,y,r,c,cls,dl){return '<path'+(cls?' class="'+cls+'"':'')+(dl?' style="animation-delay:'+dl+'s"':'')+' d="M'+x+' '+(y-r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+r)+'Q'+x+' '+y+' '+(x-r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-r)+'Z" fill="'+c+'"/>'}
function FL(cx,b,w,h,fill,cls){var p='M'+cx+' '+(b-h)+'C'+(cx+w*.12)+' '+(b-h*.7)+' '+(cx+w*.6)+' '+(b-h*.58)+' '+(cx+w*.52)+' '+(b-h*.26)+'C'+(cx+w*.46)+' '+(b+h*.02)+' '+(cx-w*.46)+' '+(b+h*.02)+' '+(cx-w*.52)+' '+(b-h*.26)+'C'+(cx-w*.58)+' '+(b-h*.5)+' '+(cx-w*.2)+' '+(b-h*.52)+' '+(cx-w*.06)+' '+(b-h*.74)+'C'+(cx-w*.02)+' '+(b-h*.86)+' '+cx+' '+(b-h*.93)+' '+cx+' '+(b-h)+'Z';return '<path'+(cls?' class="'+cls+'"':'')+' d="'+p+'" fill="'+fill+'"/>'}
function HEART(s,tx,ty){return 'M32 52C18 42 10 34 10 24C10 16 16 11 22.5 11C27 11 30 13.5 32 17C34 13.5 37 11 41.5 11C48 11 54 16 54 24C54 34 46 42 32 52Z'}
function dots(a,c,cls){return a.map(function(p,i){return '<circle class="'+(cls||"")+'" style="animation-delay:-'+(i*0.7).toFixed(1)+'s" cx="'+p[0]+'" cy="'+p[1]+'" r="'+p[2]+'" fill="'+c+'"/>'}).join("")}
function tierFx(T,c){if(T<2)return ["",""];var back=H(32,32,24+T*2,c,.18+T*.07),front="",n=T*2;
  for(var i=0;i<n;i++){var a=i/n*6.283+.4,R=26+(i%2)*2;front+=SP((32+Math.cos(a)*R).toFixed(1),(32+Math.sin(a)*R).toFixed(1),(T>=3?3:2.4),"#fff6d8","n2-tw",(-i*.35).toFixed(2))}
  if(T>=3)front='<circle cx="32" cy="32" r="29" fill="none" stroke="'+c+'" stroke-width="1.2" stroke-dasharray="1.5 4" opacity=".75" class="n2-sp"/>'+front;
  return [back,front]}
var A={};
A.firebolt=function(T){return H(38,26,17,"#ff6a1a",.6)+
  '<g class="n2-pu"><path d="M33 31 5 59 13 50 31 27Z" fill="url(#n2Tail)"/><path d="M41 31 17 60 21 54 38 28Z" fill="url(#n2Tail)" opacity=".75"/><path d="M31 23 4 45 10 42 30 20Z" fill="url(#n2Tail)" opacity=".65"/></g>'+
  '<g class="n2-fl" style="transform-origin:40px 24px">'+'<path d="M40 11C46 13 51 18 52 24C53 31 48 37 40 37C32 37 27 31 28 24C28.5 20 31 16 34 14C33 18 34 20 36 21C35 17 37 13 40 11Z" fill="#ff5a14"/>'+
  '<circle cx="40" cy="25" r="10" fill="url(#n2FireCore)"/></g><ellipse cx="37" cy="21" rx="3.6" ry="2.4" fill="#fff" opacity=".85"/>'+dots([[22,44,1.5],[15,38,1.1],[27,52,1.3],[11,50,1],[33,46,.9]],"#ffc04a","n2-ri")};
A.unarmed=function(){return H(36,24,16,"#ffb43c",.55)+
  '<path d="M36 4 39.5 15 49 8 45 19 57 19 47 26 56 34 44 32 46 44 37 35 31 46 30 33 20 38 25 28 15 23 27 21 22 10 31 16Z" fill="#ffd24a" opacity=".95" class="n2-pu"/><path d="M36 11 38 18 44 15 42 21 49 22 43 26 48 31 41 29 41 36 36 31 33 37 32 30 27 32 30 27 24 24 31 23 29 17 33 19Z" fill="#fff8d8"/>'+
  '<path d="M4 30H13M2 37H12M5 44H13" stroke="#ffd9a0" stroke-width="2" stroke-linecap="round" opacity=".7"/>'+
  '<path d="M21 62 23 47H44L46 62Z" fill="url(#n2Skin)"/><path d="M21.6 50H45.4L45.9 55.5H21Z" fill="url(#n2Cloth)" stroke="#6a5030" stroke-width=".7"/><path d="M26 50 24 55.5M33 50 32 55.5M40 50 40 55.5" stroke="#8a6a3e" stroke-width=".8"/>'+
  '<rect x="17" y="27" width="32" height="22" rx="8" fill="url(#n2Skin)" stroke="#6a3a20" stroke-width="1.3"/>'+
  [[17,21,15],[25,19,16],[33,19.5,15.5],[41,22,13.5]].map(function(f){return '<rect x="'+f[0]+'" y="'+f[1]+'" width="8.4" height="'+f[2]+'" rx="4.2" fill="url(#n2SkinL)" stroke="#6a3a20" stroke-width="1.2"/><ellipse cx="'+(f[0]+4.2)+'" cy="'+(f[1]+3)+'" rx="2.6" ry="1.4" fill="#fff2e6" opacity=".75"/><path d="M'+(f[0]+1.6)+' '+(f[1]+f[2]-5)+'q2.6 1.6 5.2 0" stroke="#9a5a38" stroke-width=".8" fill="none"/>'}).join("")+
  '<path d="M15 37C15 31 21 30 27 32L35 35C37.5 36 37 40.5 34 40.5H21C17.5 40.5 15 40 15 37Z" fill="url(#n2SkinL)" stroke="#6a3a20" stroke-width="1.2"/><ellipse cx="22" cy="34" rx="3.5" ry="1.5" fill="#fff2e6" opacity=".6"/>'+
  '<path d="M19.5 21.5l-1.6-2.4M27.5 19.5l-1.4-2.6M35.5 20l-1.2-2.6M43.5 22.5l-1-2.4" stroke="#c9a892" stroke-width="1.6" stroke-linecap="round"/>'};
A.cure=function(T){var t=tierFx(T,"#4ff0c0");return t[0]+H(32,31,20,"#2fe0a6",.5)+'<circle cx="32" cy="31" r="25" fill="none" stroke="#9cf6d8" stroke-width="1.3" stroke-dasharray="2 5" opacity=".6" class="n2-sp"/>'+
  '<path d="'+HEART()+'" fill="url(#n2Heal)" stroke="#064a3a" stroke-width="1.4"/><path d="M16.5 20C17.5 15 22.5 13.5 26 15.5C22 17 19 20.5 18.2 25C16.8 23.6 16.2 22 16.5 20Z" fill="#fff" opacity=".8"/>'+
  '<g filter="url(#n2B3)" opacity=".9"><rect x="28" y="20" width="8" height="21" rx="2" fill="#d8fff2"/><rect x="21.5" y="26.5" width="21" height="8" rx="2" fill="#d8fff2"/></g><rect x="29" y="21" width="6" height="19" rx="1.6" fill="#fff"/><rect x="22.5" y="27.5" width="19" height="6" rx="1.6" fill="#fff"/>'+
  dots([[14,46,1.4],[50,44,1.2],[44,54,1],[20,55,1.1]],"#c8fff0","n2-ri")+t[1]};
A.thaum=function(){return H(32,32,18,"#ff8a2a",.45)+
  '<g stroke="#ffcf6b" stroke-width="2.2" fill="none" stroke-linecap="round" class="n2-pu"><path d="M10.5 23Q6 32 10.5 41"/><path d="M53.5 23Q58 32 53.5 41"/><path d="M5.5 19Q-.5 32 5.5 45" opacity=".55"/><path d="M58.5 19Q64.5 32 58.5 45" opacity=".55"/></g>'+
  '<path d="M13 32C20 20 44 20 51 32C44 44 20 44 13 32Z" fill="url(#n2Sclera)" stroke="url(#n2Gold)" stroke-width="2.4"/>'+
  '<circle cx="32" cy="32" r="9.6" fill="url(#n2Iris)" stroke="#5a1000" stroke-width="1"/><g class="n2-pu"><ellipse cx="32" cy="32" rx="2.3" ry="7.6" fill="#1a0400"/></g><circle cx="28.8" cy="28.6" r="2.1" fill="#fff"/><circle cx="35" cy="35.4" r=".9" fill="#fff" opacity=".7"/>'+
  '<path d="M15 31C21 23.5 43 23.5 49 31" stroke="#7a4a20" stroke-width="1" fill="none" opacity=".5"/>'+
  FL(24,19,5,8,"url(#n2Tongue)","n2-fl")+FL(32,16,6,10,"url(#n2Tongue)","n2-fl")+FL(40,19,5,8,"url(#n2Tongue)","n2-fl")+
  '<path d="M22 49l2 2.5M32 50v3M42 49l-2 2.5" stroke="#ffcf6b" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>'};
A.bward=function(){return H(32,32,20,"#4fa8ff",.5)+
  '<path d="M32 7 52 13C52 30 47 46 32 57 17 46 12 30 12 13Z" fill="url(#n2Shield)"/>'+
  '<g clip-path="url(#n2ShieldClip)"><rect class="n2-sh" x="-20" y="0" width="12" height="70" fill="#fff" opacity=".35" transform="skewX(-20)"/><path d="M32 7V57" stroke="#ffffff" stroke-width="1" opacity=".25"/></g>'+
  '<path d="M32 7 52 13C52 30 47 46 32 57 17 46 12 30 12 13Z" fill="none" stroke="url(#n2Gold)" stroke-width="2.6" stroke-linejoin="round"/><path d="M32 11.5 48 16.5C47.6 30.5 43.4 43 32 52 20.6 43 16.4 30.5 16 16.5Z" fill="none" stroke="#e6f4ff" stroke-width="1" opacity=".45"/>'+
  '<g filter="url(#n2B3)">'+SP(32,30,10,"#bfe4ff")+'</g>'+SP(32,30,9,"#ffffff")+SP(32,30,4.5,"#bfe4ff")+
  '<circle cx="32" cy="30" r="13" fill="none" stroke="#dff1ff" stroke-width="1" stroke-dasharray="2 3" opacity=".7" class="n2-sp"/>'+
  SP(49,15,4,"#fff4c0","n2-tw")+'<path d="M45 18 52 11" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>'};
A.guidance=function(){return H(32,28,19,"#ffd15a",.6)+
  '<g stroke="#fff2b8" stroke-width="1.3" stroke-linecap="round" opacity=".6" class="n2-pu"><path d="M32 3V9M32 47V53M7 28H13M51 28H57M14 10l4.5 4.5M50 10l-4.5 4.5M14 46l4.5-4.5M50 46l-4.5-4.5"/></g>'+
  '<g class="n2-sp" style="transform-origin:32px 28px;animation-duration:18s">'+'<g transform="rotate(45 32 28)">'+SP(32,28,11,"#ffe48a")+'</g></g>'+SP(32,28,17,"url(#n2Holy)")+'<circle cx="32" cy="28" r="3.4" fill="#fff"/>'+
  '<ellipse cx="32" cy="55" rx="15" ry="4" fill="none" stroke="url(#n2Gold)" stroke-width="2.6"/><ellipse cx="32" cy="55" rx="15" ry="4" fill="none" stroke="#fff6d0" stroke-width=".8" opacity=".8"/>'+
  '<path d="M27 45 32 52 37 45" stroke="#ffe48a" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" class="n2-pu"/>'+
  dots([[20,40,1.1],[44,38,1],[25,47,.9],[40,48,1]],"#fff2b8","n2-fa")};
A.cflames=function(){return H(32,34,18,"#ff6a1a",.55)+
  '<g class="n2-sp" style="animation-duration:6s"><path d="M10 38A22 22 0 0 1 40 11" stroke="#ffb03a" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M41 6 46 12 38 14Z" fill="#ffb03a"/><path d="M54 26A22 22 0 0 1 24 53" stroke="#ff7a2a" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M23 58 18 52 26 50Z" fill="#ff7a2a"/></g>'+
  FL(32,50,24,36,"url(#n2Tongue)","n2-fl")+FL(32,50,13,22,"#ffe48a","n2-fl")+'<ellipse cx="32" cy="45" rx="4" ry="3" fill="#fff"/>'};
A.retrieve=function(){return H(36,38,18,"#9a7aff",.55)+
  '<path d="M30 58C26 52 25 46 26 40L26 26C26 23.5 30 23.5 30 26L30 36 31 20C31 17.5 35 17.5 35 20L35 35 36 18C36 15.5 40 15.5 40 18L40 35 41 21C41 18.5 45 18.5 45 21L45 40 48 34C49.5 31.5 53 33 52 36L47 50C45 55 42 58 38 58Z" fill="url(#n2Arc)" opacity=".9" stroke="#e2d6ff" stroke-width="1.2"/>'+
  '<path d="M30 44C33 41 39 41 42 44" stroke="#efe6ff" stroke-width="1" fill="none" opacity=".6"/>'+
  '<circle cx="13" cy="15" r="6.5" fill="url(#n2Gold)" stroke="#5a3a0a" stroke-width="1"/><circle cx="11" cy="13" r="2" fill="#fff" opacity=".8"/>'+
  '<g stroke="#cbb6ff" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2.5 3" class="n2-flow"><path d="M19 19 27 26"/><path d="M17 23 24 30"/><path d="M21 15 30 21"/></g>'};
A.sburst=function(T,col){col=col||"#ff7a2a";var t=tierFx(T,col);return t[0]+H(32,32,20,col,.6)+
  '<g class="n2-sp" style="animation-duration:20s"><path d="M32 4 36 22 50 10 42 26 60 28 43 34 54 49 38 40 36 58 30 41 16 52 24 36 5 34 23 28 12 13 28 22Z" fill="'+col+'" opacity=".95"/></g>'+
  '<path d="M32 13 35 25 44 18 39 28 51 30 39 34 46 44 35 38 33 50 30 38 20 45 26 34 14 32 26 29 19 19 29 25Z" fill="#fff" opacity=".85"/><circle cx="32" cy="31" r="5" fill="#fff"/>'+
  '<path d="M8 10l4 3-1 2zM57 13l-4 3 1 1.8zM9 55l4-3 .8 2zM56 54l-4-3-.6 2.2z" fill="'+col+'"/>'+t[1]};
A.sflame=function(T){var t=tierFx(T,"#ffd15a");return t[0]+'<rect x="23" y="2" width="18" height="48" rx="9" fill="url(#n2Beam)" class="n2-pu"/>'+H(32,46,14,"#ffd15a",.6)+
  FL(32,58,22,28,"url(#n2HolyT)","n2-fl")+FL(32,58,11,16,"#ffffff","n2-fl")+
  '<ellipse cx="32" cy="57" rx="17" ry="3.6" fill="none" stroke="#ffe08a" stroke-width="1.4" opacity=".7"/>'+dots([[27,14,1.1],[37,22,1],[30,30,.9],[35,9,.8]],"#fffbe0","n2-fa")+t[1]};
A.bhands=function(T){var t=tierFx(T,"#ff7a2a");
  var f=function(x,y,h,r){return '<rect x="'+x+'" y="'+y+'" width="4.6" height="'+h+'" rx="2.3" transform="rotate('+r+' '+(x+2.3)+' '+(y+h)+')" fill="url(#n2SkinL)" stroke="#8a5434" stroke-width=".8"/><ellipse cx="'+(x+2.3)+'" cy="'+(y+2.2)+'" rx="1.5" ry="1.1" transform="rotate('+r+' '+(x+2.3)+' '+(y+h)+')" fill="#fff4ea" opacity=".8"/>'};
  var hand='<g>'+'<rect x="39" y="54" width="12" height="10" rx="2" fill="url(#n2Skin)" stroke="#8a5434" stroke-width=".8"/>'+
    f(37.4,33,17,-9)+f(41.8,30.5,19,-2)+f(46.2,32,17,6)+f(50.2,36.5,13,14)+
    '<rect x="37" y="43" width="16" height="14" rx="6" fill="url(#n2Skin)" stroke="#8a5434" stroke-width=".8"/>'+
    '<rect x="31.5" y="45" width="4.8" height="12" rx="2.4" transform="rotate(-48 36 55)" fill="url(#n2SkinL)" stroke="#8a5434" stroke-width=".8"/>'+
    '<path d="M40 49q5 2 10 0" stroke="#b07250" stroke-width=".7" fill="none" opacity=".7"/></g>';
  return t[0]+H(32,22,20,"#ff6a1a",.6)+
  '<g class="n2-fl" style="transform-origin:32px 32px">'+'<g transform="rotate(-30 32 34)">'+FL(32,34,14,28,"url(#n2Tongue)")+'</g><g transform="rotate(30 32 34)">'+FL(32,34,14,28,"url(#n2Tongue)")+'</g>'+FL(32,34,17,32,"url(#n2Tongue)")+FL(32,34,8,18,"#ffe8a0")+'</g>'+
  hand+'<g transform="translate(64 0) scale(-1 1)">'+hand+'</g>'+dots([[20,12,1.2],[44,10,1],[32,6,1.1]],"#ffd27a","n2-ri")+t[1]};
A.cbolt=function(T){var t=tierFx(T,"#b48cff");return t[0]+H(32,32,20,"#a874ff",.55)+
  '<path d="M38 3 17 34H30L22 61 47 25H34L43 3Z" fill="url(#n2Prism)" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" class="n2-zap"/><path d="M37 8 23 31H33L27 51 42 28H31.5L38.5 8Z" fill="#fff" opacity=".55"/>'+
  '<path d="M10 14 13 18 10 22 7 18Z" fill="#ff5ad8" class="n2-tw"/><path d="M54 38 57 42 54 46 51 42Z" fill="#7affc0" class="n2-tw" style="animation-delay:-.6s"/><path d="M52 8 55 12 52 16 49 12Z" fill="#4fbcff" class="n2-tw" style="animation-delay:-1.1s"/>'+t[1]};
A.gbolt=function(T){var t=tierFx(T,"#ffd15a");return t[0]+'<path d="M5 59 43 17 49 23Z" fill="url(#n2HolyTail)"/><path d="M8 58 45 19" stroke="#fff" stroke-width="1.2" opacity=".7"/>'+H(46,19,13,"#ffd15a",.7)+
  '<g class="n2-sp" style="transform-origin:46px 19px;animation-duration:10s">'+'<g transform="rotate(45 46 19)">'+SP(46,19,8,"#fff2b8")+'</g></g>'+SP(46,19,14,"url(#n2Holy)")+'<circle cx="46" cy="19" r="3" fill="#fff"/>'+
  SP(24,40,2.6,"#fff4c8","n2-tw")+SP(16,50,2,"#fff4c8","n2-tw",-.5)+SP(32,31,2.2,"#fff4c8","n2-tw",-.9)+t[1]};
A.flife=function(T){var t=tierFx(T,"#b18cf0");return t[0]+H(32,32,20,"#8a5ce0",.55)+
  '<circle cx="32" cy="31" r="25" fill="none" stroke="#c9b3ff" stroke-width="1.6" stroke-dasharray="6 3" opacity=".55" class="n2-sp"/>'+
  '<path d="'+HEART()+'" fill="url(#n2Necro)" stroke="#1a0a3a" stroke-width="1.4"/><path d="M16.5 20C17.5 15 22.5 13.5 26 15.5C22 17 19 20.5 18.2 25C16.8 23.6 16.2 22 16.5 20Z" fill="#fff" opacity=".7"/>'+
  '<path d="M32 18 29 26 35 31 30 39 33 46" stroke="#b6ffcf" stroke-width="1.6" fill="none" stroke-linejoin="round" class="n2-pu"/><path d="M35 31 42 28M29 26 22 25" stroke="#b6ffcf" stroke-width="1.1" opacity=".8"/>'+
  '<path d="M18 9C16 5 20 3 18 0M46 9C48 5 44 3 46 0" stroke="#d8c8ff" stroke-width="1.4" fill="none" opacity=".5" class="n2-ri"/>'+t[1]};
A.dmagic=function(){return H(28,28,18,"#9a7aff",.55)+
  '<rect x="40" y="38" width="7" height="22" rx="3" transform="rotate(-45 43.5 49)" fill="url(#n2Wood)" stroke="#2a1404" stroke-width="1"/><rect x="38" y="36" width="8" height="5" rx="1.5" transform="rotate(-45 42 38.5)" fill="url(#n2Gold)"/>'+
  '<circle cx="27" cy="27" r="15.5" fill="url(#n2Arc)" opacity=".55"/>'+
  '<g class="n2-sp" style="transform-origin:27px 27px;animation-duration:12s" stroke="#f2ecff" stroke-width="1.1" fill="none" opacity=".9"><circle cx="27" cy="27" r="9"/><path d="M27 18.5 34.4 31.3H19.6Z"/><path d="M27 35.5 19.6 22.7H34.4Z" opacity=".55"/><circle cx="27" cy="27" r="2.2" fill="#f2ecff"/></g>'+
  '<circle cx="27" cy="27" r="15.5" fill="none" stroke="url(#n2Gold)" stroke-width="3.6"/><path d="M17 20A12 12 0 0 1 25 14.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>'+
  SP(50,12,3.4,"#e8dcff","n2-tw")+SP(9,48,2.6,"#e8dcff","n2-tw",-.7)};
A.rebuke=function(T){var t=tierFx(T,"#ff4a1a");return t[0]+H(32,40,20,"#ff3a10",.6)+
  '<path d="M17 8C7 20 9 36 25 45C18 36 16.5 25 22 13Z" fill="url(#n2Horn)" stroke="#0a0302" stroke-width="1"/><path d="M47 8C57 20 55 36 39 45C46 36 47.5 25 42 13Z" fill="url(#n2Horn)" stroke="#0a0302" stroke-width="1"/>'+
  '<path d="M16 11C10 20 11 31 19 39" stroke="#c88a6a" stroke-width="1" fill="none" opacity=".6"/><path d="M48 11C54 20 53 31 45 39" stroke="#c88a6a" stroke-width="1" fill="none" opacity=".6"/>'+
  FL(32,60,28,42,"url(#n2Hell)","n2-fl")+FL(32,60,16,28,"url(#n2Tongue)","n2-fl")+FL(32,60,7,13,"#fff0c0","n2-fl")+dots([[20,30,1.3],[44,26,1.1],[27,20,1],[40,16,.9]],"#ffb43c","n2-ri")+t[1]};
A.sray=function(T){var t=tierFx(T,"#ff7a2a");var ray=function(x,y,dl){return '<g class="n2-pu" style="animation-delay:'+dl+'s"><path d="M12 53L'+x+' '+y+'" stroke="#ff6a1a" stroke-width="5" stroke-linecap="round" opacity=".55" filter="url(#n2B3)"/><path d="M12 53L'+x+' '+y+'" stroke="#ffb43c" stroke-width="2.6" stroke-linecap="round"/><path d="M12 53L'+x+' '+y+'" stroke="#fff" stroke-width="1" stroke-linecap="round"/><circle cx="'+x+'" cy="'+y+'" r="4.2" fill="url(#n2FireCore)"/></g>'};
  return t[0]+H(14,50,12,"#ff6a1a",.7)+ray(34,8,0)+ray(52,13,-.3)+ray(56,33,-.6)+'<circle cx="12" cy="53" r="6.5" fill="url(#n2FireCore)"/>'+t[1]};
A.lresto=function(T){var t=tierFx(T,"#5fe8e0");return t[0]+H(32,36,19,"#3ae0d0",.5)+
  '<ellipse cx="32" cy="47" rx="23" ry="6" fill="none" stroke="#a8fff4" stroke-width="1.4" stroke-dasharray="3 4" opacity=".7" class="n2-sp" style="transform-origin:32px 47px"/>'+
  '<path d="M32 5C40 19 48 29 48 39C48 49 40.5 56 32 56C23.5 56 16 49 16 39C16 29 24 19 32 5Z" fill="url(#n2Water)" stroke="#d2fffa" stroke-width="1.2"/><path d="M22 36C22 29 26 23 29 19" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".75"/>'+
  SP(35,40,8,"#ffffff")+SP(35,40,3.5,"#a8fff4")+SP(14,18,2.4,"#d2fffa","n2-tw")+SP(52,22,2,"#d2fffa","n2-tw",-.8)+t[1]};
A.spear=function(){return H(40,22,14,"#c8d6e8",.25)+'<g transform="rotate(42 32 32)">'+
  '<rect x="30.3" y="20" width="3.4" height="44" rx="1.6" fill="url(#n2Wood)" stroke="#2a1404" stroke-width=".8"/>'+
  '<path d="M32 -2C37.5 7 38 15 32 23 26 15 26.5 7 32 -2Z" fill="url(#n2Steel)" stroke="#1e242c" stroke-width="1"/><path d="M32 1V20" stroke="#fff" stroke-width=".9" opacity=".75"/>'+
  '<rect x="29.2" y="22" width="5.6" height="7" rx="1.4" fill="url(#n2Gold)" stroke="#5a3a0a" stroke-width=".6"/><path d="M29.4 24.5h5.2M29.4 26.8h5.2" stroke="#6a4410" stroke-width=".7"/>'+
  '<path d="M33.7 31 40 35 33.7 39" fill="#b3263a" stroke="#4a0a12" stroke-width=".6" class="n2-pu"/><rect x="29.6" y="59" width="4.8" height="5" rx="1.2" fill="url(#n2Gold)"/></g>'};
function has(id){return !!A[id]}
function art(id,T,col,cls){if(!A[id])return null;return '<svg class="art n2 '+(cls||"")+'" viewBox="0 0 64 64" aria-hidden="true">'+A[id](Math.max(1,Math.min(4,T||1)),col)+'</svg>'}
(function(){var w=document.createElement("div");w.innerHTML=D;document.body.appendChild(w.firstChild)})();
return {art:art,has:has}})();

/* ---------- IART2: redrawn inventory items ---------- */
(function(){
var D={};
function sv(W,H,inner){return '<svg class="iart n2" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet">'+inner+'</svg>'}
function hl(d,o){return '<path d="'+d+'" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity="'+(o||.6)+'"/>'}
var G='<defs>'+
'<linearGradient id="i2Leather" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a86a3a"/><stop offset=".5" stop-color="#6e3e1c"/><stop offset="1" stop-color="#3a1e0c"/></linearGradient>'+
'<linearGradient id="i2Cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8344a"/><stop offset=".55" stop-color="#7a1426"/><stop offset="1" stop-color="#3a0610"/></linearGradient>'+
'<linearGradient id="i2Parch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf0d6"/><stop offset="1" stop-color="#d9bf8a"/></linearGradient>'+
'<linearGradient id="i2Glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".5"/><stop offset=".3" stop-color="#ffffff" stop-opacity=".08"/><stop offset=".8" stop-color="#ffffff" stop-opacity=".02"/><stop offset="1" stop-color="#ffffff" stop-opacity=".3"/></linearGradient>'+
'<radialGradient id="i2Red" cx=".38" cy=".38" r=".7"><stop offset="0" stop-color="#ffb4bc"/><stop offset=".35" stop-color="#ff3a52"/><stop offset=".75" stop-color="#b0081e"/><stop offset="1" stop-color="#4a0008"/></radialGradient>'+
'<radialGradient id="i2Amber" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="#fff2b0"/><stop offset=".4" stop-color="#ffbe3a"/><stop offset="1" stop-color="#9a5208"/></radialGradient>'+
'<radialGradient id="i2Violet" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#d6c6ff"/><stop offset=".7" stop-color="#8a6af0"/><stop offset="1" stop-color="#3a2490"/></radialGradient>'+
'<linearGradient id="i2Iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa4b2"/><stop offset=".5" stop-color="#5a6270"/><stop offset="1" stop-color="#262a32"/></linearGradient>'+
'<linearGradient id="i2Rope" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ecd09a"/><stop offset="1" stop-color="#9a7040"/></linearGradient>'+
'</defs>';
(function(){var w=document.createElement("div");w.innerHTML='<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+G+'</svg>';document.body.appendChild(w.firstChild)})();
D.spear=function(){return sv(24,96,'<rect x="10.4" y="24" width="3.2" height="70" rx="1.5" fill="url(#n2Wood)" stroke="#2a1404" stroke-width=".7"/><path d="M11.2 30v60" stroke="#e0b07a" stroke-width=".6" opacity=".5"/>'+
  '<path d="M12 2C17.5 10 18 19 12 28 6 19 6.5 10 12 2Z" fill="url(#n2Steel)" stroke="#1e242c" stroke-width="1"/><path d="M12 5V25" stroke="#4a5462" stroke-width=".8"/>'+hl("M10 8C9 13 9.4 18 11 22",.7)+
  '<rect x="9" y="27" width="6" height="9" rx="1.4" fill="url(#n2Gold)" stroke="#5a3a0a" stroke-width=".6"/><path d="M9.3 30h5.4M9.3 33h5.4" stroke="#6a4410" stroke-width=".7"/>'+
  '<path d="M13.6 38 20 42 13.6 46Z" fill="#b3263a" stroke="#4a0a12" stroke-width=".5"/><rect x="9.6" y="89" width="4.8" height="6" rx="1.2" fill="url(#n2Gold)"/>')};
D.dagger=function(){return sv(24,48,'<path d="M12 1 15.4 8.5 15.2 29H8.8L8.6 8.5Z" fill="url(#n2Steel)" stroke="#1e242c" stroke-width=".8"/><path d="M12 4V27" stroke="#4a5462" stroke-width=".8"/>'+hl("M10.4 9V25",.7)+
  '<path d="M3.5 28.5H20.5L19 32H5Z" fill="url(#n2Gold)" stroke="#5a3a0a" stroke-width=".6"/><circle cx="4" cy="30.2" r="1.6" fill="url(#n2Gold)"/><circle cx="20" cy="30.2" r="1.6" fill="url(#n2Gold)"/>'+
  '<rect x="9.6" y="32" width="4.8" height="11" rx="1.3" fill="url(#i2Leather)" stroke="#2a1006" stroke-width=".6"/><path d="M9.8 34.5l4.4 1.5M9.8 37.5l4.4 1.5M9.8 40.5l4.4 1.5" stroke="#2a1006" stroke-width=".7"/>'+
  '<circle cx="12" cy="45" r="2.6" fill="url(#n2Gold)" stroke="#5a3a0a" stroke-width=".6"/><circle cx="11.2" cy="44.2" r=".8" fill="#fff" opacity=".8"/>')};
D.robe=function(){return sv(48,72,'<path d="M24 3C16 3 12 9 12 15L6 23 2 68Q24 73 46 68L42 23 36 15C36 9 32 3 24 3Z" fill="url(#i2Cloth)" stroke="#1a0408" stroke-width=".9"/>'+
  '<path d="M17 24C15 40 13 54 12 67M31 24C33 40 35 54 36 67" stroke="#3a0610" stroke-width="1.2" fill="none" opacity=".6"/><path d="M20 28C19 44 18 56 18 68" stroke="#ff8a9a" stroke-width="1" fill="none" opacity=".35"/>'+
  '<path d="M18 14C18 8 30 8 30 14 28 19 20 19 18 14Z" fill="#1a0408"/><path d="M24 19V69" stroke="url(#n2Gold)" stroke-width="2.2"/>'+
  '<path d="M12 15 6 23M36 15 42 23" stroke="url(#n2Gold)" stroke-width="1.4"/><path d="M13 35H35L35.6 39H12.4Z" fill="url(#n2Gold)" stroke="#5a3a0a" stroke-width=".5"/><circle cx="24" cy="37" r="2.4" fill="#b3263a" stroke="#ffd98e" stroke-width=".7"/>'+
  '<path d="M4 63Q24 68 44 63" stroke="url(#n2Gold)" stroke-width="1.6" fill="none"/><path d="M6 66.5Q24 71 42 66.5" stroke="#ffd98e" stroke-width=".6" fill="none" opacity=".6"/>')};
D.book=function(){return sv(48,48,'<path d="M38 6H43V42H38Z" fill="url(#i2Parch)" stroke="#8a7050" stroke-width=".6"/><path d="M39.5 8v32M41 8v32" stroke="#b49a6a" stroke-width=".4"/>'+
  '<rect x="5" y="4" width="35" height="40" rx="3" fill="url(#i2Leather)" stroke="#1e0e04" stroke-width="1"/><rect x="8.5" y="7.5" width="28" height="33" rx="1.5" fill="none" stroke="url(#n2Gold)" stroke-width="1.1"/>'+
  '<path d="M5 4h7l-7 7ZM40 4h-7l7 7ZM5 44h7l-7-7ZM40 44h-7l7-7Z" fill="url(#n2Gold)"/><circle cx="22.5" cy="24" r="8.5" fill="#3a1a08" stroke="url(#n2Gold)" stroke-width="1.2"/>'+
  '<path d="M22.5 17C25.5 21 27 23 26.5 26 26 29 24.5 30.5 22.5 30.5 20.5 30.5 19 29 18.5 26 18.3 23.5 20 22 21 20 21.2 22 22 23 22.8 23.4 22.6 21 22 19 22.5 17Z" fill="url(#n2Tongue)"/>'+
  '<rect x="38" y="19" width="7" height="9" rx="2" fill="url(#n2Gold)" stroke="#5a3a0a" stroke-width=".6"/>'+hl("M7 8V40",.25))};
D.callig=function(){return sv(48,48,'<path d="M7 21H23V39A4 4 0 0 1 19 43H11A4 4 0 0 1 7 39Z" fill="#14102c" stroke="#8a96a8" stroke-width="1"/><path d="M8.5 23H21.5V30H8.5Z" fill="#2a2252" opacity=".8"/><rect x="10.5" y="15" width="9" height="6" rx="1.3" fill="url(#i2Leather)"/>'+hl("M9.5 25V38",.5)+
  '<rect x="24" y="34" width="21" height="10" rx="1" fill="url(#i2Parch)" stroke="#8a7050" stroke-width=".6" transform="rotate(-7 34 39)"/><path d="M27 37.5h14M27 40.5h10" stroke="#5a4030" stroke-width=".7" transform="rotate(-7 34 39)"/>'+
  '<path d="M45 2C37 9 29 19 23 33L21 41 25 35C31 23 39 13 45 2Z" fill="#fff6e8" stroke="#9a8a6a" stroke-width=".7"/><path d="M43.5 5 23.5 34" stroke="#b4a080" stroke-width=".7"/><path d="M44 4C41 4 39 6 38 8M42 8C39 8 37 10 36 12M40 12C37 12 35 14 34 16" stroke="#c8b898" stroke-width=".6" fill="none"/>'+
  '<path d="M21 41 22.4 37.6" stroke="#0a0a14" stroke-width="1.8" stroke-linecap="round"/>')};
D.crystal=function(){return sv(24,24,'<circle cx="12" cy="12" r="11" fill="#a48cff" opacity=".3" filter="url(#n2B3)"/><path d="M12 1.5 16.5 9 14.8 22H9.2L7.5 9Z" fill="url(#i2Violet)" stroke="#efe8ff" stroke-width=".7"/><path d="M12 1.5V22M7.5 9H16.5M12 1.5 9.2 22M12 1.5 14.8 22" stroke="#ffffff" stroke-width=".45" opacity=".55"/>'+
  '<path d="M4 13.5 6.6 10 8.4 21H5Z" fill="#7a5cd6" stroke="#e2d8ff" stroke-width=".5"/><path d="M20 12.5 17.6 9.6 15.8 21H19Z" fill="#6a4cc6" stroke="#e2d8ff" stroke-width=".5"/><path d="M10 5.5 11 3" stroke="#fff" stroke-width="1" stroke-linecap="round"/>')};
D.holy=function(){return sv(24,24,'<path d="M5.5 3Q12 8 18.5 3" stroke="#c8aa6a" stroke-width=".9" fill="none"/><circle cx="12" cy="14" r="8.6" fill="url(#n2Gold)" stroke="#5a3a0a" stroke-width=".8"/><circle cx="12" cy="14" r="6.6" fill="none" stroke="#fff2c0" stroke-width=".6" opacity=".7"/>'+
  '<path d="M6.8 17.6 9.6 11.2 12 14.6 14.4 11.2 17.2 17.6Z" fill="#3a1a0c"/><path d="M9 11.5l.6-2.2.7 2.2M13.7 11.5l.7-2.2.6 2.2" stroke="#ff6a2b" stroke-width="1.1"/><circle cx="12" cy="8.4" r="1.3" fill="#fff6d0"/>'+hl("M6 11A7 7 0 0 1 10 7",.7))};
D.parch=function(){return sv(24,24,'<path d="M5 6.5H19V18H5Z" fill="url(#i2Parch)" stroke="#8a7050" stroke-width=".6"/><ellipse cx="5" cy="12.2" rx="2.2" ry="6.2" fill="#e8d4a2" stroke="#8a7050" stroke-width=".6"/><ellipse cx="19" cy="12.2" rx="2.2" ry="6.2" fill="#d8c090" stroke="#8a7050" stroke-width=".6"/>'+
  '<path d="M8 9.5h8M8 12h6.5M8 14.5h8" stroke="#6a5038" stroke-width=".7"/><path d="M10.5 18 12 22.5 13.5 18Z" fill="#b3263a"/><circle cx="12" cy="18" r="1.8" fill="#c8243a" stroke="#6a0a14" stroke-width=".5"/>')};
D.potion=function(){return sv(24,24,'<circle cx="12" cy="15" r="9.5" fill="#ff4f5e" opacity=".3" filter="url(#n2B3)"/><rect x="9.8" y="3.6" width="4.4" height="5.6" rx="1" fill="#d8eef6" opacity=".85" stroke="#8a9aac" stroke-width=".5"/><rect x="9.4" y="1.6" width="5.2" height="3" rx="1" fill="url(#i2Leather)"/>'+
  '<circle cx="12" cy="15.2" r="7.6" fill="url(#i2Red)" stroke="#f2e6ee" stroke-width=".8"/><path d="M5.2 15.6Q12 13 18.8 15.6" stroke="#ffd0d6" stroke-width=".6" fill="none" opacity=".7"/><circle cx="12" cy="15.2" r="7.6" fill="url(#i2Glass)"/>'+
  '<ellipse cx="9.4" cy="12.2" rx="2.3" ry="1.5" fill="#fff" opacity=".7"/><circle cx="14" cy="18" r=".8" fill="#fff" opacity=".55" class="n2-ri"/>')};
D.pepper=function(){return sv(24,24,'<path d="M6.5 9Q4.6 22 12 22Q19.4 22 17.5 9Z" fill="url(#i2Leather)" stroke="#2a1006" stroke-width=".7"/><path d="M6.5 9Q12 5.8 17.5 9" fill="#c84a24" stroke="#5a1406" stroke-width=".6"/>'+
  '<path d="M8.5 6Q12 2.6 15.5 6" stroke="url(#n2Gold)" stroke-width="1.2" fill="none"/><path d="M7.5 13Q12 15 16.5 13" stroke="url(#n2Gold)" stroke-width=".9" fill="none"/>'+
  '<path d="M12 12C14 15 15 16.5 14.6 18.5 14.2 20.3 13.2 21 12 21 10.8 21 9.8 20.3 9.4 18.5 9.2 17 10.4 16 11 15 11.2 16.4 11.8 16.8 12.2 17 12.1 15.4 11.6 13.4 12 12Z" fill="url(#n2Tongue)"/>')};
D.caltrops=function(){var c=function(x,y,s,r){return '<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')"><path d="M0-5 1 0 0 5-1 0Z M-5 0 0-1 5 0 0 1Z" fill="url(#n2Steel)" stroke="#1e242c" stroke-width=".4"/><circle r="1.1" fill="#6a7484"/></g>'};
  return sv(24,24,'<path d="M4.5 12Q3.5 21.5 12 21.5Q20.5 21.5 19.5 12Z" fill="url(#i2Leather)" stroke="#2a1006" stroke-width=".7"/><path d="M4.5 12Q12 8.6 19.5 12" fill="#8a5a30" stroke="#2a1006" stroke-width=".5"/><path d="M8 15.5Q12 17 16 15.5" stroke="#c8a060" stroke-width=".8" fill="none"/>'+c(8,7.5,.9,15)+c(15.5,6.5,1,-10)+c(12,10,.75,40))};
D.crowbar=function(){return sv(24,72,'<path d="M7 6Q2.6 10 7.4 13.6L13 17V66Q13 70.6 17.6 68.6" fill="none" stroke="#0e1014" stroke-width="5.6" stroke-linecap="round"/><path d="M7 6Q2.6 10 7.4 13.6L13 17V66Q13 70.6 17.6 68.6" fill="none" stroke="url(#i2Iron)" stroke-width="3.8" stroke-linecap="round"/>'+
  '<path d="M12 20V62" stroke="#dfe6ee" stroke-width=".9" opacity=".6"/><path d="M14 30v4M14 44v4" stroke="#8a4a20" stroke-width="1.6" opacity=".55"/>')};
D.oil=function(){return sv(24,24,'<path d="M9.5 3H14.5V7L17 10V20A2 2 0 0 1 15 22H9A2 2 0 0 1 7 20V10L9.5 7Z" fill="url(#i2Amber)" stroke="#4a2808" stroke-width=".7"/><rect x="9" y="1.6" width="6" height="2.6" rx="1" fill="url(#i2Leather)"/>'+
  '<path d="M7.4 12H16.6" stroke="#6a3a0a" stroke-width=".7"/><path d="M12 13.5C13.8 16 14.6 17 14.6 18.5A2.6 2.6 0 0 1 9.4 18.5C9.4 17 10.2 16 12 13.5Z" fill="#fff4c0" opacity=".85"/>'+hl("M8.6 11V19.5",.55))};
D.rations=function(){return sv(48,24,'<rect x="4" y="6" width="40" height="13.5" rx="5" fill="url(#i2Parch)" stroke="#6a5030" stroke-width=".8"/><path d="M4.5 10Q24 8 43.5 10" stroke="#b49a6a" stroke-width=".6" fill="none"/>'+
  '<path d="M15 6V19.5M33 6V19.5" stroke="#7a4a1a" stroke-width="2.2"/><path d="M14 6.5 16 19M32 6.5 34 19" stroke="#c89a5a" stroke-width=".6"/>'+
  '<ellipse cx="24" cy="12.8" rx="6.5" ry="4.2" fill="#a8743f" stroke="#5a3a1c" stroke-width=".6"/><path d="M19.5 12Q24 9.4 28.5 12" stroke="#e8c088" stroke-width=".9" fill="none"/><path d="M21 14.5h6" stroke="#6a4420" stroke-width=".6"/>')};
D.rope=function(){var ring=function(r){return '<circle cx="24" cy="24" r="'+r+'" fill="none" stroke="#5a3a18" stroke-width="5.4"/><circle cx="24" cy="24" r="'+r+'" fill="none" stroke="url(#i2Rope)" stroke-width="4"/><circle cx="24" cy="24" r="'+r+'" fill="none" stroke="#7a5228" stroke-width="4" stroke-dasharray="1.2 2.4" opacity=".7"/>'};
  return sv(48,48,ring(17)+ring(11.5)+ring(6)+'<path d="M41 24Q46 34 40 44" stroke="#5a3a18" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="M41 24Q46 34 40 44" stroke="url(#i2Rope)" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M38.5 44.5l3 1.4" stroke="#e8d0a0" stroke-width="1.4"/>'+hl("M12 14A15 15 0 0 1 22 8",.4))};
D.tinder=function(){return sv(24,24,'<rect x="3.5" y="9.5" width="17" height="11" rx="1.6" fill="url(#i2Iron)" stroke="#1e242c" stroke-width=".7"/><rect x="3.5" y="7" width="17" height="3.8" rx="1" fill="#8a96a8" stroke="#1e242c" stroke-width=".6"/>'+
  '<circle cx="9.5" cy="15" r="2" fill="#1e242c"/><path d="M13 13.5h5M13 16.5h5" stroke="#262a32" stroke-width=".8"/>'+hl("M5 12V18.5",.45)+
  '<path d="M17 5 18 2.5 19 5 21.5 6 19 7 18 9.5 17 7 14.5 6Z" fill="#ffd36b" class="n2-tw"/>')};
D.torch=function(){return sv(24,48,'<circle cx="12" cy="11" r="10" fill="#ff8a2a" opacity=".35" filter="url(#n2B3)"/><rect x="10" y="18" width="4" height="28" rx="1.6" fill="url(#n2Wood)" stroke="#2a1404" stroke-width=".5"/>'+
  '<rect x="8.3" y="15.5" width="7.4" height="6.5" rx="1.6" fill="url(#i2Leather)" stroke="#2a1006" stroke-width=".5"/><path d="M8.5 18h7M8.5 20h7" stroke="#2a1006" stroke-width=".5"/>'+
  '<g class="n2-fl" style="transform-origin:12px 17px"><path d="M12 1C15 5 18 8 17.5 12.5 17 16 15 17.5 12 17.5 9 17.5 7 16 6.5 12.5 6.2 9.5 8.4 8 9.6 6 9.8 8.5 11 9.6 11.8 10 11.4 7 11 4 12 1Z" fill="url(#n2Tongue)"/><path d="M12 7C13.6 9.6 14.4 11 14 13 13.7 14.8 12.9 15.6 12 15.6 11.1 15.6 10.3 14.8 10 13 9.8 11.6 10.6 10.6 11.2 9.6 11.4 11 12 11.6 12.4 11.8 12.3 10.2 11.8 8.6 12 7Z" fill="#fff2b8"/></g>')};
D.waterskin=function(){return sv(24,48,'<path d="M10 3H14V9C21 13 21 20 20 30 19 40 16 45 12 45 8 45 5 40 4 30 3 20 3 13 10 9Z" fill="url(#i2Leather)" stroke="#2a1006" stroke-width=".8"/>'+
  '<rect x="9.4" y="1.4" width="5.2" height="3.2" rx="1" fill="#3a2010"/><path d="M5 22C10 24.5 14 24.5 19 22" stroke="#3a1c08" stroke-width="1" fill="none"/><path d="M5.6 22.6C10 25 14 25 18.4 22.6" stroke="#c89060" stroke-width=".5" fill="none" stroke-dasharray="1 1.4"/>'+
  '<path d="M7 26C6.4 33 7.6 39 10.4 42" stroke="#d8a878" stroke-width="1.1" fill="none" opacity=".6"/><path d="M15 12Q18 14 18.5 17" stroke="#d8a878" stroke-width=".8" fill="none" opacity=".5"/>')};
var OLD=IART;IART=function(k){return D[k]?D[k]():OLD(k)};
})();

/* each trade as numbers and gems: what goes in, an arrow, what comes out. The sentence stays for screen readers. */
function spAct(act,name,sub,eq,dis,ba){return '<button class="btn spa'+(act.indexOf("burn")===0?" ghost":"")+'" data-act="'+act+'" aria-label="'+name+". "+sub+'"'+(dis?" disabled":"")+tp(act)+'><b class="spn">'+(ba?'<svg class="ic tm BA" viewBox="0 0 24 24"><path d="M12 3l10 17H2z" fill="currentColor"/></svg>':'')+name+'</b><span class="speq">'+eq.map(function(x){return typeof x==="number"?'<b class="num">'+x+'</b>':x==="to"?'<i>→</i>':rico(x)}).join("")+'</span></button>'}
/* ---------- ART3: painted (lit, textured) raster art for spells, items, dice and resources ---------- */
var ART3=(function(){
//@data spell_art
//@data spell_layers
//@data dice_art
//@data ui_art
//@data item_art
//@data doll_art
var U={};
function url(k,s){if(U[k])return U[k];try{var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);U[k]=URL.createObjectURL(new Blob([a],{type:"image/webp"}))}catch(e){U[k]="data:image/webp;base64,"+s}return U[k]}
var TF={};
function tint(col){var id="n3t"+col.replace("#","");if(TF[id])return id;var h=col.replace("#",""),r=parseInt(h.substr(0,2),16)/255,g=parseInt(h.substr(2,2),16)/255,b=parseInt(h.substr(4,2),16)/255,k=1.35;
  var m=[r*.3*k,r*.59*k,r*.11*k,0,0,g*.3*k,g*.59*k,g*.11*k,0,0,b*.3*k,b*.59*k,b*.11*k,0,0,0,0,0,1,0].map(function(x){return x.toFixed(3)}).join(" ");
  var s=document.getElementById("n3defs");if(!s){s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.id="n3defs";s.setAttribute("width","0");s.setAttribute("height","0");s.style.position="absolute";s.innerHTML="<defs></defs>";document.body.appendChild(s)}
  s.firstChild.insertAdjacentHTML("beforeend",'<filter id="'+id+'" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="'+m+'"/></filter>');TF[id]=1;return id}
function mat(col){var h=col.replace("#",""),r=parseInt(h.substr(0,2),16)/255,g=parseInt(h.substr(2,2),16)/255,b=parseInt(h.substr(4,2),16)/255,k=1.35;return [r*.3*k,r*.59*k,r*.11*k,0,0,g*.3*k,g*.59*k,g*.11*k,0,0,b*.3*k,b*.59*k,b*.11*k,0,0,0,0,0,1,0].map(function(x){return x.toFixed(3)}).join(" ")}
var CYC=["#ff6a2b","#8ee04a","#9fe3ff","#b9c6ff","#5fd08a","#ff7ad9","#7fa8ff"],CYD=1.7;
function cycle(){var id="n3tcycle";if(TF[id])return id;tint("#ffffff");var s=document.getElementById("n3defs"),n=CYC.length,vals=[],kt=[];
  for(var i=0;i<n;i++){vals.push(mat(CYC[i]),mat(CYC[i]));kt.push((i/n).toFixed(4),((i+.55)/n).toFixed(4))}vals.push(mat(CYC[0]));kt.push("1");
  s.firstChild.insertAdjacentHTML("beforeend",'<filter id="'+id+'" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="'+vals[0]+'"><animate attributeName="values" dur="'+(n*CYD)+'s" repeatCount="indefinite" keyTimes="'+kt.join(";")+'" values="'+vals.join(";")+'"/></feColorMatrix></filter>');TF[id]=1;return id}
function dl(id){var h=0;for(var i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))%997;return (h%23)/10}
function lay(id,T,cls){var L=LY[id];T=Math.max(1,Math.min(3,T||1));var t=L.t[T]||L.t[2]||L.t[1];
  return '<svg class="art n2 n3 L3 ly-'+id+' '+(cls||"")+'" viewBox="0 0 64 64" aria-hidden="true">'+L.o.map(function(o){var p=t[o[0]]||L.t[1][o[0]];if(!p)return "";if(p[2])return '<g class="p-'+o[0]+'"'+(o[1]==="screen"?' style="mix-blend-mode:screen"':'')+'><svg class="sprc" x="0" y="0" width="64" height="64" viewBox="0 0 64 64" overflow="hidden"><image class="spr" href="'+url(id+T+o[0],p[0])+'" width="'+(64*p[2])+'" height="64" style="--sn:'+p[2]+';animation-delay:-'+dl(id+o[0])+'s"/></svg></g>';return '<g class="p-'+o[0]+'"'+(o[1]==="screen"?' style="mix-blend-mode:screen"':'')+'><image href="'+url(id+T+o[0],p[0])+'" width="64" height="64"/>'+(p[1]?'<image class="fx" href="'+url(id+T+o[0]+"f",p[1])+'" width="64" height="64" style="animation-delay:-'+dl(id+o[0])+'s"/>':'')+'</g>'}).join("")+'</svg>'}
function art(id,T,col,cls){if(LY[id])return lay(id,T,cls);var e=SP[id];if(!e)return null;T=Math.max(1,Math.min(3,T||1));var t=e[T]||e[2]||e[1];
  var u=url(id+T,t[0]),f=t[1]?url(id+T+"f",t[1]):"",tn=id==="sburst";var fid=tn?tint(col||"#a48cff"):"";
  if(id==="sflame"&&SP.sffig&&SP.sfcol){var fg=url("sffig",SP.sffig[1][0]),cl=SP.sfcol[T]||SP.sfcol[1],ht=SP.sfhit[T]||SP.sfhit[1];
    return '<svg class="art n2 n3 sf3 '+(cls||"")+'" viewBox="0 0 64 64" aria-hidden="true"><image class="sffig" href="'+fg+'" width="64" height="64"/><defs><linearGradient id="sfFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".3" stop-color="#fff"/></linearGradient><mask id="sfMask" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><rect width="64" height="64" fill="url(#sfFade)"/></mask></defs><g mask="url(#sfMask)"><g class="sfcol"><image href="'+url("sfcol"+T,cl[0])+'" x="-4" y="-10" width="72" height="74" preserveAspectRatio="none"/></g></g><g class="sfhit"><image href="'+url("sfhit"+T,ht[0])+'" width="64" height="64"/></g><ellipse class="sflash" cx="32" cy="46" rx="14" ry="18" fill="#ffe2a0"/></svg>'}
  if(tn){var cy=cycle(),inner='<g class="sbspin"><image href="'+u+'" width="64" height="64"/></g>'+(f?'<g class="sbspin2"><image class="sbfx" href="'+f+'" width="64" height="64"/></g>':'');return '<svg class="art n2 n3 sb3 '+(cls||"")+'" viewBox="0 0 64 64" aria-hidden="true"><g class="sbcyc" filter="url(#'+cy+')">'+inner+'</g><g class="sbfix" filter="url(#'+fid+')">'+inner+'</g><g class="sbspin"><image href="'+u+'" width="64" height="64" opacity=".3" style="mix-blend-mode:screen"/></g><circle class="sbcore" cx="32" cy="32" r="6" fill="#fff"/></svg>'}
  return '<svg class="art n2 n3 '+(cls||"")+'" viewBox="0 0 64 64" aria-hidden="true">'+(tn?'<g filter="url(#'+fid+')">':'')+'<image href="'+u+'" width="64" height="64"/>'+(f?'<image class="fx" href="'+f+'" width="64" height="64" style="animation-delay:-'+dl(id)+'s"/>':'')+(tn?'</g><image href="'+u+'" width="64" height="64" opacity=".28" style="mix-blend-mode:screen"/>':'')+'</svg>'}
function item(k){var e=IT[k];if(!e)return null;var w=e[1],h=e[2];return '<svg class="iart n2 n3" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="xMidYMid meet"><image href="'+url("it"+k,e[0])+'" width="'+w+'" height="'+h+'"/></svg>'}
var DY={4:37,6:37,8:37,10:37,12:37,20:37,100:37};
function die(n){var s=DI[n];if(!s)return null;return '<svg class="ic dieico n3 d'+n+'" viewBox="0 0 64 64" aria-hidden="true"><image href="'+url("d"+n,s)+'" width="64" height="64"/><text class="dnum" x="32" y="'+DY[n]+'" text-anchor="middle" dominant-baseline="central" font-size="'+(n===100?20:n>=10?24:27)+'">'+n+'</text></svg>'}
function uiu(k){var s=UI[k];return s?url("ui"+k,s):null}
var RM={sp:"coin",l1:"gem1",l2:"gem2",inn:"innate",hd:"hitdie"};
function res(k,cls){var s=UI[RM[k]];if(!s)return null;return '<svg class="ic ri n3 r-'+k+' '+(cls||"")+'" viewBox="0 0 64 64" aria-hidden="true"><image href="'+url("u"+k,s)+'" width="64" height="64"/></svg>'}
function iurl(k){var e=IT[k];return e?[url("it"+k,e[0]),e[1],e[2]]:null}
function doll(robe,holy){var s=DL["doll"+(robe?1:0)+(holy?1:0)];return s?url("dl"+(robe?1:0)+(holy?1:0),s):null}
return {art:art,has:function(id){return !!(SP[id]||LY[id])},item:item,die:die,res:res,ui:uiu,iurl:iurl,doll:doll}})();
if(typeof IART!=="undefined"){var IART_OLD3=IART;IART=function(k){return ART3.item(k)||IART_OLD3(k)||ownArt(k)}}
/* ---------- state ---------- */
function fresh(){var f=freshBase();applyDefaultEquip(f);f.gear1=1;f.freeFix=1;return f}
function freshBase(){return {inv:defaultInv(),coins:{pp:0,gp:133,ep:0,sp:4,cp:93},charLvl:3,hp:20,temp:0,used:{1:0,2:0,3:0,4:0,5:0,6:0,7:0,8:0,9:0},extra:{1:0,2:0,3:0,4:0,5:0,6:0,7:0,8:0,9:0},sp:3,innate:2,innateOn:false,innRounds:0,free:{rebuke:1,cure:1,dark:1},hd:3,insp:false,conc:null,burst:false,burstUsed:false,conds:[],exh:0,death:{s:0,f:0},turn:{A:1,BA:1,R:1},round:1,mine:true,mv:0,dash:0,act:{},hid:0,ready:null,slotT:"",ddb:null,ddbLR:0,ses:null,own:[],ups:[],learn:[],drop:[],mms:[],rest5:0,mage:0,concLvl:0,log:[]}}
/* D&D Beyond, December 25, 2026: a pelt, a straw doll and the real coin count. Adds only what is missing, and leaves coins alone if they were ever changed. */
function addGear(){if(S.gear1)return;function has(k){return S.inv.some(function(it){return it.k===k})}
  if(!has("pelt")){if(worn("cloak")<0)S.inv.push({k:"pelt",g:"worn",s:"cloak",q:1});else{var p=findSpot("pelt");if(!p)return;S.inv.push({k:"pelt",g:p.g,x:p.x,y:p.y,q:1})}}
  if(!has("sdoll")){var D=ITEMDEF.sdoll,G=GRIDS.bp,q=null;for(var y=0;y<G.rows&&!q;y++)for(var x=0;x<G.cols&&!q;x++)if(fits("bp",x,y,D.w,D.h))q={g:"bp",x:x,y:y};q=q||findSpot("sdoll");if(!q)return;S.inv.push({k:"sdoll",g:q.g,x:q.x,y:q.y,q:1})}
  var C=S.coins||{};if(!C.pp&&C.gp===133&&!C.ep&&C.sp===5&&!C.cp){C.sp=4;C.cp=93}
  S.gear1=1}
var S=fresh(), hist=[], ui={pk:{},pool:{},pmod:0,casting:null,pendAtk:null,grip:"one",f:"all",cur:null,sel:{},mode:"n",crit:null,flash:{},lastDmg:null,d3:true,mm:{},pend:null,bel:"fire"};
/* a save from an older sheet, another tab or a bad write: fill what is missing, drop what can't be read, never reset the rest */
function readSave(raw){var o;try{o=JSON.parse(raw)}catch(e){return null}if(!o||typeof o!=="object"||Array.isArray(o))return null;var d=fresh();
  if(o.inv&&!Array.isArray(o.inv))o.inv=null;if(o.log&&!Array.isArray(o.log))o.log=null;
  o.own=(Array.isArray(o.own)?o.own:[]).filter(function(x){return x&&typeof x==="object"&&/^o_[a-z0-9]+$/.test(x.id)});ownReg(o.own);
  if(o.inv)o.inv=o.inv.filter(function(it){return it&&ITEMDEF[it.k]&&(it.g==="worn"?SLOTN[it.s]:GRIDS[it.g]&&it.x>=0&&it.y>=0)}).map(function(it){if(typeof it.q!=="number"||!(it.q>=0))it.q=1;return it});
  if(o.log)o.log=o.log.filter(function(e){return e&&typeof e==="object"&&e.title!=null});
  if(o.inv&&o.eqvDone==null)applyDefaultEquip(o);
  if(o.freeFix==null&&o.free&&o.free.cure===0&&!(o.log||[]).some(function(e){return e.title==="Cast Cure Wounds"&&/Free use/.test(e.brk||"")}))o.free.cure=1;
  o.freeFix=1;o.gear1=o.gear1||0;
  function fill(to,from){for(var k in from){var a=to[k],b=from[k];if(b===null)continue;if(a==null||typeof a!==typeof b||Array.isArray(a)!==Array.isArray(b)||(typeof a==="number"&&!isFinite(a)))to[k]=b;else if(typeof b==="object"&&!Array.isArray(b))fill(a,b)}}
  fill(o,d);if(o.conc===undefined)o.conc=null;if(o.ready===undefined)o.ready=null;if(o.ddb===undefined)o.ddb=null;if(!o.ses||typeof o.ses!=="object"||!o.ses.b||typeof o.ses.b!=="object")o.ses=null;o.conds=o.conds.filter(function(c){return typeof c==="string"});["ups","learn","drop","mms"].forEach(function(k){o[k]=o[k].filter(function(x){return x&&typeof x==="object"})});if(o.ups.length>17)o.ups.length=17;return o}
var saved=null;
try{var raw=localStorage.getItem(KEY),got=raw&&readSave(raw);if(got){S=got;addGear();saved=raw}}catch(e){}
try{ui.dt=localStorage.getItem("tlecatl-tray")==="on";ui.d3=localStorage.getItem("tlecatl-d3")!=="off";ui.invAll=localStorage.getItem("tlecatl-list")==="on";ui.bel=localStorage.getItem("tlecatl-bel")||"fire"}catch(e){}
function save(){var j=JSON.stringify(S);if(j===saved)return;saved=j;try{localStorage.setItem(KEY,j)}catch(e){}if(SY)sySaved()}
/* two open tabs share one sheet: a change in one shows in the other. Undo starts over there, because its old steps would erase the new change. */
function catchUp(){var raw=null;try{raw=localStorage.getItem(KEY)}catch(e){}if(!raw||raw===saved)return;var got=readSave(raw);if(!got)return;swapSheet(got,"",raw)}
/* the whole sheet changes at once. With a name it is one Undo step, without one Undo starts over */
function swapSheet(got,name,raw){if(name)remember(name);S=got;addGear();derive();if(!name){hist=[];histSave()}saved=raw||JSON.stringify(S);if(!raw)try{localStorage.setItem(KEY,saved)}catch(e){}
  ui.pend=ui.pendAtk=ui.lastDmg=ui.crit=ui.cl=ui.castH=null;idle();render();lvlUI();renderInv()}
window.addEventListener("storage",function(e){if(e.key===KEY)catchUp()});
window.addEventListener("pageshow",catchUp);window.addEventListener("focus",catchUp);
document.addEventListener("visibilitychange",function(){if(!document.hidden)catchUp()});
/* history: every entry is {s:state, n:what changed}. The last ten survive a reload. */
var HKEY="tlecatl-hist-v1";
function histSave(){try{sessionStorage.setItem(HKEY,JSON.stringify(hist.slice(-10)))}catch(e){}}
function remember(name){hist.push({s:JSON.stringify(S),n:name||""});if(hist.length>30)hist.shift();histSave()}
try{var hraw=sessionStorage.getItem(HKEY);if(hraw)hist=JSON.parse(hraw)||[]}catch(e){}
/* join: this change belongs to the step before it, so one Undo reverts both */
function mut(fn,msg,join){if(!join)remember(typeof msg==="string"?msg:msg&&msg.title);fn();derive();tidy();if(msg)log(msg);save();render()}
function undo(){var h=hist.pop();if(!h){show({title:"Nothing to undo",total:"↶",brk:"",col:"#cdb07a"});return}undoN++;ui.castH=ui.pend=ui.pendAtk=ui.crit=ui.lastDmg=ui.cl=null;var kd=S.ddb,ks=S.ses;S=readSave(h.s)||S;S.ddb=kd;S.ses=ks;derive();addGear();histSave();save();render();lvlUI();renderInv();idle();show({title:"Undone",total:"↶",brk:h.n?h.n+".":"The last change was taken back.",col:"#cdb07a"})}
var undoN=0;
function log(m){var e=typeof m==="string"?{k:"note",title:m}:m;e.r=Math.max(1,S.round);e.t=Date.now();S.log.unshift(e);if(S.log.length>80)S.log.pop();if(typeof renderLog==="function"&&!$("#logd").hidden)renderLog()}
function left(l){return (SLOTS[l]||0)+(S.extra[l]||0)-(S.used[l]||0)}
function dcFor(sp){return DC+(S.innateOn&&sp.sorc?1:0)}
function sign(n){return (n>=0?"+":"")+n}
/* ---------- what conditions do, all in one place. Checked on the 2024 rules glossary, December 26, 2026 ---------- */
var INCAP=["Incapacitated","Paralyzed","Petrified","Stunned","Unconscious"],FAILSAVE=["Paralyzed","Petrified","Stunned","Unconscious"],NOSPEED=["Grappled","Paralyzed","Petrified","Restrained","Unconscious"];
/* 0 HP means Unconscious, so nobody has to mark it */
function conds(){var c=S.conds.slice();if(S.hp<=0&&c.indexOf("Unconscious")<0)c.push("Unconscious");return c}
function which(list){return conds().filter(function(c){return list.indexOf(c)>=0})}
function andList(a){return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1]}
function speedNow(){var stop=which(NOSPEED);return {v:stop.length?0:Math.max(0,30-5*S.exh),stop:stop}}
/* why a d20 has Advantage or Disadvantage. k: atk, check, init, save or death. ab: the ability. sk: the skill */
function rollWhy(k,ab,sk,adv){var A=(adv||[]).slice(),D=[],N=[],F=null,c=conds();function h(n){return c.indexOf(n)>=0}
  if(k==="save"&&ab==="DEX"&&S.act.dodge)A.push("Dodge");
  if(k==="atk"){D=which(["Blinded","Frightened","Poisoned","Prone","Restrained"]);if(h("Invisible"))A.push("Invisible");if(h("Grappled"))N.push("Grappled: Disadvantage unless you attack the grappler");if(h("Charmed"))N.push("Charmed: you can't attack the charmer")}
  else if(k==="check"||k==="init"){D=which(["Frightened","Poisoned"]);if(k==="init"){D=D.concat(which(INCAP).slice(0,1));if(h("Invisible"))A.push("Invisible")}
    if(h("Blinded")&&/Perception|Investigation/.test(sk||""))N.push("Blinded: it fails if it needs sight");if(h("Deafened")&&sk==="Perception")N.push("Deafened: it fails if it needs hearing")}
  else if(k==="save"){if(ab==="STR"||ab==="DEX")F=which(FAILSAVE)[0]||null;if(ab==="DEX")D=which(["Restrained"])}
  return {A:A,D:D,N:N,F:F,pen:2*S.exh}}
/* the mode a roll really uses, from the Adv and Dis buttons and everything above */
function rollMode(w){var a=ui.mode==="a"||w.A.length,d=ui.mode==="d"||w.D.length,m=a&&d?"n":a?"a":d?"d":"n",t="";
  if(a&&d)t="Advantage and Disadvantage cancel out"+(w.A.length+w.D.length?": "+w.A.concat(w.D).join(", "):"");else if(a&&w.A.length)t="Advantage from "+andList(w.A);else if(d&&w.D.length)t="Disadvantage from "+andList(w.D);
  return {m:m,why:t}}
/* the small word beside a number or a Roll button */
function rollTag(k,ab,sk,adv){var w=rollWhy(k,ab,sk,adv),m=rollMode({A:w.A,D:w.D}).m,o=ui.mode;ui.mode="n";m=rollMode(w).m;ui.mode=o;var t=[w.F?"Fails":m==="a"?"Adv":m==="d"?"Dis":"",w.pen?"\u2212"+w.pen:""].filter(Boolean).join(" ");return t?'<em class="rtag '+(m==="a"&&!w.F?"adv":"dis")+'">'+t+'</em>':""}
/* a Roll button names what it rolls, or makes room for the reason it is harder */
function rollBtn(name,mod,k,ab,sk){var t=rollTag(k,ab,sk);return "Roll "+(t?"":name+" ")+sign(mod)+t}
/* actions while Incapacitated: say so once, and let the table overrule it */
function cant(go){if(ui.anyway)return false;var c=which(INCAP);if(!c.length)return false;show({title:"No action",total:"\u2715",brk:c[0]==="Incapacitated"?"Incapacitated: no Action, Bonus Action or Reaction.":c[0]+": you are Incapacitated, so no Action, Bonus Action or Reaction.",cls:"fumble",actions:[{label:"Override",cls:"ghost",keep:1,fn:function(){ui.anyway=true;try{go()}finally{ui.anyway=false}}}]});return true}
function setCond(c,on){var was=S.conc,end=on&&INCAP.indexOf(c)>=0&&!!was;
  mut(function(){S.conds=S.conds.filter(function(x){return x!==c&&!(on&&c==="Petrified"&&x==="Poisoned")});if(on)S.conds.push(c);if(on&&c==="Unconscious"&&S.conds.indexOf("Prone")<0)S.conds.push("Prone");if(end){S.conc=null;S.concLeft=null}},c+(on?" added":" removed")+(end?". "+was+" ended":""));
  if(end)show({title:was+" ended",total:"\u2715",brk:c+(c==="Incapacitated"?" ends":" makes you Incapacitated, and that ends")+" Concentration.",cls:"fumble",actions:[{label:"Undo",cls:"ghost",fn:undo}]})}
function setExh(n){n=Math.max(0,Math.min(6,n));if(n===S.exh)n=n-1;mut(function(){S.exh=n},n?"Exhaustion "+n:"Exhaustion removed");if(n===6)show({title:"Exhaustion 6",total:"\u271D",brk:"Tlecatl dies at level 6. Talk to your DM.",cls:"fumble"})}
function exhText(n){return n?"\u2212"+2*n+" on every d20, Speed \u2212"+5*n+" ft":"\u22122 on every d20 and \u22125 ft of Speed for each level"}
function r(n){return 1+Math.floor(Math.random()*n)}
function byId(id){for(var i=0;i<SPELLS.length;i++)if(SPELLS[i].id===id)return SPELLS[i]}
/* things that end on their own: a readied spell when its Concentration ends, hiding when Invisible ends, Dodge when you can't move or act */
function tidy(){if(S.ready&&S.ready.id&&byId(S.ready.id).lvl>=0&&S.conc!=="Readied "+S.ready.name)S.ready=null;if(S.hid&&S.conds.indexOf("Invisible")<0)S.hid=0;if(S.act.dodge&&(which(INCAP).length||speedNow().v===0))delete S.act.dodge}
function moveMax(){return speedNow().v*(1+S.dash)}
function moveLeft(){return Math.max(0,moveMax()-S.mv)}
/* a new turn: the Reaction comes back, durations count down, and what lasts until your next turn ends. Runs inside a change. */
function turnOn(){S.mine=true;S.turn={A:1,BA:1,R:1};S.round++;S.mv=S.dash=0;S.act={};S.slotT="";S.burst=S.burstUsed=false;ui.flash.tokA=ui.flash.tokBA=ui.flash.tokR=1;
  if(S.ready){if(S.conc==="Readied "+S.ready.name){S.conc=null;S.concLeft=null}S.ready=null}
  if(S.conc&&typeof S.concLeft==="number"){S.concLeft--;if(S.concLeft<=0){log(S.conc+" ended, its duration ran out");S.conc=null;S.concLeft=null}}
  if(S.innateOn){S.innRounds--;if(S.innRounds<=0){S.innateOn=false;log("Innate Sorcery faded")}}}
function myTurn(){if(S.mine)return;remember("My Turn");mut(turnOn,null,1);idle();FX.burst($("#turn"),"#ffc24a",22,5);if(S.hp===0&&S.death.s<3&&S.death.f<3)show({title:"Your turn",total:"!",brk:"You are at 0 HP, so roll a death save now.",cls:"fumble",actions:[{label:"Roll death save",cls:"hot",keep:1,fn:deathSave}]})}
function endTurn(){remember("End Turn");mut(function(){S.mine=false;S.turn.A=S.turn.BA=1;S.mv=S.dash=0;S.slotT="";S.burst=S.burstUsed=false;delete S.act.dis;ui.flash.tokA=ui.flash.tokBA=1},null,1);FX.burst($("#turn"),"#ffc24a",22,5)}
/* a fight starts: round 1, and the first turn waits for the My Turn button or the first Action */
function newFight(){remember("New fight");mut(function(){S.round=0;S.mine=false;S.turn={A:1,BA:1,R:1};S.mv=S.dash=0;S.act={};S.slotT="";S.burst=S.burstUsed=false},null,1)}
/* using your Action or Bonus Action off your turn means your turn has started */
function useTok(t){if(t==="L")return;if(t!=="R"&&!S.mine)turnOn();if(S.turn[t]){S.turn[t]=0;ui.flash["tok"+t]=1}}

/* ---------- particles ---------- */
var FX=(function(){var c=$("#fx"),x=c.getContext("2d"),P=[],run=false,W,H;
  function size(){W=c.width=innerWidth;H=c.height=innerHeight}size();addEventListener("resize",size);
  function line(pts){x.beginPath();x.moveTo(pts[0],pts[1]);for(var i=2;i<pts.length;i+=2)x.lineTo(pts[i],pts[i+1]);x.stroke()}
  function tick(){x.clearRect(0,0,W,H);x.globalCompositeOperation="lighter";
    for(var i=P.length-1;i>=0;i--){var p=P[i];if(p.del>0){p.del--;continue}
      p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;var fr=p.fr||.97;p.vx*=fr;p.vy*=fr;p.l-=p.d;if(p.l<=0){P.splice(i,1);continue}
      var a=Math.min(1,p.l*1.4);x.globalAlpha=a;
      if(p.k==="flake"){p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.strokeStyle=p.c;x.lineWidth=1.4;x.beginPath();for(var j=0;j<3;j++){var an=j*Math.PI/3;x.moveTo(-Math.cos(an)*p.s,-Math.sin(an)*p.s);x.lineTo(Math.cos(an)*p.s,Math.sin(an)*p.s)}x.stroke();x.restore()}
      else if(p.k==="ring"||p.k==="bub"){p.r+=p.vr||0;x.strokeStyle=p.c;x.lineWidth=p.k==="ring"?3.5*p.l:1.5;x.beginPath();x.arc(p.x,p.y,Math.max(.5,p.r),0,6.283);x.stroke()}
      else if(p.k==="bolt"){x.strokeStyle=p.c;x.lineWidth=6*p.l;x.globalAlpha=a*.35;line(p.pts);x.globalAlpha=a;x.lineWidth=1.8;x.strokeStyle="#ffffff";line(p.pts)}
      else if(p.k==="ray"){p.r+=p.vr;x.strokeStyle=p.c;x.lineWidth=2.4*p.l;x.beginPath();x.moveTo(p.x+Math.cos(p.a)*p.r,p.y+Math.sin(p.a)*p.r);x.lineTo(p.x+Math.cos(p.a)*(p.r+p.len),p.y+Math.sin(p.a)*(p.r+p.len));x.stroke()}
      else{x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.s*(.4+p.l),0,6.283);x.fill()}}
    x.globalAlpha=1;if(P.length)requestAnimationFrame(tick);else{run=false;x.clearRect(0,0,W,H)}}
  function go(){if(!run){run=true;requestAnimationFrame(tick)}}
  function add(p){p.l=1;p.vx=p.vx||0;p.vy=p.vy||0;p.g=p.g||0;p.d=p.d||.02;P.push(p)}
  function rnd(a,b){return a+Math.random()*(b-a)}
  function bolt(x0,y0,ang,len){var pts=[x0,y0],n=7;for(var i=1;i<=n;i++){var t=i/n,j=i<n?(Math.random()-.5)*len*.3:0;pts.push(x0+Math.cos(ang)*len*t+Math.cos(ang+1.571)*j,y0+Math.sin(ang)*len*t+Math.sin(ang+1.571)*j)}return pts}
  var api={
    burst:function(el,col,n,pow,g){if(RM||!el)return;var b=el.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;n=n||28;pow=pow||6;
      for(var i=0;i<n;i++){var a=Math.random()*6.283,v=pow*(.3+Math.random());add({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:g==null?.05:g,d:.014+Math.random()*.022,s:2+Math.random()*3.5,c:i%4===0?"#fff3c4":col})}go()},
    rise:function(el,col,n){if(RM||!el)return;var b=el.getBoundingClientRect();for(var i=0;i<(n||24);i++)add({x:b.left+Math.random()*b.width,y:b.bottom-Math.random()*b.height*.5,vx:(Math.random()-.5)*1.2,vy:-1-Math.random()*2.5,g:-.02,d:.012+Math.random()*.015,s:1.5+Math.random()*2.5,c:col});go()},
    rain:function(col){if(RM)return;for(var i=0;i<90;i++)add({x:Math.random()*W,y:H+10,vx:(Math.random()-.5)*2,vy:-4-Math.random()*9,g:.02,d:.006+Math.random()*.01,s:2+Math.random()*3,c:i%3?col:"#fff3c4"});go()},
    trail:function(e,X,Y){if(RM||!e)return;var c=ELEM[e]||"#ffffff";
      if(e==="fire"){add({x:X+rnd(-14,14),y:Y+rnd(-10,10),vx:rnd(-.6,.6),vy:rnd(-2.5,-.8),g:-.03,d:.03,s:rnd(2,4),c:Math.random()<.5?"#ffb347":"#ff5a1f"})}
      else if(e==="cold"){add({k:"flake",x:X+rnd(-18,18),y:Y+rnd(-12,12),vx:rnd(-.4,.4),vy:rnd(.3,1.2),g:.01,d:.018,s:rnd(3,6),a:rnd(0,6),va:rnd(-.08,.08),c:Math.random()<.5?"#e8f8ff":c})}
      else if(e==="lightning"){if(Math.random()<.35)add({k:"bolt",x:0,y:0,d:.12,c:c,pts:bolt(X,Y,rnd(0,6.283),rnd(25,50))});add({x:X,y:Y,vx:rnd(-3,3),vy:rnd(-3,3),d:.05,s:1.5,c:"#ffffff"})}
      else if(e==="acid"){add({x:X+rnd(-10,10),y:Y+rnd(-6,6),vx:rnd(-.5,.5),vy:rnd(-.5,.5),g:.22,d:.025,s:rnd(2,3.5),c:c})}
      else if(e==="poison"){add({k:"bub",x:X+rnd(-14,14),y:Y+rnd(-8,8),vy:rnd(-1.2,-.4),r:rnd(2,5),d:.025,c:c})}
      else if(e==="radiant"){add({x:X+rnd(-16,16),y:Y+rnd(-16,16),vx:rnd(-.5,.5),vy:rnd(-.5,.5),d:.04,s:rnd(1.5,3),c:Math.random()<.4?"#ffffff":c})}
      else add({x:X+rnd(-12,12),y:Y+rnd(-12,12),vx:rnd(-1,1),vy:rnd(-1,1),d:.04,s:rnd(1.5,3),c:Math.random()<.3?"#ffffff":c});
      go()},
    elem:function(e,X,Y,pw){if(RM||!e)return;pw=pw||1;var c=ELEM[e]||"#ffffff",i,a;
      if(e==="fire"){for(i=0;i<40*pw;i++){a=rnd(0,6.283);add({x:X,y:Y,vx:Math.cos(a)*rnd(1,6),vy:Math.sin(a)*rnd(1,5)-rnd(1,3),g:-.06,d:rnd(.012,.025),s:rnd(2.5,5.5),c:["#ffd27a","#ff8a3a","#ff4f1f"][i%3]})}add({k:"ring",x:X,y:Y,r:10,vr:4,d:.05,c:"#ff8a3a"})}
      else if(e==="cold"){for(i=0;i<26*pw;i++){a=rnd(0,6.283);add({k:"flake",x:X,y:Y,vx:Math.cos(a)*rnd(1,5),vy:Math.sin(a)*rnd(1,4),g:.04,d:rnd(.008,.014),s:rnd(4,8),a:rnd(0,6),va:rnd(-.06,.06),c:i%3?"#e8f8ff":c})}
        for(i=0;i<14;i++){a=rnd(0,6.283);add({k:"ray",x:X,y:Y,a:a,r:6,vr:3,len:rnd(8,16),d:.05,c:"#cfefff"})}}
      else if(e==="lightning"){for(i=0;i<6*pw;i++)add({k:"bolt",x:0,y:0,d:rnd(.05,.09),del:Math.floor(rnd(0,10)),c:c,pts:bolt(X,Y,rnd(0,6.283),rnd(70,150))});for(i=0;i<20;i++){a=rnd(0,6.283);add({x:X,y:Y,vx:Math.cos(a)*rnd(2,8),vy:Math.sin(a)*rnd(2,8),d:.05,s:2,c:"#ffffff"})}}
      else if(e==="radiant"){for(i=0;i<16;i++){a=i/16*6.283;add({k:"ray",x:X,y:Y,a:a,r:8,vr:5,len:rnd(18,34),d:.035,c:i%2?"#fff3c4":c})}for(i=0;i<24*pw;i++){a=rnd(0,6.283);add({x:X,y:Y,vx:Math.cos(a)*rnd(1,5),vy:Math.sin(a)*rnd(1,5),d:rnd(.015,.03),s:rnd(1.5,3.5),c:i%3?c:"#ffffff"})}}
      else if(e==="thunder"){for(i=0;i<3;i++)add({k:"ring",x:X,y:Y,r:8,vr:5.5,del:i*7,d:.035,c:i%2?"#ffffff":c});for(i=0;i<18*pw;i++){a=rnd(0,6.283);add({x:X,y:Y,vx:Math.cos(a)*rnd(3,8),vy:Math.sin(a)*rnd(3,8),d:.04,s:2,c:c})}}
      else if(e==="acid"){for(i=0;i<26*pw;i++){a=rnd(3.4,6.0);add({x:X,y:Y,vx:Math.cos(a)*rnd(1,5),vy:Math.sin(a)*rnd(2,7),g:.28,fr:.99,d:rnd(.012,.02),s:rnd(2.5,4.5),c:i%4?c:"#d9ff9a"})}}
      else if(e==="poison"){for(i=0;i<22*pw;i++)add({k:"bub",x:X+rnd(-30,30),y:Y+rnd(-14,14),vx:rnd(-.4,.4),vy:rnd(-2.2,-.6),r:rnd(3,9),d:rnd(.012,.022),c:i%3?c:"#b6ffcf"});add({k:"ring",x:X,y:Y,r:6,vr:3,d:.05,c:c})}
      else if(e==="psychic"){for(i=0;i<3;i++)add({k:"ring",x:X,y:Y,r:4,vr:3.5,del:i*6,d:.035,c:c});for(i=0;i<20*pw;i++){a=rnd(0,6.283);var v=rnd(2,5);add({x:X,y:Y,vx:Math.cos(a)*v-Math.sin(a)*2,vy:Math.sin(a)*v+Math.cos(a)*2,d:.025,s:2.5,c:i%3?c:"#ffd6f3"})}}
      else if(e==="heal"){for(i=0;i<30*pw;i++)add({x:X+rnd(-30,30),y:Y+rnd(-10,20),vx:rnd(-.5,.5),vy:rnd(-3,-1),g:-.02,d:rnd(.012,.02),s:rnd(2,4),c:i%3?c:"#d8fff0"});add({k:"ring",x:X,y:Y,r:8,vr:3,d:.04,c:c})}
      else{for(i=0;i<30*pw;i++){a=rnd(0,6.283);add({x:X,y:Y,vx:Math.cos(a)*rnd(1,6),vy:Math.sin(a)*rnd(1,6),g:.04,d:rnd(.015,.03),s:rnd(1.5,3.5),c:i%4?c:"#ffffff"})}add({k:"ring",x:X,y:Y,r:6,vr:3.5,d:.05,c:c})}
      go()}};
  return api})();
function center(el){var b=el.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}
function floatTxt(el,txt,col){if(RM)return;var b=el.getBoundingClientRect(),d=document.createElement("div");d.className="float";d.textContent=txt;d.style.color=col;d.style.left=(b.left+b.width/2)+"px";d.style.top=(b.top+b.height/3)+"px";document.body.appendChild(d);setTimeout(function(){d.remove()},1150)}
function vig(g){if(RM)return;var d=document.createElement("div");d.className="vig"+(g?" g":"");document.body.appendChild(d);setTimeout(function(){d.remove()},650)}
function bump(c){var b=$("#orb");b.classList.remove("hit","mend");void b.offsetWidth;b.classList.add(c)}

/* ---------- 3D dice ---------- */
var Dice=(function(){
  if(RM||!window.THREE)return null;
  var T=window.THREE,cv=$("#dice"),R;
  try{R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});if(!R.getContext())return null}catch(e){return null}
  R.setPixelRatio(Math.min(window.devicePixelRatio||1,2));R.setClearColor(0x000000,0);
  var scene=new T.Scene(),Z=24,cam=new T.PerspectiveCamera(30,1,.1,100),W,H,VW,VH;cam.position.set(0,0,Z);
  scene.add(new T.AmbientLight(0xffffff,.55));
  var dl=new T.DirectionalLight(0xfff2e0,1.05);dl.position.set(-5,7,12);scene.add(dl);
  var pl=new T.PointLight(0xff8a40,1.2,80);pl.position.set(6,-5,10);scene.add(pl);
  function size(){W=innerWidth;H=innerHeight;R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();VH=2*Z*Math.tan(15*Math.PI/180);VW=VH*cam.aspect}
  size();addEventListener("resize",size);
  var COLS={4:"#7c0e1e",6:"#7c0e1e",8:"#7c0e1e",10:"#7c0e1e",12:"#7c0e1e",20:"#7c0e1e"},cache={},tex={};
  function d10(){var c=.12,cs=Math.cos(Math.PI/5),h=c*(1+cs)/(1-cs),U=[],L=[],P=[],k;
    for(k=0;k<5;k++){var a=k*2*Math.PI/5,b=a+Math.PI/5;U.push([Math.cos(a),Math.sin(a),c]);L.push([Math.cos(b),Math.sin(b),-c])}
    var tp=[0,0,h],bt=[0,0,-h];function tri(a,b,c){P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2])}
    for(k=0;k<5;k++){var u0=U[k],u1=U[(k+1)%5],l0=L[k],l1=L[(k+1)%5];tri(tp,u0,l0);tri(tp,l0,u1);tri(bt,l1,u1);tri(bt,u1,l0)}
    var g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.scale(1.15,1.15,1.15);return g}
  function base(s){return s===4?new T.TetrahedronGeometry(1.3):s===6?new T.BoxGeometry(1.4,1.4,1.4):s===8?new T.OctahedronGeometry(1.25):s===10?d10():s===12?new T.DodecahedronGeometry(1.2):new T.IcosahedronGeometry(1.25)}
  function prep(s){if(cache[s])return cache[s];var g=base(s);if(g.index)g=g.toNonIndexed();var p=g.attributes.position.array,faces=[];
    var a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3(),m=new T.Vector3();
    for(var i=0;i<p.length;i+=9){a.fromArray(p,i);b.fromArray(p,i+3);c.fromArray(p,i+6);e1.subVectors(b,a);e2.subVectors(c,a);n.crossVectors(e1,e2).normalize();m.copy(a).add(b).add(c).divideScalar(3);
      if(n.dot(m)<0){for(var j=0;j<3;j++){var t=p[i+3+j];p[i+3+j]=p[i+6+j];p[i+6+j]=t}n.negate()}
      var f=null;for(var q=0;q<faces.length;q++)if(faces[q].n.dot(n)>.995){f=faces[q];break}
      if(!f){f={n:n.clone(),pts:[]};faces.push(f)}
      [a,b,c].forEach(function(v){if(!f.pts.some(function(w){return w.distanceToSquared(v)<1e-6}))f.pts.push(v.clone())})}
    g.attributes.position.needsUpdate=true;g.computeVertexNormals();
    faces.forEach(function(f,i){var ctr=new T.Vector3();f.pts.forEach(function(v){ctr.add(v)});ctr.divideScalar(f.pts.length);f.c=ctr;
      var md=1e9,far=null,fd=-1;f.pts.forEach(function(v){var dd=v.distanceTo(ctr);if(dd<md)md=dd;if(dd>fd+1e-4){fd=dd;far=v}});
      var up;if(s===6)up=Math.abs(f.n.y)>.9?new T.Vector3(0,0,-1):new T.Vector3(0,1,0);else{up=far.clone().sub(ctr);up.sub(f.n.clone().multiplyScalar(up.dot(f.n))).normalize()}
      f.up=up;f.size=s===6?1.05:s===4?md*1.15:md*1.1;f.label=s===10&&i===9?"0":String(i+1)});
    return cache[s]={g:g,faces:faces,e:new T.EdgesGeometry(g,15)}}
  function lt(txt){if(tex[txt])return tex[txt];var c=document.createElement("canvas");c.width=c.height=128;var x=c.getContext("2d");x.font="700 "+(txt.length>1?64:76)+"px 'Cinzel','Cardo',Georgia,serif";x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";x.lineWidth=6;x.strokeStyle="rgba(40,6,4,.9)";x.strokeText(txt,64,70);var gg=x.createLinearGradient(0,30,0,100);gg.addColorStop(0,"#fff2c0");gg.addColorStop(.5,"#e8b448");gg.addColorStop(1,"#9a6418");x.fillStyle=gg;x.fillText(txt,64,70);if(txt==="6"||txt==="9"){x.fillRect(46,106,36,7)}var t=new T.CanvasTexture(c);t.anisotropy=4;return tex[txt]=t}
  function make(s,col,tn){var P=prep(s),grp=new T.Group(),cl=new T.Color(col||COLS[s]||"#c4401c");if(col)cl.multiplyScalar(.72);
    grp.add(new T.Mesh(P.g,new T.MeshStandardMaterial({color:cl,roughness:.2,metalness:.08,flatShading:true,emissive:cl,emissiveIntensity:.07})));
    grp.add(new T.LineSegments(P.e,new T.LineBasicMaterial({color:0xffc870,transparent:true,opacity:.28})));
    P.faces.forEach(function(f){var pm=new T.Mesh(new T.PlaneGeometry(f.size,f.size),new T.MeshBasicMaterial({map:lt(tn?(f.label==="0"?"00":f.label+"0"):f.label),transparent:true,depthWrite:false}));
      var xa=new T.Vector3().crossVectors(f.up,f.n);pm.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xa,f.up,f.n));pm.position.copy(f.c).addScaledVector(f.n,.015);grp.add(pm)});
    return grp}
  function target(s,v){var f=prep(s).faces[v-1],q1=new T.Quaternion().setFromUnitVectors(f.n,new T.Vector3(0,0,1)),u=f.up.clone().applyQuaternion(q1),th=Math.PI/2-Math.atan2(u.y,u.x)+(Math.random()-.5)*.4;return new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),th).multiply(q1)}
  function drop(d){scene.remove(d.g);d.g.traverse(function(o){if(o.material)o.material.dispose();if(o.geometry&&o.geometry.type==="PlaneGeometry")o.geometry.dispose()})}
  var live=[],raf=0,v3=new T.Vector3();
  function scr(d){v3.copy(d.g.position).project(cam);return [(v3.x+1)/2*W,(1-v3.y)/2*H]}
  function roll(list,col,dest,el){live.forEach(drop);live=[];cancelAnimationFrame(raf);
    list=list.slice(0,10);var n=list.length,per=Math.min(n,5),rows=Math.ceil(n/per),sc=n<=2?1:n<=4?.8:.62,gap=Math.min(2.8*sc,VW*.9/per),cy=VH*.05;
    list.forEach(function(d,i){var g=make(d.s,col,d.tens),row=Math.floor(i/per),ci=i%per,inRow=Math.min(per,n-row*per);
      var ex=(ci-(inRow-1)/2)*gap+(Math.random()-.5)*.4*sc,ey=cy-(row-(rows-1)/2)*gap*1.05+(Math.random()-.5)*.4*sc;
      var sx=VW*.5+1.5+Math.random()*2,sy=-VH*.5-1.5-Math.random()*2;g.scale.setScalar(sc);g.position.set(sx,sy,0);scene.add(g);
      live.push({s:d.s,g:g,sx:sx,sy:sy,ex:ex,ey:ey,qT:target(d.s,d.v),ax:new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),A:Math.PI*(5+Math.random()*3),del:i*60,dur:950+Math.random()*200,sc:sc})});
    var landAt=0;live.forEach(function(d){landAt=Math.max(landAt,d.del+d.dur)});
    var dx=0,dy=0;if(dest){var b=dest.getBoundingClientRect();dx=((b.left+b.width/2)/W-.5)*VW;dy=-((b.top+b.height/2)/H-.5)*VH}
    var start=performance.now(),fired=false,q=new T.Quaternion(),res,pr=new Promise(function(ok){res=ok}),HOLD=850,OUT=380,fr=0;
    (function tick(now){var el2=now-start;fr++;
      live.forEach(function(d){var t=Math.min(1,Math.max(0,(el2-d.del)/d.dur)),e=1-Math.pow(1-t,3);
        var px=d.sx+(d.ex-d.sx)*e,py=d.sy+(d.ey-d.sy)*e,pz=4.5*Math.abs(Math.sin(t*Math.PI*2.6))*Math.pow(1-t,2);
        q.setFromAxisAngle(d.ax,d.A*Math.pow(1-t,2));d.g.quaternion.copy(d.qT).multiply(q);
        var k=(el2-landAt-HOLD)/OUT;if(k>0){k=Math.min(1,k);var kk=k*k;px+=(dx-px)*kk;py+=(dy-py)*kk;d.g.scale.setScalar(d.sc*(1-.85*kk))}
        d.g.position.set(px,py,pz);
        if(el){if(t>0&&t<1&&fr%2===0){var s1=scr(d);FX.trail(el,s1[0],s1[1])}
          if(t>=1&&!d.landed){d.landed=1;var s2=scr(d);FX.elem(el,s2[0],s2[1],d.sc*(n>3?.6:1))}}});
      if(!fired&&el2>=landAt+400){fired=true;res()} /* the dice get a beat to be read before the card answers */
      R.render(scene,cam);
      if(el2<landAt+HOLD+OUT)raf=requestAnimationFrame(tick);else{live.forEach(drop);live=[];R.render(scene,cam)}})(start);
    return pr}
  return {roll:roll}})();

/* ---------- dice math ---------- */
function calc(g,mod){var tot=mod||0,parts=[],dice=[];g.forEach(function(x){var s=x.rolls.reduce(function(a,b){return a+b},0);tot+=x.neg?-s:s;parts.push((x.neg?"− ":"")+x.rolls.length+"d"+x.s+" ["+x.rolls.join(", ")+"]");x.rolls.forEach(function(v){dice.push({s:x.s,v:v})})});
  if(mod)parts.push((mod<0?"− ":parts.length?"+ ":"")+Math.abs(mod));return {total:tot,brk:parts.join(" + ").replace(/\+ ([+−])/g,"$1"),dice:dice,g:g,mod:mod||0}}
function rollExpr(expr,crit){var g=[],mod=0,re=/([+-]?)(\d+)d(\d+)|([+-])?(\d+)/g,m;
  while((m=re.exec(expr))){if(m[3]){var n=+m[2]*(crit?2:1),rs=[];for(var i=0;i<n;i++)rs.push(r(+m[3]));g.push({s:+m[3],rolls:rs,neg:m[1]==="-"})}else mod+=(m[4]==="-"?-1:1)*(+m[5])}
  return calc(g,mod)}
function rerollLow(o,mask){var all=[];o.g.forEach(function(x,gi){if(!x.neg&&(!mask||mask[gi]))x.rolls.forEach(function(v,ri){all.push({gi:gi,ri:ri,q:v/x.s})})});
  all.sort(function(a,b){return a.q-b.q});var pick=all.slice(0,CHA);pick.forEach(function(p){var x=o.g[p.gi];x.rolls[p.ri]=r(x.s)});return {o:calc(o.g,o.mod),n:pick.length}}
/* Empowered Spell: reroll up to CHA of the damage dice, and the player picks which. Dice below average start picked. */
function empDice(L){var out=[];L.o.g.forEach(function(x,gi){if(x.neg||(L.hits&&!L.hits[gi]))return;x.rolls.forEach(function(v,ri){out.push({k:gi+"_"+ri,gi:gi,ri:ri,s:x.s,v:v})})});return out}
function empAuto(L){var g=L.o.g,twin=L.sp.special==="chaos"&&g[0].rolls[0]===g[0].rolls[1],p={};empDice(L).filter(function(d){return d.v<(d.s+1)/2&&!(twin&&d.gi===0)}).sort(function(a,b){return a.v/a.s-b.v/b.s}).slice(0,CHA).forEach(function(d){p[d.k]=1});return p}
function empPicked(L){return empDice(L).filter(function(d){return L.pick[d.k]})}
function drawEmp(L){var box=$("#epick"),n=empPicked(L).length,b=document.querySelector("#ract .btn.hot");if(!box)return;box.hidden=false;
  box.innerHTML='<div class="edice" role="group" aria-label="Dice to reroll">'+empDice(L).map(function(d){var on=!!L.pick[d.k];return '<button class="ed'+(on?" on":"")+'" data-ed="'+d.k+'" aria-pressed="'+on+'" aria-label="d'+d.s+" showing "+d.v+(on?", will be rerolled":", kept")+'">'+dieIco(d.s).replace(/>\d+<\/text>/,">"+d.v+"</text>")+'</button>'}).join("")+'</div><small class="ehint">'+(n>=CHA?"That is the most you can reroll.":"Tap the dice to reroll, up to "+CHA+".")+'</small>';
  if(b){b.innerHTML=rt(n?"Empower "+n+(n>1?" dice":" die")+" {sp}":"Empower {sp}");b.disabled=!n}
  Array.prototype.forEach.call(box.querySelectorAll(".ed"),function(e){e.onclick=function(){var k=e.dataset.ed;if(L.pick[k])delete L.pick[k];else if(empPicked(L).length<CHA)L.pick[k]=1;else return;drawEmp(L);var f=box.querySelector('[data-ed="'+k+'"]');if(f)f.focus({preventScroll:true})}})}
function d20(label,mod,opt){opt=opt||{};var W=rollWhy(opt.kind||(opt.attack?"atk":""),opt.ab,opt.sk,opt.adv?[opt.advWhy]:[]),M=rollMode(W),mode=M.m,why=M.why;
  if(W.F&&!opt.anyway){show({title:label,total:"\u2715",brk:W.F+": Strength and Dexterity saves fail on their own.",cls:"fumble",icon:opt.icon,col:opt.col,actions:[{label:"Roll anyway",cls:"ghost",keep:1,fn:function(){opt.anyway=1;d20(label,mod,opt)}}]});return 0}
  var a=r(20),b=r(20),pick=mode==="a"?Math.max(a,b):mode==="d"?Math.min(a,b):a;
  var brk="d20 "+(mode==="n"?"["+a+"]":"["+a+", "+b+"] keep "+pick)+" "+(mod<0?"− ":"+ ")+Math.abs(mod)+(W.pen?" − "+W.pen+" Exhaustion":"");mod-=W.pen;
  var cls=pick===20?"crit":pick===1?"fumble":"";
  var note=[why];if(pick===20)note.push(opt.attack?"Critical hit! Your next damage roll doubles the dice.":"Natural 20!");if(pick===1)note.push("Natural 1");if(opt.note)note.push(opt.note);note=note.concat(W.N);
  var so={title:label,total:pick+mod,brk:brk,note:sj(note),cls:cls,actions:opt.actions,col:opt.col,dcol:opt.col,el:opt.el,icon:opt.icon,kind:opt.attack?"atk":"roll"};
  if(opt.resolve){var ex=opt.resolve(pick+mod,pick)||{};for(var k in ex)so[k]=ex[k];if(ex.note)so.note=sj([ex.note].concat(note))}
  show(so,mode==="n"?[{s:20,v:a}]:[{s:20,v:a},{s:20,v:b}]);
  save();return pick}
var rollTok=0;
var WIDE=matchMedia("(min-width:641px)"),PHONE=matchMedia("(max-width:640px)");
function dockOn(){return WIDE.matches}
function phoneOn(){return PHONE.matches}
function idle(){rollTok++;document.body.classList.remove("decide");var el=$("#result");el.className="result idle";var h=el.parentNode;if(h&&h.classList)h.classList.remove("timing","paused","hold");if(typeof RT!=="undefined"){RT.on=false;clearTimeout(RT.t)}dockState()}
/* where the roll result lives: the right dock on wide screens, the floating card otherwise. A blocking Empower decision always floats above the dimmed page. */
function placeResult(dec){var el=$("#result"),fl=$("#floatres"),dr=$("#dockres");if(!el||!fl)return;if(dec==null)dec=document.body.classList.contains("decide");var host=fl;
  if(el.parentNode!==host){var old=el.parentNode;if(old&&old.classList)old.classList.remove("timing","paused","hold");host.appendChild(el)}
  fl.classList.toggle("dec",host===fl&&!!dec);document.body.classList.toggle("floating",host===fl);var tr=document.querySelector(".tray");if(tr&&!phoneOn())fl.style.bottom=(tr.getBoundingClientRect().height+10)+"px";else fl.style.bottom="";dockState()}
var RT={t:null,left:10000,start:0,on:false};
function resTimer(){var el=$("#result"),host=el&&el.parentNode;clearTimeout(RT.t);document.body.classList.remove("decide");RT.on=false;if(!host||!host.classList)return;host.classList.remove("timing","paused","hold");if(el.classList.contains("idle")||el.classList.contains("settled"))return;
  if(el.classList.contains("rolling")){RT.t=setTimeout(resTimer,150);return}
  var dec=host.id==="floatres"&&Array.prototype.some.call(el.querySelectorAll(".acts button"),function(b){return /^Empower/.test(b.textContent.trim())});document.body.classList.toggle("decide",dec);
  if(dec){var eb=el.querySelector(".acts .btn.hot");if(eb)try{eb.focus({preventScroll:true})}catch(x){}}
  /* it stays until he closes it: nothing goes away on a timer */
  host.classList.add("hold")}
function resDone(){var el=$("#result"),host=el&&el.parentNode;RT.on=false;if(host&&host.classList)host.classList.remove("timing","paused");if(host&&host.id==="dockres"&&!el.classList.contains("idle")){el.classList.add("settled");dockState();return}idle()}
/* Keep this roll: in the dock the kept roll stays as the latest result, elsewhere the card closes */
function keepRoll(){ui.lastDmg=null;var el=$("#result");document.body.classList.remove("decide");if(dockOn()){var ac=$("#ract");if(ac)ac.innerHTML="";el.classList.add("kept");placeResult(false);resTimer()}else idle()}
/* below the dock breakpoint the floating result sits over the page bottom: nudge an open spell card up so its buttons stay clear */
function keepCardClear(){if(dockOn()||phoneOn()||document.body.classList.contains("decide"))return;var c=document.querySelector("#detail .detail"),fl=$("#floatres"),r=$("#result");if(!c||!fl||!r||r.classList.contains("idle")||r.parentNode!==fl)return;
  var fr=fl.getBoundingClientRect(),cr=c.getBoundingClientRect(),ac=c.querySelector(".cbody>.acts")||c,ab=ac.getBoundingClientRect().bottom,room=cr.top-(44+12)*(ui.zoom||1);if(ab>fr.top-12&&room>0)scrollBy({top:Math.min(ab-fr.top+16,room),behavior:RM?"auto":"smooth"})}
function rayTotal(o,hits){var t=0;o.g.forEach(function(x,i){if(!hits||hits[i])t+=x.rolls.reduce(function(a,b){return a+b},0)});return t}
function show(o,dice){var dec=(o.actions||[]).some(function(a){return /^Empower/.test(a.label)});placeResult(dec);setTimeout(resTimer,30);var lg=null;if(typeof o.total==="number"&&!o.nolog){lg={k:o.kind||"roll",icon:o.icon,title:o.title,total:o.total,brk:o.brk,note:o.note,cls:o.cls,col:o.col||o.dcol,el:o.el};log(lg);save()}var my=++rollTok,el=$("#result"),use3d=!!(dice&&dice.length&&ui.d3&&Dice);
  var tparts=String(o.title).split(" · ");el.innerHTML='<div class="dwrap">'+ic("die")+'<i class="seal" aria-hidden="true"></i><div class="tot" id="tot"></div></div><div class="txt"><div class="ttl"></div>'+(tparts.length>1?'<div class="tsub"></div>':'')+'<div class="verdict" hidden></div><div class="brk"></div>'+(o.rays?'<div class="rays" id="rays" hidden></div>':'')+(o.emp?'<div class="epick" id="epick" hidden></div>':'')+'<div class="note"></div><div class="acts" id="ract"></div></div><button class="x" aria-label="Close result" id="rx">'+ic("x")+'</button>';
  el.querySelector(".ttl").textContent=tparts[0];if(tparts.length>1)el.querySelector(".tsub").textContent=tparts.slice(1).join(", ");$("#rx").onclick=function(){if(document.body.classList.contains("decide"))keepRoll();else idle()};
  (o.actions||[]).forEach(function(a){var b=document.createElement("button");b.className="btn "+(a.cls||"");b.innerHTML=rt(a.label);b.onclick=function(){a.fn();if(!a.keep)idle()};$("#ract").appendChild(b)});
  /* a cast can be taken back right here, as long as nothing else has happened since. The Empower choice stays two buttons. */
  if(!dec&&ui.castH&&hist[hist.length-1]===ui.castH&&String(o.title).indexOf(ui.castN)===0){var cu=document.createElement("button");cu.className="btn ghost cundo";cu.textContent="Undo";cu.setAttribute("aria-label","Undo "+ui.castN);cu.onclick=undo;$("#ract").appendChild(cu)}
  var fired=false;function fire(){if(fired||!o.onReveal)return;fired=true;o.onReveal()}if(o.onReveal&&use3d)setTimeout(fire,3500);
  function drawRays(){var R=o.rays,box=el.querySelector(".rays");if(!R||!box)return;box.hidden=false;
    box.innerHTML=R.list.map(function(x,i){var on=!!R.hits[i];return '<button class="ray'+(on?" hit":" miss")+(x.crit?" crit":"")+(x.nat1?" nat1":"")+'" data-ray="'+i+'" aria-pressed="'+on+'"'+tipAttr("Ray "+(i+1),x.why)+'><span class="rl">Ray '+(i+1)+'</span><b class="num">'+x.v+'</b><em>'+(on?"Hit":"Miss")+'</em></button>'}).join("");
    Array.prototype.forEach.call(box.querySelectorAll(".ray"),function(b){b.onclick=function(){var i=+b.dataset.ray;R.hits[i]=!R.hits[i];if(R.onToggle){var t=R.onToggle(R.hits);if(t!=null){o.total=t;var tt=$("#tot");if(tt){tt.textContent=t;tt.classList.remove("settle");void tt.offsetWidth;tt.classList.add("settle")}if(lg){lg.total=t;save()}}}drawRays();if(o.emp){o.emp.pick=empAuto(o.emp);drawEmp(o.emp)}}})}
  function reveal(){fire();if(my!==rollTok)return;el.querySelector(".brk").textContent=nd(o.brk||"");el.querySelector(".note").innerHTML=rt(nd(o.note||""));
    if(o.verdict){var vd=el.querySelector(".verdict");vd.hidden=false;vd.className="verdict "+o.verdict;vd.innerHTML=(o.verdict==="ok"?ic("cure"):o.verdict==="held"?ic("shield"):ic("x"))+'<b>'+o.vlabel+'</b>'+(o.vsub?'<span>'+o.vsub+'</span>':'')}
    drawRays();if(o.emp)drawEmp(o.emp);
    el.className="result "+(o.cls||"")+(o.verdict?" v-"+o.verdict:"");void el.offsetWidth;el.classList.add("pop");var dw=el.querySelector(".dwrap");
    if(o.cls==="crit"){FX.burst(dw,"#ffc24a",70,11);FX.rain("#ffc24a")}else if(o.cls==="fumble")FX.burst(dw,"#ff4f5e",20,4);
    else if(o.el&&!use3d){var cc=center(dw);FX.elem(o.el,cc[0],cc[1],.8)}else FX.burst(dw,o.col||"#ff6a2b",12,3);
    var t=$("#tot"),end=o.total,n=0;t.textContent=end;function settle(){t.classList.remove("settle");void t.offsetWidth;t.classList.add("settle")}
    if(typeof end==="number"&&!RM){var iv=setInterval(function(){n++;t.textContent=n>5?end:Math.max(1,end+Math.floor(Math.random()*9)-4);if(n>5){clearInterval(iv);settle()}},40)}else settle();dockState();setTimeout(keepCardClear,60)}
  setTimeout(keepCardClear,60);
  if(use3d){el.className="result rolling";el.querySelector(".brk").textContent="Rolling…";Dice.roll(dice,o.dcol,el.querySelector(".dwrap"),o.el).then(reveal)}else reveal()}

/* ---------- spell logic ---------- */
var FREESRC={dark:"Fiendish Legacy (Tiefling)",rebuke:"Fiendish Legacy (Tiefling)",cure:"Magic Initiate"};
function freeOK(sp){return !!(sp.free&&S.free[sp.free]>0)}
function selLvl(sp){var v=ui.sel[sp.id];if(v==="free"&&!(sp.free&&S.free[sp.free]>0))v=null;if(v&&v!=="free"&&left(v)<=0)v=null;
  if(!v){if(sp.free&&S.free[sp.free]>0)v="free";else{v=sp.lvl;while(left(v)<=0&&v<MAXSL)v++;if(left(v)<=0)v=sp.lvl}}return v}
function castLvl(sp){var v=selLvl(sp);return v==="free"?sp.lvl:v}
/* the level of the slot that was just spent. Asking castLvl again after the cast gives the next slot, not this one. */
function rollLvl(sp){return ui.cl&&ui.cl.id===sp.id?ui.cl.l:castLvl(sp)}
function canCast(sp){if(sp.lvl<=0)return true;if(sp.free&&S.free[sp.free]>0)return true;for(var l=sp.lvl;l<=MAXSL;l++)if(left(l)>0)return true;return false}
function mmOf(id){var m=ui.mm[id]||(ui.mm[id]={emp:false,tm:null});if(S.sp<1&&(m.tm||m.emp)&&!(ui.pend&&ui.pend.id===id)){m.tm=null;m.emp=false}return m}
function canMM(sp){return sp.lvl>=0&&!!sp.dmg&&!sp.heal&&!sp.tmp}
function canTM(sp){return canMM(sp)&&!sp.pick&&sp.special!=="burst"&&(sp.special==="chaos"||TMEL.indexOf(sp.el)>=0)}
function elOf(sp,mm){if(mm&&mm.tm)return mm.tm;if(sp.special==="burst")return ui.bel;if(sp.pick)return pickOf(sp);return sp.el}
function pickOf(sp){return ui.pk[sp.id]||sp.pick[0]}
function dtypeOf(sp,mm){if(mm&&mm.tm)return mm.tm;if(sp.special==="burst")return ui.bel;if(sp.pick)return pickOf(sp);return sp.dtype}
function castFX(sp,el){var t=document.querySelector('[data-tile="'+sp.id+'"]');if(t){t.classList.remove("cast");void t.offsetWidth;t.classList.add("cast");var c=center(t);if(el)FX.elem(el,c[0],c[1],.6);else FX.burst(t,COL[sp.t],sp.lvl>0?46:26,sp.lvl>0?8:5)}}
function rayAttack(sp,mm){var l=rollLvl(sp),n=sp.rays(l),adv=!!(S.innateOn&&sp.sorc),W=rollWhy("atk",null,null,adv?["Innate Sorcery"]:[]),M=rollMode(W),mode=M.m,why=M.why?M.why+". ":"",hit=sp.atk-W.pen,el=elOf(sp,mm),dice=[],lines=[],crits=[],list=[],anyCrit=false;
  if(W.pen)why+="Exhaustion "+S.exh+": \u2212"+W.pen+" on each. ";if(W.N.length)why+=W.N.join(". ")+". ";
  for(var i=0;i<n;i++){var a=r(20),b=r(20),pick=mode==="a"?Math.max(a,b):mode==="d"?Math.min(a,b):a;dice.push({s:20,v:a});if(mode!=="n")dice.push({s:20,v:b});
    crits.push(pick===20);if(pick===20)anyCrit=true;lines.push("Ray "+(i+1)+": "+(pick+hit)+(pick===20?" CRIT":pick===1?" miss (nat 1)":"")+" ["+(mode==="n"?a:a+", "+b)+"]");
    list.push({v:pick+hit,crit:pick===20,nat1:pick===1,why:"d20 "+(mode==="n"?"["+a+"]":"["+a+", "+b+"] keep "+pick)+" + "+sp.atk+(W.pen?" − "+W.pen+" Exhaustion":"")+(pick===20?"\n* Natural 20: a critical hit, its damage dice double":pick===1?"\n* Natural 1: always a miss":"")})}
  ui.rayCrits=crits;ui.rayHits=list.map(function(x){return !x.nat1});ui.crit=null;
  show({icon:sp.id,title:sp.name+" · "+n+" ray attacks",total:"×"+n,brk:"Each ray rolls d20 + "+sp.atk+".",rays:{kind:"atk",list:list,hits:ui.rayHits,onToggle:function(h){ui.rayHits=h.slice();return null}},note:why+(anyCrit?"A natural 20 is a critical hit.":""),cls:anyCrit?"crit":"",col:ELEM[el],dcol:ELEM[el],el:el,actions:[{label:"Roll damage",cls:"hot",keep:1,fn:function(){damage(sp)}}]},dice);
  log({k:"atk",icon:sp.id,title:sp.name+" · "+n+" ray attacks",brk:lines.join(" · "),col:ELEM[el],el:el,cls:anyCrit?"crit":""});
  ui.pendAtk=sp.id;renderDetail()}
function rayList(o,crits){return o.g.map(function(x,i){var c=x.rolls.length>2;return {v:x.rolls.reduce(function(a,b){return a+b},0),crit:c,why:x.rolls.length+"d6 ["+x.rolls.join(", ")+"]"+(c?"\n* Critical hit, dice doubled":"")}})}
function rayBrkOf(o,hits){var on=[],off=[];o.g.forEach(function(x,i){(hits[i]?on:off).push(i+1)});return (on.length?(on.length>1?"Rays ":"Ray ")+(on.length>1?on.slice(0,-1).join(", ")+" and "+on[on.length-1]:on[0])+" hit for "+rayTotal(o,hits)+".":"Every ray missed.")}
function attack(sp,mm){if(sp.rays)return rayAttack(sp,mm);var adv=!!(S.innateOn&&sp.sorc),el=elOf(sp,mm);var p=d20(sp.name+" attack",sp.atk,{icon:sp.id,attack:1,adv:adv,advWhy:"Innate Sorcery",col:ELEM[el]||COL[sp.t],el:el,actions:[{label:"Roll damage",cls:"hot",keep:1,fn:function(){damage(sp,sp.alt&&ui.grip==="two"?sp.alt:null)}}].concat(sp.x?[{label:"Roll "+sp.x.n,keep:1,fn:function(){xRoll(sp)}}]:[])});ui.crit=p===20?sp.id:null;ui.pendAtk=sp.id;renderDetail()}
/* a second roll some spells have, hit or miss */
function xRoll(sp){var x=sp.x,o=rollExpr(addDice(x.d,x.u,rollLvl(sp)-sp.lvl));show({icon:sp.id,kind:"dmg",title:x.n+" "+x.e+" damage",total:o.total,brk:o.brk,note:x.s+" save DC "+dcFor(sp)+", nothing on a success. Hit or miss.",col:ELEM[x.e],dcol:ELEM[x.e],el:x.e},o.dice)}
/* the turns after the cast: the same roll again, at the level it was cast */
function againLvl(sp){return S.conc===sp.name&&S.concLvl?S.concLvl:sp.lvl>0?castLvl(sp):1}
function again(sp){ui.cl={id:sp.id,l:againLvl(sp)};ui.pend=null;if(sp.atk!=null)attack(sp,null);else damage(sp)}
function againTxt(sp){return sp.atk!=null?"Attack with it":"Roll "+fmtD(sp.dmg(againLvl(sp)))}
function leapNote(sp,g){if(sp.name!=="Chromatic Orb")return "";var v=g[0].rolls;return v.some(function(x,i){return v.indexOf(x)!==i})?"Two dice match, so it can leap to a new target within 30 ft. ":""}
function chaosType(g){var a=CHAOS[g[0].rolls[0]-1],b=CHAOS[g[0].rolls[1]-1];return a===b?a:a+" or "+b}
function chaosNote(g){var a=g[0].rolls[0],b=g[0].rolls[1];return a===b?cap(CHAOS[a-1])+" damage. Doubles, so the bolt leaps to a new target within 30 ft.":"Choose "+cap(CHAOS[a-1])+" or "+cap(CHAOS[b-1])+" damage."}
function damage(sp,alt){if(ui.pendAtk===sp.id){ui.pendAtk=null;setTimeout(renderDetail,0)}var l=sp.lvl>0?rollLvl(sp):1,crit=ui.crit===sp.id;ui.crit=null;var o,g=null,note="",acts=[];
  var mm=(ui.pend&&ui.pend.id===sp.id)?ui.pend:null;ui.pend=null;
  if(!mm&&canMM(sp)){var m0=mmOf(sp.id);if(m0.emp||m0.tm){mm={emp:m0.emp,tm:m0.tm&&S.sp>=1?m0.tm:null};if(mm.tm)spendSP(1,"Transmuted "+sp.name,sp.time==="R");ui.mm[sp.id]={emp:false,tm:null}}}
  if(sp.special==="chaos"){var r8=[r(8),r(8)];if(crit)r8.push(r(8),r(8));var r6=[];for(var i=0;i<(crit?2*l:l);i++)r6.push(r(6));g=[{s:8,rolls:r8},{s:6,rolls:r6}]}
  else if(sp.special==="burst"){var rs=[],extra=0;for(var k2=0;k2<cdice()*(crit?2:1);k2++)rs.push(r(8));for(var j=0;j<rs.length;j++){if(rs[j]===8&&extra<CHA){extra++;rs.push(r(8))}}g=[{s:8,rolls:rs}];note=extra?"Burst! "+extra+" extra "+(extra>1?"dice":"die")+" from rolling 8s.":""}
  var hits=null;if(sp.rays){var nr=sp.rays(l),rc=ui.rayCrits||[];hits=(ui.rayHits&&ui.rayHits.length===nr)?ui.rayHits.slice():Array.apply(null,Array(nr)).map(function(){return true});g=[];for(var ri=0;ri<nr;ri++){var rr2=[],nd=rc[ri]?4:2;for(var q=0;q<nd;q++)rr2.push(r(6));g.push({s:6,rolls:rr2})}ui.rayCrits=null;ui.rayHits=null}
  o=g?calc(g,0):rollExpr(alt||sp.dmg(l),crit);
  function rayBrk(o2){return o2.g.map(function(x,i){return "Ray "+(i+1)+": "+x.rolls.reduce(function(a,b){return a+b},0)+" ["+x.rolls.join(", ")+"]"+(x.rolls.length>2?" crit":"")}).join(" · ")}
  var emped=false;if(mm&&mm.emp&&S.sp>=1&&o.dice.length){var old=o.total,rr=rerollLow(o,hits);o=rr.o;emped=true;spendSP(1,"Empowered "+sp.name,sp.time==="R");note=(note?note+" ":"")+"Empowered: rerolled the "+rr.n+" lowest "+(rr.n>1?"dice":"die")+" (was "+old+") for 1 {sp}."}
  if(sp.rays){o.total=rayTotal(o,hits);o.brk=rayBrkOf(o,hits);}
  var el=mm&&mm.tm?mm.tm:sp.special==="chaos"?CHAOS[o.g[0].rolls[0]-1]:elOf(sp,null);
  if(sp.special==="chaos")note=(mm&&mm.tm?"Transmuted to "+mm.tm+". Doubles still leap.":chaosNote(o.g))+(note?" "+note:"");
  else if(mm&&mm.tm)note=(note?note+" ":"")+"Transmuted to "+mm.tm+".";
  if(sp.save)note=sp.save+" save DC "+dcFor(sp)+(sp.half?", half on a success. ":", nothing on a success. ")+note;
  if(crit)note="Critical hit. "+note;
  note=leapNote(sp,o.g)+note;
  var wild=sp.special==="chaos"&&!(mm&&mm.tm);function mkTtl(o){return sp.name+(sp.lvl>0&&sp.up?" (level "+l+")":"")+(sp.rays?" · "+sp.rays(l)+" rays":"")+(sp.heal?" healing":sp.tmp?" temp HP":" "+(wild?chaosType(o.g):dtypeOf(sp,mm))+" damage")}
  var ttl=mkTtl(o),L=null;
  if(sp.heal)acts.push({label:"Heal me",cls:"heal",fn:function(){heal(o.total)}});
  if(sp.tmp)acts.push({label:"Set my temp HP",cls:"heal",fn:function(){gainTemp(o.total)},keep:1});
  ui.lastDmg=null;
  if(canMM(sp)&&o.dice.length){ui.lastDmg={sp:sp,o:o,mkTtl:mkTtl,wild:wild,emp:emped,el:el,hits:hits};if(!emped&&S.sp>=1){L=ui.lastDmg;L.pick=empAuto(L);acts.push({label:"Empower {sp}",cls:"hot",keep:1,fn:empower});acts.push({label:"Keep this roll",cls:"ghost",keep:1,fn:keepRoll})}}
  show({icon:sp.id,kind:sp.heal?"heal":"dmg",title:ttl,total:o.total,brk:o.brk,note:note,cls:crit?"crit":"",actions:acts,col:ELEM[el]||COL[sp.t],dcol:ELEM[el]||COL[sp.t],el:el,emp:L,rays:hits?rayRes(o,hits):null},o.dice);save()}
function rayRes(o,hits){return {kind:"dmg",list:rayList(o),hits:hits,onToggle:function(h){var L=ui.lastDmg;if(L&&L.o===o)L.hits=h.slice();var t=rayTotal(o,h);o.total=t;var b=document.querySelector("#result .brk");if(b)b.textContent=rayBrkOf(o,h);return t}}}
function empower(){var L=ui.lastDmg;
  if(!L||L.emp){show({title:"Empowered Spell",total:"✦",brk:"Roll damage for a spell first. Empower is offered right on the damage result, before you keep the roll.",note:"Costs 1 {sp}. You pick up to "+CHA+" damage dice to reroll.",col:"#ffc24a"});return}
  var picked=L.pick?empPicked(L):[];if(S.sp<1||!picked.length)return;var old=L.o.total,was=[],o,dice;
  picked.forEach(function(d){var x=L.o.g[d.gi],v=r(d.s);x.rolls[d.ri]=v;was.push(v===d.v?d.v+" came up "+v+" again":d.v+" became "+v)});o=calc(L.o.g,L.o.mod);dice=picked.map(function(d){return {s:d.s,v:o.g[d.gi].rolls[d.ri]}});
  if(L.sp.rays){o.total=rayTotal(o,L.hits);o.brk=rayBrkOf(o,L.hits)}L.o=o;L.emp=1;if(L.wild)L.el=CHAOS[o.g[0].rolls[0]-1];spendSP(1,"Empowered "+L.sp.name,L.sp.time==="R");
  var note=(L.wild?chaosNote(o.g)+" ":"")+leapNote(L.sp,o.g)+was.join(", ")+". The total was "+old+". Spent 1 {sp}"+(L.sp.time==="R"?" (Reactions don't trigger Spellfire Burst).":S.burst?", so Spellfire Burst is ready.":". Spellfire Burst was already used this turn.");
  if(L.sp.save)note+=" "+L.sp.save+" save DC "+dcFor(L.sp)+".";
  show({icon:L.sp.id,kind:"dmg",title:L.mkTtl(o)+" · Empowered",total:o.total,brk:o.brk,note:note,col:"#ffc24a",dcol:ELEM[L.el],el:L.el,rays:L.hits?rayRes(o,L.hits):null},dice)}
function cast(sp,force,rit){if(cant(function(){cast(sp,force,rit)}))return;if(sp.conc&&S.conc&&S.conc!==sp.name&&!force){concWarn(sp,rit);return}var v=rit?"ritual":sp.lvl>0?selLvl(sp):null,m=mmOf(sp.id),tm=canMM(sp)&&m.tm&&S.sp>=1?m.tm:null,emp=canMM(sp)&&m.emp;
  if(sp.lvl>0&&!rit&&v!=="free"&&left(v)<=0){show({title:"No level "+v+" slots left",total:"0",brk:"Spend Sorcery Points to make a slot, or pick another level.",cls:"fumble"});return}
  ui.cl={id:sp.id,l:+v||sp.lvl};ui.mm[sp.id]={emp:false,tm:null};ui.pend=canMM(sp)?{id:sp.id,emp:emp,tm:tm}:null;
  mut(function(){if(sp.lvl>0&&!rit){if(v==="free")S.free[sp.free]--;else{S.used[v]++;ui.flash["slot"+v]=1}}if(tm){S.sp--;if(sp.time!=="R")armBurst();ui.flash.sp=1}afterCast(sp,rit);if(sp.lvl>0&&!rit&&v!=="free"&&S.mine)S.slotT=S.slotT||sp.name},
    sp.lvl<0?null:{k:"cast",icon:sp.id,title:"Cast "+sp.name,brk:(rit?"Ritual · 10 min, no slot":v==="free"?"Free use":v?"Level "+v+" slot {l"+v+"}":"Cantrip")+(tm?" · Transmuted to "+tm+" {sp}":""),el:tm||sp.el});
  if(sp.lvl>0&&!rit)ui.sel[sp.id]=v==="free"?null:v;
  ui.castH=hist[hist.length-1];ui.castN=sp.name;
  castFX(sp,sp.dmg?elOf(sp,{tm:tm}):null);var hid=S.hid;
  var fails=sp.name==="Counterspell"&&LV>=6;
  if(sp.later)show({title:sp.name,total:"✦",brk:sp.conc?"Concentration started.":"Cast.",note:TL[sp.id],col:COL[sp.t],actions:[{label:againTxt(sp),cls:"hot",keep:1,fn:function(){again(sp)}}]});
  else if(sp.atk!=null)attack(sp,{tm:tm});else if(sp.dmg)damage(sp);
  else show({title:sp.name,total:"✦",brk:(rit?"Ritual done, no slot used. ":"")+(sp.save?"Its "+sp.save+" save is against DC "+dcFor(sp)+". ":"")+(sp.conc?"Concentration started.":"Cast."),note:TL[sp.id],col:COL[sp.t],actions:fails?[{label:"Its save failed: regain 1d4 {sp}",cls:"hot",fn:function(){var v=r(4);mut(function(){S.sp=Math.min(MAXSP,S.sp+v);ui.flash.sp=1},"Absorb Spells: "+v+" Sorcery Points")}}]:sp.util?[{label:"Roll "+sp.util,cls:"hot",keep:1,fn:function(){var o=rollExpr(sp.util);show({title:sp.name+" bonus",total:o.total,brk:o.brk,dcol:COL[sp.t],el:"radiant"},o.dice)}}]:null});
  if(hid&&(sp.atk!=null||(sp.lvl>=0&&QUIET.indexOf(sp.id)<0&&sp.v!==false)))unhide(sp.atk!=null?"you attacked":"you spoke a spell")}
/* hiding ends right after an attack roll or a spell with a Verbal component */
var QUIET=["cflames","retrieve"];
function unhide(why){if(!S.hid)return;mut(function(){S.conds=S.conds.filter(function(c){return c!=="Invisible"});S.hid=0},"No longer hidden: "+why,1);floatTxt($("#turn"),"No longer hidden","#d9c2ff")}
function concWarn(sp,rit){modal('<h2>Already concentrating</h2><p>You are concentrating on <b>'+S.conc+'</b>. You can only hold one concentration spell, so casting <b>'+sp.name+'</b> will end '+S.conc+'.</p><div class="row"><button class="btn" data-close>Keep '+S.conc+'</button><button class="btn hot" id="concGo">Cast '+sp.name+' and drop '+S.conc+'</button></div>');var aw=ui.anyway;$("#concGo").onclick=function(){closeModal();ui.anyway=aw;try{cast(sp,true,rit)}finally{ui.anyway=false}}}
var CDUR={bward:10,guidance:10,dmagic:100};
function afterCast(sp,rit){if(!rit)useTok(sp.time);if(sp.conc){S.conc=sp.name;S.concMax=CDUR[sp.id]||10;S.concLeft=S.concMax;S.concLvl=ui.cl&&ui.cl.id===sp.id?ui.cl.l:sp.lvl}if(sp.name==="Mage Armor")S.mage=1;if(sp.name==="Shield")S.act.shield=1}
/* the 13 damage types, in the order of the rules: weapons first, then the rest by name */
var DTYPES=["bludgeoning","piercing","slashing","acid","cold","fire","force","lightning","necrotic","poison","psychic","radiant","thunder"];
ICO.e_bludgeoning='<circle cx="15" cy="9" r="5"/><path d="M11.500 12.500L4 20M15 1v3M15 14v3M7 9h3M20 9h3"/>';ICO.e_piercing='<path d="M4 20L18 6M11 4h9v9M4 15v5h5"/>';ICO.e_slashing='<path d="M4 15L15 4M6 20L20 6M13 21l8-8"/>';
function DCOL(t){return ELEM[t]||ELEM.phys}
function resists(t){return allHalf()||CHAR.resist.some(function(r){return r.toLowerCase()===t})}
/* takes the damage and says what came of it. The Damage window shows it */
function takeHit(n,o){o=o||{};var raw=n;if(o.half)n=Math.floor(n/2);var ty=o.type||"",conc=S.conc,was=S.hp,tw=S.temp,t0=Math.min(tw,n),through=n-t0,over=through-was,dead=over>=MAXHP&&(was>0||through>=MAXHP),dying=was===0&&(through>0||!!o.fail),down=was>0&&through>=was;
  mut(function(){S.temp-=t0;S.hp=Math.max(0,S.hp-through);if(S.hp===0){S.conc=null;S.concLeft=null;if(down&&S.conds.indexOf("Prone")<0)S.conds.push("Prone")}
    if(dead)S.death={s:0,f:3};else if(dying)S.death={s:S.death.s>=3?0:S.death.s,f:Math.min(3,(S.death.s>=3?0:S.death.f)+(o.fail||1))}},{k:"hurt",icon:ty?"e_"+ty:null,col:ty?DCOL(ty):null,title:"Took "+n+(ty?" "+ty:"")+" damage",total:n?-n:null,brk:(o.half?raw+" halved by "+(allHalf()?"Petrified":"Resistance")+". ":"")+"HP "+Math.max(0,was-through)+" / "+MAXHP+(dying&&!dead?". "+(o.fail===2?"Two failed death saves":"One failed death save"):"")});
  bump("hit");vig();if(n)floatTxt($("#orb"),"−"+n,"#ff6b78");FX.burst($("#orb"),"#ff4f5e",30,7,.25);
  return {raw:raw,n:n,half:!!o.half,type:ty,was:was,tempWas:tw,temp:S.temp,hp:S.hp,dead:dead,dying:dying&&!dead,down:down&&!dead,conc:conc,dc:conc&&S.hp>0&&n>0?Math.min(30,Math.max(10,Math.floor(n/2))):0,h:hist[hist.length-1]}}
function allHalf(){return conds().indexOf("Petrified")>=0}
function concSave(conc,dc,done){var keep={c:S.conc,l:S.concLeft,m:S.concMax};
  d20("Concentration save vs DC "+dc,ABC.CON[4],{kind:"save",ab:"CON",col:ABC.CON[6],icon:"con",resolve:function(tot){
    if(tot>=dc)return {verdict:"held",vlabel:"Held",vsub:tot+" vs DC "+dc,note:conc+" holds.",onReveal:function(){if(done)done(true,tot)},actions:done?[hitOn()]:null};
    return {verdict:"lost",vlabel:"Lost",vsub:tot+" vs DC "+dc,cls:"fumble",note:conc+" ends.",
      onReveal:function(){if(S.conc===conc)mut(function(){S.conc=null;S.concLeft=null},"Lost concentration on "+conc);if(done)done(false,tot)},
      actions:(done?[hitOn()]:[]).concat([{label:"Undo",cls:"ghost",fn:function(){if(S.conc)return;mut(function(){S.conc=keep.c;S.concLeft=keep.l;S.concMax=keep.m},"Kept concentration on "+conc)}}])}}})}
/* nothing moves on by itself: he reads it, then presses Continue */
function hitOn(){return {label:"Continue",cls:"hot",keep:1,fn:function(){idle();if(ui.hit)hitNext()}}}
function heal(n,join){if(!n||n<0)return;mut(function(){S.hp=Math.min(MAXHP,S.hp+n);S.death={s:0,f:0}},{k:"heal",title:"Healed",total:n,brk:"HP "+Math.min(MAXHP,S.hp+n)+" / "+MAXHP},join);bump("mend");vig(1);floatTxt($("#orb"),"+"+n,"#6ff0c6");FX.rise($("#orb"),"#3fd0a2",30)}
/* temporary HP never adds up: keep the higher number */
function gainTemp(n){if(n<=S.temp){show({title:"Keeping your "+S.temp+" temporary HP",total:S.temp,nolog:1,brk:"Temporary HP does not add up. "+n+" would be lower.",col:"#3fd0a2"});return}setTemp(n)}
function setTemp(n){if(n==null||n<0)return;mut(function(){S.temp=n},"Temp HP set to "+n);bump("mend");FX.rise($("#orb"),"#3fd0a2",18)}
/* Spellfire Burst: once per turn, when Sorcery Points are spent as part of a Magic action or Bonus Action */
function armBurst(){if(!S.burstUsed)S.burst=true}
function useBurst(){S.burst=false;S.burstUsed=true}
function spendSP(n,msg,noBurst){if(S.sp<n)return false;mut(function(){S.sp-=n;if(!noBurst)armBurst();ui.flash.sp=1},msg);FX.burst($("#res"),"#ffc24a",24,5);return true}
function deathSave(){var p=r(20),pen=2*S.exh;mut(function(){if(p===20){S.hp=1;S.death={s:0,f:0}}else if(p===1)S.death.f=Math.min(3,S.death.f+2);else if(p-pen>=10)S.death.s=Math.min(3,S.death.s+1);else S.death.f=Math.min(3,S.death.f+1)});
  show({title:"Death save",total:p-pen,brk:(p===20?"Awake again with 1 HP, and still Prone.":p===1?"Two failures.":p-pen>=10?"Success.":"Failure.")+(pen?" d20 ["+p+"] − "+pen+" Exhaustion.":""),cls:p===20?"crit":p-pen<10?"fumble":"",dcol:"#6b6670"},[{s:20,v:p}])}
function makeSlot(lv,from){var cost=MKCOST[lv];if(S.sp<cost)return;mut(function(){useTok("BA");S.sp-=cost;S.extra[lv]++;armBurst();ui.flash.sp=1;ui.flash["slot"+lv]=1},"Created a level "+lv+" slot (Bonus Action)");FX.burst(from,"#ffc24a",30,6)}
function innOn(){if(!innCan()||cant(innOn))return;var pay=S.innate<1;mut(function(){useTok("BA");if(pay){S.sp-=2;armBurst();ui.flash.sp=1}else S.innate--;S.innateOn=true;S.innRounds=10;ui.flash.inn=1},"Innate Sorcery on");FX.rain("#a48cff");FX.burst($("#orb"),"#ffc24a",50,9)}

/* ---------- render ---------- */
var shownHP=S.hp;
function tweenHP(){var el=$("#hpCur"),from=shownHP,to=S.hp;shownHP=to;if(from===to||RM){el.textContent=to;return}
  var t0=performance.now();(function step(t){var k=Math.min(1,(t-t0)/500);el.textContent=Math.round(from+(to-from)*k);if(k<1)requestAnimationFrame(step)})(t0)}
function pips(key,res,total,used,extra){var h="",f=ui.flash[key];for(var i=0;i<total;i++){var u=i>=total-used;h+='<button class="pip '+res+(u?" used":"")+(extra&&i<extra?" extra":"")+(f&&(i===total-used||i===total-used-1)?" just":"")+'" data-pip="'+key+'" data-u="'+(u?1:0)+'" aria-label="'+(u?"Restore one":"Spend one")+'">'+rico(res)+'</button>'}return '<div class="pips">'+h+'</div>'}
function tipAttr(t,tip){return ' data-tt="'+esc(t)+'" data-tip="'+esc(tip)+'"'}
var TIPS={
slot1:["Level 1 slots {l1}","* Spend one to cast a level 1 spell\n* Tap a gem to spend it or bring it back\n* All back on a Long Rest"],
slot2:["Level 2 slots {l2}","* Spend one to cast a level 2 spell\n* Or make a level 1 spell stronger\n* All back on a Long Rest"],
sp:["Sorcery Points {sp}","* 3 per Long Rest\n* Spend them on Empower, Transmute or new slots\n* Spending one on your turn as part of a Magic action or Bonus Action readies Spellfire Burst, once per turn"],
inn:["Innate Sorcery {inn}","* Bonus Action, 2 per Long Rest\n* Lasts 10 rounds\n* +1 spell save DC for Sorcerer spells\n* Advantage on Sorcerer spell attacks"],
hd:["Hit Dice {hd}","* Spend them on a Short Rest\n* Each heals 1d6 + 2\n* All back on a Long Rest"],
insp:["Heroic Inspiration","* Your DM gives this out, one at a time\n* Spend it to reroll any die right after you roll it\n* You keep the new roll"],
emp:["Empower {sp}","Empowered Spell. No action. Right after you roll damage for a spell, spend 1 point to reroll up to 4 of that spell's damage dice (your Charisma modifier). You choose which dice, and you must keep the new rolls. Dice below average start picked."],
trans:["Transmute {sp}","Transmuted Spell. No action. When you cast a spell that deals acid, cold, fire, lightning, poison or thunder damage, spend 1 point to change it to another type from that list."],
mk1:["Create level 1 slot","Font of Magic. Costs your Bonus Action. 2 {sp} become 1 {l1}. The slot vanishes when you finish a Long Rest."],
mk2:["Create level 2 slot","Font of Magic. Costs your Bonus Action. 3 {sp} become 1 {l2}. The slot vanishes when you finish a Long Rest."],
burn1:["Convert level 1 slot","Font of Magic. No action needed. Spend 1 {l1} to gain 1 {sp}."],
burn2:["Convert level 2 slot","Font of Magic. No action needed. Spend 1 {l2} to gain 2 {sp}."],
A:["Action","* Attack, Dash, Disengage, Dodge, Help, Hide, Influence, Magic, Ready, Search, Study or Utilize\n* Casting a spell is the Magic action and spends this for you\n* Tap for Dodge, Dash, Hide and the rest"],
BA:["Bonus Action","* Only for things that say Bonus Action\n* Retrieve, Lesser Restoration, Innate Sorcery, creating a slot, drinking a potion\n* Tap for all of them"],
MV:["Movement","* 30 ft each turn, in pieces, before and after your Action\n* Dash adds your Speed again\n* Standing up costs half your Speed\n* Tap to count it"],
R:["Reaction","* Works on other turns too\n* Back at the start of your turn\n* Tap for Hellish Rebuke and opportunity attacks"]};
/* ---------- the turn guide: what each part of the turn can do ---------- */
var DOIC={tick:'<path d="M5 13l5 5L20 7"/>',to:'<path d="M4 12h15M13 6l6 6-6 6"/>',attack:'<path d="M5 4l11 11M5 4v4M5 4h4M13 18l5-5M15 15l5 5"/>',dodge:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',dash:'<path d="M4 6l6 6-6 6M12 6l6 6-6 6"/>',disengage:'<path d="M14 4h6v16h-6M15 12H4M8 8l-4 4 4 4"/>',help:'<path d="M12 21V8M6 13l6-6 6 6M5 3h14"/>',hide:'<path d="M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM4 4l16 16"/>',ready:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',search:'<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>',study:'<path d="M12 6C10 4 7 4 4 5v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13"/>',influence:'<path d="M4 5h16v11h-9l-5 4v-4H4z"/>',utilize:'<circle cx="8" cy="8" r="4"/><path d="M11 11l9 9M17 17l2-2M14 14l2-2"/>',stand:'<path d="M12 18V5M6 11l6-6 6 6M4 21h16"/>',drop:'<path d="M12 4v13M6 11l6 6 6-6M4 21h16"/>',potion:'<path d="M9 3h6M10 3v5l-5 9a3 3 0 0 0 3 4h8a3 3 0 0 0 3-4l-5-9V3M7 15h10"/>'};
function dic(k){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+DOIC[k]+'</svg>'}
var DOTIP={dodge:"* Until your next turn, attacks against you have Disadvantage if you can see the attacker\n* You make DEX saves with Advantage\n* It ends if you are Incapacitated or your Speed is 0",dash:"* You gain extra movement this turn equal to your Speed",disengage:"* Your movement doesn't cause Opportunity Attacks for the rest of this turn",
  help:"* An ally's next check with a skill you are proficient in has Advantage\n* Or an ally's next attack against an enemy within 5 ft of you has Advantage\n* Use it before your next turn starts",hide:"* You need to be Heavily Obscured, or behind Three Quarters or Total Cover, and out of every enemy's line of sight\n* DC 15 Dexterity (Stealth) check. On a success you are Invisible\n* Your total is the DC to find you",
  ready:"* Pick what you wait for, and what you do then\n* It uses your Reaction, before your next turn starts\n* A readied spell uses its slot now and needs Concentration until you let it go",search:"* A Wisdom check to notice something\n* Insight, Medicine, Perception or Survival",study:"* An Intelligence check to recall or work out something\n* Arcana, History, Investigation, Nature or Religion",influence:"* A Charisma check to change a creature's attitude\n* Deception, Intimidation, Performance or Persuasion, or Animal Handling",utilize:"* Use an object that needs an Action\n* Opens your Inventory"};
var SKSET={search:["Insight","Medicine","Perception","Survival"],study:["Arcana","History","Investigation","Nature","Religion"],influence:["Deception","Intimidation","Performance","Persuasion","Animal Handling"]};
function tp(k){return tipAttr(TIPS[k][0],TIPS[k][1])}
function rhead(k,res,label,count){return '<h2'+tp(k)+'>'+rico(res)+label+' '+eye()+'<em class="num">'+count+'</em></h2>'}
function render(){derive();lvlRedraw();
  if(ui.gearSig!=null&&ui.gearSig!==gearSig())renderSkills();traitTags();
  tweenHP();var orb=$("#orb");orb.style.setProperty("--p",(S.hp/MAXHP*100)+"%");orb.classList.toggle("low",S.hp>0&&S.hp<=5);orb.classList.toggle("temp",S.temp>0);
  $("#tempTxt").textContent=S.temp?"+"+S.temp:"";(function(){var o=$("#orb");if(o){o.style.setProperty("--tp",Math.min(100,S.temp/MAXHP*100)+"%");o.classList.toggle("hastemp",S.temp>0);var tt=$("#tempTxt");if(tt)tt.setAttribute("title",S.temp+" temporary HP")}})();
  var de=$("#death");de.hidden=S.hp>0;if(S.hp===0){var over_=S.death.s>=3||S.death.f>=3;de.innerHTML=(over_?'':'<button class="btn hot" id="dsave">Roll death save</button>')+'<span>Successes '+S.death.s+' of 3</span><span>Failures '+S.death.f+' of 3</span>'+(S.death.s>=3?'<b>Stable</b>':S.death.f>=3?'<b>Dead. Talk to your DM.</b>':'');if(!over_)$("#dsave").onclick=deathSave}
  $("#stats").innerHTML='<div class="stat"'+tipAttr("Armor Class",calcAC().why)+'>'+ic("shield")+'<b>'+calcAC().ac+'</b>AC</div>'+
    '<button class="stat" data-roll="Initiative|'+ABC.DEX[3]+'|'+ABC.DEX[6]+'|bolt|init|DEX"'+tipAttr("Initiative","Roll when combat starts.")+'>'+ic("bolt")+'<b>'+sign(ABC.DEX[3])+'</b>Init</button>'+
    '<div class="stat">'+ic("feet")+'<b>'+speedNow().v+'</b>ft</div>'+
    '<div class="stat'+(S.innateOn?" up":"")+'"'+tipAttr("Spell save DC","8 + proficiency "+PB+" + Charisma "+CHA+". Innate Sorcery {inn} adds 1.")+'>'+ic("star")+'<b>'+(DC+(S.innateOn?1:0))+'</b>DC</div>'+
    '<div class="stat"'+tipAttr("Spell attack","Proficiency "+PB+" + Charisma "+CHA+".")+'>'+ic("target")+'<b>'+sign(HIT)+'</b>Hit</div>';
  $("#cchips").innerHTML=condChips();
  var T={A:"Action",BA:"Bonus Action",R:"Reaction"},h="",stun=which(INCAP)[0];
  ["A","BA","R"].forEach(function(k){h+='<button class="tok '+k+(S.turn[k]&&!stun?"":" spent")+(S.mine||k==="R"?"":" wait")+(ui.flash["tok"+k]?" just":"")+'" '+(k==="R"?'data-react="open" id="rtok" aria-haspopup="dialog"':'data-tokp="'+k+'" aria-haspopup="dialog"')+' aria-label="'+T[k]+(stun?", not while "+stun:!S.mine&&k!=="R"?", on your next turn":S.turn[k]?", ready":", used")+'"'+tp(k)+'>'+ic(k)+(k==="BA"?'<span class="lgl">Bonus Action</span><span class="shl">Bonus</span>':T[k])+'</button>'});
  h+='<button class="tok MV'+(moveLeft()&&!stun?"":" spent")+'" data-tokp="MV" aria-haspopup="dialog" aria-label="Movement, '+moveLeft()+' ft left"'+tp("MV")+'>'+hi("spd")+moveLeft()+' ft</button>';
  h+='<div class="round"><button class="btn ghost" data-act="round1"'+tipAttr("Round counter","* Rolling Initiative starts a new fight at round 1\n* Tap to go back to round 1 yourself")+'><span class="rl">Round </span><b>'+Math.max(1,S.round)+'</b></button>'+
    (S.mine?'<button class="btn hot" data-act="endTurn"'+tipAttr("End Turn","* Ends your turn. Your Reaction still works\n* My Turn starts your next one"):'<button class="btn hot mine" data-act="myTurn"'+tipAttr("My Turn","* Your Action, Bonus Action, Reaction and movement come back\n* Anything with a duration counts one round down\n* Using an Action starts your turn too"))+'>'+(S.mine?"End Turn":"My Turn")+'</button></div>';
  (function(){var c=[],a=S.act;function chip(k,i,t,tt,tx,act){c.push('<span class="achip" tabindex="0"'+tipAttr(tt,tx)+'>'+i+(act?'<button class="achg" '+act+'>'+t+'</button>':t)+'<button class="achx" data-do="end:'+k+'" aria-label="End '+tt+'">'+ic("x")+'</button></span>')}
    if(a.dodge)chip("dodge",dic("dodge"),"Dodging","Dodge",DOTIP.dodge);if(a.dis)chip("dis",dic("disengage"),"Disengaged","Disengage",DOTIP.disengage);if(a.help)chip("help",dic("help"),"Helping","Help",DOTIP.help);
    if(S.hid)chip("hid",dic("hide"),"Hidden, DC "+S.hid,"Hidden","* You have the Invisible condition\n* A creature needs a Wisdom (Perception) check of "+S.hid+" to find you\n* It ends when you attack, make a loud sound or cast a spell with a Verbal component");
    if(a.shield)chip("shield",ic("shield"),"Shield, AC +5","Shield","* +5 AC until your next turn starts\n* Magic Missile can't hurt you");if(S.mage)chip("mage",ic("shield"),"Mage Armor","Mage Armor","* AC is 13 + Dexterity for 8 hours\n* It ends if you put on armor");
    if(S.ready)chip("ready",dic("ready"),"Ready: "+S.ready.name,"Ready",DOTIP.ready,'data-react="open"');
    if(c.length)h+='<div class="achips">'+c.join("")+'</div>'})();
  $("#turn").innerHTML=h;h="";
  h+='<div class="rbox'+(S.innateOn?" on":"")+'">'+rhead("inn","inn","Innate",S.innate+"/2")+'<div class="rbody">'+pips("innate","inn",2,2-S.innate)+'<div class="mini">'+(S.innateOn?'<button class="btn" data-act="innOff">End <b class="num">'+S.innRounds+'</b></button>':'<button class="btn hot" data-act="innOn"'+(innCan()?"":" disabled")+'>Activate'+(S.innate<1&&innCan()?" <b class=\"num\">2</b>"+rico("sp"):"")+'</button>')+'</div></div></div>';
  h+='<div class="rbox">'+rhead("hd","hd","Hit Dice",S.hd+"/"+LV)+'<div class="rbody">'+pips("hd","hd",LV,LV-S.hd)+'<div class="mini"><button class="btn icon'+(S.insp?" hot":"")+'" data-act="insp" aria-label="Heroic Inspiration"'+tp("insp")+'>'+ic("star5")+'Inspiration</button></div></div></div>';
  h='<div class="rbox wide">'+rhead("sp","sp","Sorcery Points",S.sp+"/"+MAXSP)+pips("sp","sp",MAXSP,MAXSP-S.sp)+'<div class="spacts"><div class="spgrp"><span class="spgl">Metamagic</span>'+
    spAct("emp","Empower","Reroll up to "+CHA+" spell damage dice for 1 point",[1,"sp"],S.sp<1)+spAct("trans","Transmute","Change the damage type for 1 point",[1,"sp"],S.sp<1)+
    S.mms.map(function(m){var ix=MMS.map(function(x){return x[0]}).indexOf(m.n),x=MMS[ix];if(!x)return "";TIPS["mm_"+ix]=[x[0]+" {sp}",x[2]];return spAct("mm_"+ix,x[0].replace(" Spell",""),x[2],[x[1],"sp"],S.sp<x[1])}).join("")+
    '</div><div class="spgrp'+(MAXSL>2?" many":"")+'"><span class="spgl">Font of Magic</span>'+
    Object.keys(SLOTS).filter(function(l){return l<6}).map(function(l){return spAct("mk"+l,"Create level "+l+" slot",MKCOST[l]+" points become a slot",[MKCOST[l],"sp","to","l"+l],S.sp<MKCOST[l],1)}).join("")+
    Object.keys(SLOTS).map(function(l){var g=Math.min(+l,MAXSP-S.sp);return spAct("burn"+l,"Convert level "+l+" slot",g>0&&g<l?"Gain only "+g+", you cap at "+MAXSP:"Gain "+l+(l>1?" points":" point"),["l"+l,"to",g>0?g:+l,"sp"],left(l)<=0||S.sp>=MAXSP)}).join("")+'</div></div></div>'+h;
  $("#res").innerHTML=h;
  document.body.classList.toggle("concentrating",!!S.conc);
  (function(){var st=document.getElementById("concStyle");if(!st){st=document.createElement("style");st.id="concStyle";document.head.appendChild(st)}var cs=S.conc?SPELLS.filter(function(x){return x.name===S.conc})[0]:null;
    st.textContent=cs?'html body #hot .tile[data-tile="'+cs.id+'"]{filter:drop-shadow(0 0 9px rgba(95,165,255,.95));outline:3px solid #5aa8ff!important;outline-offset:4px!important;z-index:3}':"";
    setTimeout(function(){document.querySelectorAll("#hot .cctile").forEach(function(e){e.remove()});if(!cs)return;var t=document.querySelector('#hot .tile[data-tile="'+cs.id+'"]');if(t){var g=document.createElement("i");g.className="cctile";g.textContent="Concentrating";t.appendChild(g)}},0)})();
  var b="";
  if(S.conc&&!(S.ready&&S.conc==="Readied "+S.ready.name)){var csp=SPELLS.filter(function(x){return x.name===S.conc})[0],hasT=typeof S.concLeft==="number",sec=hasT?S.concLeft*6:0,mm_=Math.floor(sec/60),ss_=sec%60,tm=hasT?(mm_>=60?Math.round(mm_/6)/10+" h":mm_>0?mm_+" min"+(ss_?" "+ss_+" sec":""):ss_+" sec"):"";
    b+='<div class="banner conc cc3"'+tipAttr(S.conc,(csp?csp.sum:"Concentration"))+'><i class="fog f1"></i><i class="fog f2"></i><i class="fog f3"></i><span class="cc3tag">'+ic("ring")+'Concentrating</span>'+(csp?'<button class="cc3name" data-act="concInfo" aria-label="Open '+S.conc+'">'+artFor(csp,baseTier(csp),"")+'<b>'+S.conc+'</b></button><span class="cc3sum">'+(TL[csp.id]||csp.sum)+'</span>':'<b class="cc3name">'+S.conc+'</b>')+(hasT?'<span class="cc3time"'+tipAttr("Time left","Each round is 6 seconds, so 10 rounds make a minute. Each turn of yours counts one round down.")+'><b>'+S.concLeft+' '+(S.concLeft===1?"round":"rounds")+'</b> · '+tm+'</span>':'')+'<button class="btn" data-act="concEnd">End</button></div>';}
  if(!S.burst)ui.bsel=null;if(S.burst)b+='<div class="banner burst"><div class="bhead">'+ic("sburst")+'<span><b>Spellfire Burst ready</b></span><button class="btn ghost" data-act="burstSkip">Skip</button></div><div class="bopts">'+
    '<button class="bopt'+(ui.bsel==="bolster"?" on":"")+'" data-bsel="bolster" aria-pressed="'+(ui.bsel==="bolster")+'" style="--e:#3fd0a2"><span class="bi">'+ART.art("flife",2)+'</span><span><b>Bolstering Flames</b><small>You or an ally within 30 ft gains '+fmtD(bolD())+' temp HP.</small></span></button>'+
    '<button class="bopt'+(ui.bsel==="radiant"?" on":"")+'" data-bsel="radiant" aria-pressed="'+(ui.bsel==="radiant")+'" style="--e:#ffd35a"><span class="bi">'+ART.art("sflame",2)+'</span><span><b>Radiant Fire</b><small>One creature within 30 ft takes '+radD()+' fire or radiant damage. No roll to hit.</small></span></button></div>'+(ui.bsel?'<button class="btn hot bgo" data-act="'+ui.bsel+'">'+ic("die")+'Roll '+fmtD(ui.bsel==="bolster"?bolD():radD())+'</button>':"")+'</div>';
  $("#banners").innerHTML=b;
  renderHot();renderDetail();if(ui.view==="inv"||ui.view==="all")renderInv();renderVitals();ddbCount();ui.flash={};veilGo();if(ui.hit&&ui.hit.st!=="play")drawHit()}
function renderHot(anim){var h="",i=0;GROUPS.forEach(function(G){var list=SPELLS.filter(function(s){return Math.max(s.lvl,0)===G[0]});if(!list.length&&!SLOTS[G[0]])return;
    var lab='<b>'+G[1]+'</b>';if(G[0]>0){var tot=(SLOTS[G[0]]||0)+(S.extra[G[0]]||0);lab='<b'+tp("slot"+G[0])+'>'+G[1]+' <em class="num">'+left(G[0])+'/'+tot+'</em></b>'+pips("slot"+G[0],"l"+G[0],tot,S.used[G[0]],S.extra[G[0]])}
    var sides={def:"",off:""};
    list.forEach(function(sp){var h="";var dim=ui.f!=="all"&&sp.time!==ui.f;
      h+='<button class="tile'+(freeOK(sp)?" free":"")+(sp.id===ui.cur?" sel":"")+(dim?" dim":"")+(canCast(sp)?"":" out")+'" data-tile="'+sp.id+'" style="--c:'+COL[sp.t]+';'+(anim?"animation-delay:"+(i*28)+"ms":"animation:none")+'"'+tipAttr(sp.name,sp.sum+(freeOK(sp)?"\n* Free cast ready: "+FREESRC[sp.free]+", once per Long Rest, no slot":""))+'>'+(freeOK(sp)?'<span class="freet" aria-label="Free cast ready">Free</span>':'')+ic(sp.time,"tm "+sp.time)+(sp.lvl>0?'<i class="lv">'+ROM[sp.lvl]+'</i>':"")+'<span class="artw"><span class="aura"></span><span class="art3d" style="--sd:-'+(i*0.53%6).toFixed(2)+'s">'+artFor(sp,baseTier(sp),"big "+sp.an).replace('<svg ','<svg style="animation-delay:-'+(i*0.37%2).toFixed(2)+'s" ')+'</span></span>'+'<span class="tl">'+tlName(sp)+'</span></button>';i++;
    sides[OFF[sp.id]?"off":"def"]+=h});
    h+='<div class="hg"><div class="hgl">'+lab+'</div><div class="hgt def">'+(sides.def||'<span class="hnone">·</span>')+'</div><div class="hgt off">'+(sides.off||'<span class="hnone">·</span>')+'</div></div>'});
  $("#hot").innerHTML='<div class="hg hhead"><div></div><div class="hside def">'+ic("shield")+'Defense and utility</div><div class="hside off">'+ic("swords")+'Offense</div></div>'+h}
var OFF={spear:1,unarmed:1,sburst:1,firebolt:1,sflame:1,bhands:1,cbolt:1,gbolt:1,rebuke:1,sray:1};
var TIME={A:"Action",BA:"Bonus Action",R:"Reaction"};
function opt(key,on,ok,inner,cost,tt,tip){return '<button class="opt'+(on?" on":"")+'" aria-pressed="'+!!on+'" data-mm="'+key+'"'+(ok?"":" disabled")+tipAttr(tt,tip)+'>'+inner+(cost?'<span class="cost">'+cost+'</span>':'')+'</button>'}
var TL={spear:"Thrust or hurl it. Grip it two handed to bite deeper.",unarmed:"A burning fist for 2, or seize and shove instead.",sburst:"Choose your element. Every 8 erupts into another die.",firebolt:"Hurl a mote of flame. Loose kindling catches.",sflame:"Radiance falls from above. DEX save, and cover won't help them.",bward:"Steel falters. Attackers subtract 1d4 against you.",guidance:"Whisper favor. An ally adds 1d4 to one skill.",cflames:"Bend a small fire: grow it, spread it, snuff it.",thaum:"Small wonders: a thundering voice, tremors, guttering flames.",retrieve:"Call a light object (10 lb or less) to your hand.",bhands:"Fire pours from your fingers. 15 ft cone, DEX save for half.",cbolt:"Raw chaos. The d8s choose the element, and doubles arc to a new foe.",gbolt:"A lance of light. On a hit, the next attack against them has Advantage.",cure:"Lay a hand and knit the flesh back together.",flife:"Cheat death a little. Gain temporary HP.",dmagic:"Sense the weave within 30 ft for 10 minutes.",rebuke:"Struck? Answer in hellfire. DEX save for half.",sray:"Three searing rays, plus one per level above 2. Each rolls its own attack and 2d6.",lresto:"Purge blindness, deafness, paralysis or poison."};
var TSHORT={A:"Action",BA:"Bonus",R:"Reaction"};
function hasChoices(sp){return !!sp.pick||canTM(sp)||(sp.sorc&&(sp.atk!=null||sp.save)&&!S.innateOn&&innCan())||sp.special==="burst"||!!sp.alt}
function castCost(sp){var v=sp.lvl>0?selLvl(sp):null,mm=mmOf(sp.id),c=(canMM(sp)&&mm.emp?1:0)+(canMM(sp)&&mm.tm?1:0),s="";
  if(sp.lvl>0)s+=v==="free"?"free":rico("l"+v);if(c){s+=(s?" + ":"")+(c>1?rico("sp")+rico("sp"):rico("sp"))}return s}
function prow(label,inner){return '<div class="prow"><span class="ol">'+label+'</span><div class="pchoices">'+inner+'</div></div>'}
function castPanel(sp){var v=sp.lvl>0?selLvl(sp):null,mm=mmOf(sp.id),cost=(mm.emp?1:0)+(mm.tm?1:0),h="<div class=\"prows\">";
  if(sp.special==="burst")h+=prow("Element",BEL.map(function(e){return '<button class="elc'+(e===ui.bel?" on":"")+'" data-el="'+e+'" style="--e:'+ELEM[e]+'">'+eico(e)+cap(e)+'</button>'}).join(""));
  if(sp.alt)h+=prow("Grip",'<button class="slotc'+(ui.grip!=="two"?" on":"")+'" data-grip="one"><b>One hand</b><small>'+fmtD(sp.dmg(1))+'</small></button><button class="slotc'+(ui.grip==="two"?" on":"")+'" data-grip="two"><b>Two hands</b><small>'+fmtD(sp.alt)+'</small></button>');
  var ex="";
  if(canMM(sp)){ex+=opt("tm",!!mm.tm,canTM(sp)&&(mm.tm||S.sp>=cost+1),ic("transmute")+"Transmute",rico("sp"),"Transmuted Spell {sp}",canTM(sp)?"Change the damage to acid, cold, fire, lightning, poison or thunder.":sp.special==="burst"?"Sorcerous Burst already picks its element for free.":cap(sp.dtype)+" damage can't be swapped.")}
  if(sp.sorc&&(sp.atk!=null||sp.save)&&!S.innateOn&&S.innate>0)ex+=opt("inn",false,true,rico("inn")+"Innate Sorcery","BA","Innate Sorcery {inn}","Bonus Action. For 10 rounds: +1 spell save DC and Advantage on attacks with your Sorcerer spells. Turns on now.");
  if(ex)h+=prow("Extras",ex);
  if(mm.tm)h+=prow("Element",TMEL.map(function(e){return '<button class="elc'+(e===mm.tm?" on":"")+'" data-el="'+e+'" style="--e:'+ELEM[e]+'">'+eico(e)+cap(e)+'</button>'}).join(""));
  var ok=sp.lvl<=0||canCast(sp);
  h+='</div><div class="pfoot"><button class="btn ghost" data-cast="cancel">Cancel</button><button class="btn hot big charge" style="--ec:'+(ELEM[elOf(sp,mmOf(sp.id))]||COL[sp.t])+'" data-cast="go"'+(ok?"":" disabled")+'>'+ic(sp.id)+(sp.lvl<0?"Attack":"Cast")+(castCost(sp)?' <span class="costv">'+castCost(sp)+'</span>':"")+'</button></div>';
  return '<div class="cpanel">'+h+'</div>'}
function optRows(sp){var mm=mmOf(sp.id),h="",ex="",innOK=sp.sorc&&(sp.atk!=null||sp.save)&&(S.innateOn||innCan());
  if(sp.special==="burst")h+=prow("Element",BEL.map(function(e){return '<button class="elc'+(e===ui.bel?" on":"")+'" data-el="'+e+'" style="--e:'+ELEM[e]+'" aria-pressed="'+(e===ui.bel)+'">'+eico(e)+cap(e)+'</button>'}).join(""));
  if(sp.pick)h+=prow("Element",sp.pick.map(function(e){var on=e===pickOf(sp);return '<button class="elc'+(on?" on":"")+'" data-el="'+e+'" style="--e:'+ELEM[e]+'" aria-pressed="'+on+'">'+eico(e)+cap(e)+'</button>'}).join(""));
  if(sp.alt)h+=prow("Grip",'<button class="slotc mini'+(ui.grip!=="two"?" on":"")+'" data-grip="one"><b>One hand</b><small>'+sp.dmg(1).replace(/\+/g," + ")+'</small></button><button class="slotc mini'+(ui.grip==="two"?" on":"")+'" data-grip="two"><b>Two hands</b><small>'+sp.alt.replace(/\+/g," + ")+'</small></button>');
  if(canTM(sp))ex+=opt("tm",!!mm.tm,!!mm.tm||S.sp>=1,ic("transmute")+"Transmute",rico("sp"),"Transmuted Spell {sp}","Acid, cold, fire, lightning, poison or thunder.");
  if(innOK)ex+=opt("inn",S.innateOn,true,rico("inn")+"Innate Sorcery",S.innateOn?S.innRounds+(S.innRounds===1?" round":" rounds"):"BA","Innate Sorcery {inn}",S.innateOn?S.innRounds+" rounds left.":"Bonus Action. For 10 rounds: +1 spell save DC and Advantage on attacks with your Sorcerer spells.");
  if(ex)h+=prow("Extras",ex);
  if(mm.tm)h+=prow("Element",TMEL.map(function(e){return '<button class="elc'+(e===mm.tm?" on":"")+'" data-el="'+e+'" style="--e:'+ELEM[e]+'" aria-pressed="'+(e===mm.tm)+'">'+eico(e)+cap(e)+'</button>'}).join(""));
  return h?'<div class="prows">'+h+'</div>':""}
function renderDetail(swap){var a=document.activeElement,q=null;if(a&&a.closest("#detail"))["sel","mm","el","grip","cast","act"].some(function(k){if(a.dataset[k]!=null){q='#detail [data-'+k+'="'+a.dataset[k]+'"]';return true}});drawDetail(swap);if(q){var f=document.querySelector(q);if(!f||f.disabled)f=document.querySelector("#detail .dx");if(f)f.focus({preventScroll:true})}}
function drawDetail(swap){if(!ui.cur||!byId(ui.cur)){$("#detail").innerHTML="";dockState();return}var sp=byId(ui.cur)||SPELLS[0],l=sp.lvl>0?castLvl(sp):1,mm=mmOf(sp.id),el=elOf(sp,mm),open=ui.casting===sp.id,ch=[],v0=sp.lvl>0?selLvl(sp):null;
  ch.push('<span class="dchip">'+ic(sp.time,sp.time)+(TSHORT[sp.time]||sp.tl)+'</span>');
  ch.push('<span class="dchip">'+ic("feet")+sp.range.replace("Melee or thrown ","")+'</span>');
  if(sp.atk!=null)ch.push('<span class="dchip">'+ic("target")+sign(sp.atk)+rollTag("atk",null,null,S.innateOn&&sp.sorc?["Innate Sorcery"]:[])+'</span>');
  if(sp.save)ch.push('<span class="dchip">'+ic("shield")+sp.save+' DC '+dcFor(sp)+'</span>');
  if(sp.dmg){var d1=(sp.rays?sp.rays(l)+" rays × ":"")+(sp.alt&&ui.grip==="two"?sp.alt:sp.dmg(l)).replace(/\+/g," + ");ch.push('<span class="dchip dmg" style="--e:'+(ELEM[el]||"#fff")+'">'+(el&&ICO["e_"+el]?eico(el):sp.heal||sp.tmp?ic("cure"):ic("sburst"))+d1+' '+(sp.heal?"heal":sp.tmp?"temp HP":dtypeOf(sp,mm))+'</span>')}
  var tags=(sp.lvl<0?"Weapon":sp.lvl===0?"Cantrip":"Level "+sp.lvl)+(sp.conc?'</span><span class="tag l c">Concentration':"")+(sp.ritual?'</span><span class="tag l r">Ritual':"");var ritNote=sp.ritual?'<div class="ritnote">'+'<svg class="ic" viewBox="0 0 24 24"><path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/><path d="M9.5 18.5h5l-2.5-2.5z" fill="currentColor"/></svg>'+'<span><b>Ritual option:</b> spend <b>10 minutes</b> plus '+(sp.time==="A"?"1 action":TIME[sp.time].toLowerCase())+' casting it and it costs <b>no spell slot</b>. Level '+sp.lvl+' only.</span></div>':"";
  var a=(sp.lvl>0&&S.mine&&S.slotT&&v0!=="free"?'<p class="slotn">One slot per turn. Already used: '+S.slotT+'.</p>':"")+'<div class="acts"><button class="btn hot big charge" style="--ec:'+(ELEM[el]||COL[sp.t])+'" data-cast="go"'+(canCast(sp)?"":" disabled")+'>'+ic(sp.id)+(sp.lvl<0?"Attack":"Cast")+(castCost(sp)?' <span class="costv">'+castCost(sp)+'</span>':'')+'</button>';
    if(sp.ritual)a+='<button class="btn ritual" data-cast="ritual"'+tipAttr("Cast as a ritual","* Takes 10 minutes plus the normal casting time ("+TIME[sp.time].toLowerCase()+")\n* Uses no spell slot\n* Always cast at level "+sp.lvl+", no upcasting\n* Too slow for combat, so it uses no action")+'>'+'<svg class="ic" viewBox="0 0 24 24"><path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/><path d="M9.5 18.5h5l-2.5-2.5z" fill="currentColor"/></svg>'+'Ritual <span class="costv">10 min · no slot</span></button>';
    if(ui.pendAtk===sp.id)a+='<button class="btn" data-cast="dmg">Roll damage</button>';
    if(sp.x)a+='<button class="btn ghost" data-cast="x">Roll '+sp.x.n+'</button>';if(sp.dmg&&ui.pendAtk!==sp.id&&(sp.later||(sp.conc&&S.conc===sp.name)))a+='<button class="btn" data-cast="again">'+againTxt(sp)+'</button>';
    if(sp.util)a+='<button class="btn ghost" data-cast="util">Roll '+sp.util+'</button>';
    a+='</div>';
  var c=sp.dmg&&ELEM[el]?ELEM[el]:COL[sp.t],v=sp.lvl>0?selLvl(sp):null,tier=sp.lvl>0?l-sp.lvl+1:1,up="";
  if(sp.lvl>0){var cc="";
    if(sp.free){var fo=S.free[sp.free]>0;cc+='<button class="slotc mini'+(v==="free"?" on":"")+'" data-sel="free"'+(fo?"":" disabled")+tipAttr("Free use","Once per Long Rest without a slot. Casts at level "+sp.lvl+".")+'><b>'+ic("star5")+'Free</b><small>'+(fo?(sp.dmg?fmtD(sp.dmg(sp.lvl)):"1 left"):"used")+'</small></button>'}
    for(var x=sp.lvl;x<=Math.max(MAXSL,sp.lvl);x++){var lf=left(x);if(!sp.up&&x>sp.lvl&&left(sp.lvl)>0)continue;cc+='<button class="slotc mini'+(v===x?" on":"")+(x>sp.lvl?" upc":"")+'" data-sel="'+x+'"'+(lf>0?"":" disabled")+tipAttr("Level "+x+(x>sp.lvl?" · upcast":""),lf+" slot"+(lf===1?"":"s")+" left."+(x>sp.lvl&&sp.dmg?" Stronger: "+sp.dmg(x).replace(/\+/g," + ")+" instead of "+sp.dmg(sp.lvl).replace(/\+/g," + ")+".":""))+'><b>'+rico("l"+x)+'Level '+x+'</b><small>'+(sp.dmg?sp.dmg(x).replace(/\+/g," + "):lf+" left")+'</small></button>'}
    up='<div class="upcast"><span class="ol">Cast at</span>'+cc+'</div>'}
  var ox=optRows(sp);$("#detail").innerHTML='<article class="detail card'+(swap?" swap":"")+'" data-id="'+sp.id+'" style="--c:'+c+'"><span class="grab" aria-hidden="true"></span><button class="dx" data-act="closeDetail" aria-label="Close spell">'+ic("x")+'</button><div class="cbody"><div class="dico t'+tier+'">'+artFor(sp,sp.lvl===0?cdice():tier,sp.an)+(tier>1?'<span class="tierb">'+ROM[Math.min(9,tier)]+'</span>':'')+'</div><h3>'+sp.name+' <span class="tag l">'+tags+'</span>'+(tier>1?' <span class="tag up">Upcast to level '+l+'</span>':'')+(sp.sorc&&S.innateOn&&(sp.atk!=null||sp.save)?' <span class="tag s">Innate boosted</span>':'')+'</h3><div class="dchips">'+ch.join("")+'</div><p class="sum"'+tipAttr(sp.name,sp.sum)+'>'+(TL[sp.id]||sp.sum)+' '+eye()+'</p>'+ritNote+((up||ox)?'<div class="castopts">'+up+ox+'</div>':'')+a+'</div></article>';dockState()}

function traitTag(t){return {"@innate":S.innate+"/2 {inn}","@sp":S.sp+"/"+MAXSP+" {sp}","@burst":S.burstUsed?"Used this turn":"Free, once per turn","@rebuke":"Free "+(S.free.rebuke?1:0)+"/1","@cure":"Free "+(S.free.cure?1:0)+"/1","@dark":"Darkness "+(S.free.dark?1:0)+"/1","@rest5":S.rest5?"Used":"1 per Long Rest"}[t]||t}
function traitTags(){Array.prototype.forEach.call(document.querySelectorAll("#feats [data-tg]"),function(e){var t=traitTag(e.dataset.tg);if(e.__t!==t){e.__t=t;e.innerHTML=rt(t)}})}
function renderTraits(){$("#feats").innerHTML=FEATS.map(function(g){return '<section class="tr3" aria-label="'+g.g+'"><h3 class="tr3h"><span>'+g.g+'</span><small>'+g.from+'</small></h3>'+g.list.map(function(f){return '<div class="frow" style="--c:'+COL[f.t]+'"><span class="fic">'+ic(f.i,f.an)+'</span><div class="fn"><b>'+f.n+'</b><span class="tgs">'+f.tg.map(function(t){return '<i class="tg" data-tg="'+t+'"></i>'}).join("")+'</span></div><div class="fd">'+fmtTip(f.d)+'</div></div>'}).join("")+'</section>'}).join("");traitTags()}

function renderStatic(){
  $("#filters").innerHTML='<button class="chip on" data-f="all">All</button><button class="chip" data-f="A">'+ic("A","A")+'Action</button><button class="chip" data-f="BA">'+ic("BA","BA")+'Bonus</button><button class="chip" data-f="R">'+ic("R","R")+'Reaction</button>';
  renderAbil();
  renderSkills();var fx=document.querySelector(".facts");if(fx){fx.innerHTML=factsHTML();var hud=document.querySelector("section.hud");if(hud&&fx.parentElement!==hud){fx.classList.add("hudfacts");hud.appendChild(fx)}}window.addEventListener("resize",function(){clearTimeout(window.__skT);window.__skT=setTimeout(function(){try{renderSkills()}catch(e){}},200)});
  renderTraits();
  $("#tray").innerHTML=[4,6,8,10,12,20,100].map(function(n){return '<button class="die" data-die="'+n+'" aria-label="Add a d'+n+'">'+dieIco(n)+'<span>'+n+'</span><i class="dcnt" hidden></i></button>'}).join("")+'<button class="tmore" id="tmore" aria-label="More dice options" aria-expanded="false" aria-controls="traysp"><svg class="ic" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></svg><span class="tmode" id="tmode"></span></button><div class="sp" id="traysp"><div class="seg" id="mode"'+tipAttr("Advantage","Applies to every d20 roll until you switch back. Advantage rolls two and keeps the higher. Disadvantage keeps the lower.")+'><button data-m="n" class="on">Normal</button><button data-m="a">Adv</button><button data-m="d">Dis</button></div><button class="btn ghost" id="d3Btn"'+tipAttr("3D dice","Turn the tumbling dice on or off. Off shows results instantly.")+'>3D dice '+(ui.d3?"on":"off")+'</button><button class="btn ghost" id="dtBtn"'+tipAttr("Dice tray","* Loose dice for a roll that is not on your sheet\n* Spells, skills and attacks roll without it")+'>Dice tray '+(ui.dt?"on":"off")+'</button><button class="btn ghost" id="undo">Undo</button><button class="btn ghost" id="logBtn">Log</button><button class="btn ghost" id="syBtn" data-sy="open" data-st="local"'+tipAttr("Your sheet","* Inside Claude, your phone and computer share this sheet\\n* Anywhere else it saves on this device\\n* Copy it as a backup, or paste one in")+'>Save</button><button class="btn ghost" id="ddbBtn"'+tipAttr("D&D Beyond","* What changed here since you last updated your page there\\n* Type it in after a session\\n* This sheet never changes anything on D&D Beyond")+'>D&D Beyond</button><div class="seg zoomc"'+tipAttr("Size","Make everything bigger or smaller. Keyboard: + and −")+'><button id="zDn" aria-label="Smaller">A−</button><button id="zV" aria-label="Reset size">100%</button><button id="zUp" aria-label="Bigger">A+</button></div></div>'}

/* ---------- the dice tray: tapping dice builds the roll, and only the Roll button throws it ---------- */
var POOLD=[4,6,8,10,12,20,100];
function poolN(p){return POOLD.reduce(function(a,n){return a+(p[n]||0)*(n===100?2:1)},0)}
function poolOn(){return poolN(ui.pool)>0}
function poolName(p,m){return POOLD.filter(function(n){return p[n]}).map(function(n){return (p[n]>1?p[n]:"")+"d"+n}).join(" + ")+(m?(m>0?" + ":" \u2212 ")+Math.abs(m):"")}
function poolAdd(n,by){if(document.body.classList.contains("decide"))return;var was=poolOn(),p=ui.pool,full=by>0&&poolN(p)+(n===100?2:1)>12;if(!full)p[n]=Math.max(0,(p[n]||0)+by);if(!poolOn())ui.pmod=ui.pbon=0;if(!was)idle();closeTray();drawPool(full)}
function poolClear(){ui.pool={};ui.pmod=0;ui.pbon=0;drawPool()}
function drawPool(full){var b=$("#pool"),p=ui.pool,m=ui.pmod,a=document.activeElement,k=a&&b.contains(a)?a.dataset.pool:null,one=p[20]===1&&ui.mode!=="n";
  [].forEach.call(document.querySelectorAll(".tray .die"),function(x){var c=p[x.dataset.die]||0,i=x.querySelector(".dcnt");i.hidden=!c;i.textContent=c||"";x.classList.toggle("on",!!c);x.setAttribute("aria-label","Add a d"+x.dataset.die+(c?", "+c+" picked":""))});
  b.hidden=!poolOn();if(b.hidden){b.innerHTML="";return}
  function step(k,lab,val,up,dn){return '<div class="pstep"><button data-pool="'+dn+'" aria-label="'+(k?"One d"+k+" less":"Bonus down")+'">\u2212</button><b>'+val+'</b><button data-pool="'+up+'" aria-label="'+(k?"One more d"+k:"Bonus up")+'">+</button>'+(lab?'<small>'+lab+'</small>':"")+'</div>'}
  b.innerHTML='<div class="pchips">'+POOLD.filter(function(n){return p[n]}).map(function(n){return step(n,"",p[n]+"d"+n,"+"+n,String(n))}).join("")+(m||ui.pbon?step(0,"Bonus",m<0?"\u2212"+(-m):"+"+m,"up","dn"):'<button class="btn" data-pool="bon">Add a bonus</button>')+(full?'<span class="pfull" role="status">12 dice at most</span>':"")+'</div><button class="poolx" data-pool="x" aria-label="Clear the dice">'+ic("x")+'</button>'+
    '<button class="btn hot" data-pool="go">'+ic("die")+'Roll '+(poolN(p)>4&&POOLD.filter(function(n){return p[n]}).length>2?"all of it":poolName(p,m))+(one?'<em class="rtag '+(ui.mode==="a"?"adv":"dis")+'">'+(ui.mode==="a"?"Adv":"Dis")+'</em>':"")+'</button>';
  if(k)kbTo('#pool [data-pool="'+k+'"]')}
function poolRoll(p,m){var dice=[],parts=[],tot=m,nat=0,solo=poolN(p)===1&&p[20]===1,adv=p[20]===1&&ui.mode!=="n",kinds=POOLD.filter(function(n){return p[n]});
  kinds.forEach(function(n){var rs=[],i,a,b,v;
    if(n===20&&adv){a=r(20);b=r(20);nat=ui.mode==="a"?Math.max(a,b):Math.min(a,b);dice.push({s:20,v:a},{s:20,v:b});tot+=nat;parts.push("d20 ["+a+", "+b+"] keep "+nat);return}
    for(i=0;i<p[n];i++){if(n===100){a=r(10);b=r(10);v=((a%10)*10+(b%10))||100;dice.push({s:10,v:a,tens:1},{s:10,v:b})}else{v=r(n);dice.push({s:n,v:v})}if(n===20)nat=v;rs.push(v);tot+=v}
    parts.push((p[n]>1?p[n]:"")+"d"+n+" ["+rs.join(", ")+"]")});
  var plain=!m&&!adv&&kinds.length===1&&p[kinds[0]]===1;
  show({icon:"die",title:poolName(p,m),total:tot,brk:plain?(kinds[0]===100?"Tens and ones":""):parts.join(" + ")+(m?(m>0?" + ":" \u2212 ")+Math.abs(m):""),note:adv?(ui.mode==="a"?"Advantage":"Disadvantage")+", set in the tray":"",cls:solo?(nat===20?"crit":nat===1?"fumble":""):"",actions:[{label:"Roll again",cls:"ghost pagain",keep:1,fn:function(){poolRoll(p,m)}}]},dice);save()}
/* ---------- reaction panel ---------- */
function rbSel(){var v=ui.rbs,x;if(v==="free"&&!(S.free.rebuke>0)||v&&v!=="free"&&left(v)<=0)v=null;if(!v){if(S.free.rebuke>0)return "free";for(x=1;x<=MAXSL;x++)if(left(x)>0)return x}return v||0}
function rbOpts(){var rb=byId("rebuke"),fo=S.free.rebuke>0,v=rbSel(),h='<button class="slotc mini'+(v==="free"?" on":"")+'" data-rb="free" aria-pressed="'+(v==="free")+'"'+(fo?"":" disabled")+'><b>'+ic("star5")+'Free</b><small>'+(fo?rb.dmg(1)+" fire":"used")+'</small></button>';
  for(var x=1;x<=MAXSL;x++)h+='<button class="slotc mini'+(x>1?" upc":"")+(v===x?" on":"")+'" data-rb="'+x+'" aria-pressed="'+(v===x)+'"'+(left(x)>0?"":" disabled")+'><b>'+rico("l"+x)+'Level '+x+'</b><small>'+rb.dmg(x)+' fire</small></button>';
  return h+'<button class="btn hot rbgo" data-rb="go"'+(v?"":" disabled")+'>'+ic("die")+(v?"Cast, roll "+rb.dmg(v==="free"?1:v):"No casts left")+'</button>'}
function skOf(n){return SKILLS.filter(function(k){return k[0]===n})[0]}
function acb(k,icon,name,sub,off,tip){return '<button class="acb" data-do="'+k+'"'+(off?" disabled":"")+(tip?tipAttr(name,tip):"")+'><span class="aci">'+icon+'</span><b>'+name+'</b><small>'+sub+'</small></button>'}
function panelHead(k){var N={A:"Action",BA:"Bonus Action",R:"Reaction",MV:"Movement"},on=k==="MV"?moveLeft()>0:S.turn[k],st=k==="MV"?moveLeft()+" of "+moveMax()+" ft left":!S.mine&&k!=="R"?"On your next turn":on?"Ready":"Used";
  return '<div class="rph"><b>'+(k==="MV"?hi("spd"):ic(k,k))+N[k]+'</b><span class="rst'+(on?" ok":"")+'">'+st+'</span>'+(k==="MV"?"":'<button class="btn ghost" '+(k==="R"?'data-react="toggle"':'data-do="tok:'+k+'"')+'>'+(on?"Mark used":"Mark ready")+'</button>')+'</div>'}
function openReact(k){ui.rk=k||"R";ui.rs=ui.rq=null;ui.rm=0;drawPanel();FX.burst(document.querySelector("#turn .tok."+ui.rk),{A:"#ff6a2b",BA:"#ffc24a",R:"#a48cff",MV:"#3fd0a2"}[ui.rk],14,3)}
function drawPanel(keep){var p=$("#rpop"),k=ui.rk,a=document.activeElement,fq=keep&&a&&p.contains(a)&&a.dataset.do?'[data-do="'+a.dataset.do+'"]':null,h=ui.rq?"":panelHead(k);p.setAttribute("aria-label",{A:"Action",BA:"Bonus Action",R:"Reactions",MV:"Movement"}[k]);
  if(ui.rq)h=askBody();else if(k==="R")h+=reactBody();else if(k==="A")h+=actionBody();else if(k==="BA")h+=bonusBody();else h+=moveBody();
  p.innerHTML=h;p.hidden=false;placePanel(!keep);if(keep){var f=ui.rq?p.querySelector('[data-do="go"]'):fq&&p.querySelector(fq);if(!f||f.disabled)f=p.querySelector(".acb:not([disabled])")||p.querySelector("button:not([disabled])");if(f&&(fq||ui.kbd))f.focus({preventScroll:true})}}
/* nothing in the guide happens on the first tap. It says what the thing does, and the button under it starts it, so nothing is rolled or spent by accident */
var ASKS=/^(dodge|dash|disengage|help|hide|sk:.+|ready:.+|inn|mk\d|potion|offhand|stand|drop|oa:.+)$/;
var DOWHY={dodge:"Put everything into not getting hit.",dash:"Run farther this turn.",disengage:"Back away without getting hit for it.",help:"Set up a friend.",hide:"Slip out of sight.",stand:"Get back on your feet.",drop:"Throw yourself flat.",inn:"Let the magic loose for a minute.",potion:"Heal yourself.",offhand:"One more quick stab.",ready:"Hold it for the right moment.",oa:"Strike while they leave your reach."};
function askOf(k){var a=k.split(":"),f=a[0],x=a[1],die=ic("die"),v=speedNow(),o={w:DOWHY[f]||"",c:"A",d:DOTIP[f]||"",i:DOIC[f]?dic(f):""};
  if(f==="dodge"||f==="dash"||f==="disengage"||f==="help"){o.n=o.g=f.charAt(0).toUpperCase()+f.slice(1);if(f==="dash")o.d+="\n* That is "+v.v+" ft more"}
  else if(f==="hide"){o.n="Hide";o.g=die+rollBtn("Stealth",skOf("Stealth")[2],"check","DEX","Stealth")}
  else if(f==="sk"){var q=skOf(x);o.n=x;o.i='<svg class="ic" viewBox="0 0 512 512"><path fill="currentColor" stroke="none" d="'+(SK_ICO[x]||"")+'"/></svg>';o.w=SKDESC[x];o.d="* Your DM sets the number to beat";o.g=die+rollBtn(x,q[2],"check",q[1],x)}
  else if(f==="ready"){var sp=byId(x),l=sp&&sp.lvl>0?selLvl(sp):0;o.n="Ready "+(sp?sp.short||sp.name:x==="move"?"a move":"something else");o.i=sp?ic(sp.id):x==="move"?hi("spd"):dic("utilize");o.g="Ready it";
    o.d="* Say what you are waiting for\n* When it happens, use your Reaction to do it"+(l?"\n* "+(l==="free"?"Uses your free cast":"Uses a level "+l+" slot")+" now":"")+(sp&&sp.lvl>=0?"\n* Needs Concentration until you let it go"+(S.conc?", so "+S.conc+" ends":""):"")}
  else if(f==="inn"){o.n="Innate Sorcery";o.i=ic("innate");o.c="BA";o.d=TIPS.inn[1];o.g=S.innate<1?"Turn it on, 2 points":"Turn it on"}
  else if(/^mk/.test(f)){var n=+f.slice(2);o.n="Make a level "+n+" slot";o.i=rico("l"+n);o.c="BA";o.w="Turn Sorcery Points into a spell slot.";o.d=TIPS[f][1];o.g="Spend "+MKCOST[n]+" points"}
  else if(f==="potion"){o.n="Drink a potion";o.c="BA";o.d="* You regain 2d4 + 2 HP";o.g=die+"Drink, roll 2d4 + 2"}
  else if(f==="offhand"){o.n="Off hand dagger";o.i=ic("swords");o.c="BA";o.d="* Only after the Attack action with a light weapon\n* 1d4 piercing on a hit";o.g=die+"Roll to hit "+sign(WPN.dagO[1])+rollTag("atk")}
  else if(f==="stand"){o.n="Stand up";o.c="MV";o.d="* Costs "+Math.floor(v.v/2)+" ft, half your Speed\n* Ends Prone";o.g="Stand up"}
  else if(f==="drop"){o.n="Drop Prone";o.c="MV";o.d="* Costs no movement\n* Attacks from within 5 ft have Advantage against you, ranged ones Disadvantage\n* Your own attacks have Disadvantage";o.g="Drop Prone"}
  else if(f==="oa"){var w=byId(x);o.n=x==="spear"?"Spear":"Unarmed Strike";o.i=ic(x);o.c="R";o.d="* An enemy you can see is leaving your reach\n* One attack, before it gets away";o.g=die+"Roll to hit "+sign(w.atk)+rollTag("atk")}
  return o}
function askBody(){var o=askOf(ui.rq),used=o.c!=="MV"&&(o.c==="R"||S.mine)&&!S.turn[o.c];
  return '<div class="ask"><div class="askh"><span class="aski">'+o.i+'</span><b>'+o.n+'</b><span class="askc'+(used?" no":"")+'">'+(o.c==="MV"?hi("spd"):ic(o.c,o.c))+{A:"Action",BA:"Bonus Action",R:"Reaction",MV:"Movement"}[o.c]+(used?", already used":"")+'</span></div>'+(o.w?'<p class="askw">'+o.w+'</p>':"")+'<div class="askd">'+fmtTip(o.d)+'</div><div class="askb"><button class="btn ghost" data-do="back">Back</button><button class="btn hot" data-do="go">'+o.g+'</button></div></div>'}
function actionBody(){var rs=ui.rs,h="",used=S.turn.A?"":" used";
  if(rs==="ready"){var L=SPELLS.filter(function(x){return x.time==="A"&&(x.lvl<0||(x.dmg&&canCast(x)))});
    return '<div class="acs"><button class="btn ghost" data-do="back">Back</button><span>A readied spell uses its slot now'+(S.conc?", and ends "+S.conc:" and needs Concentration")+'.</span></div><div class="acg three">'+L.map(function(x){var v=x.lvl>0?selLvl(x):0;return acb("ready:"+x.id,ic(x.id),x.short||x.name,x.lvl<0?"Attack":!x.lvl?"Cantrip":v==="free"?"Free":"Level "+v)}).join("")+acb("ready:move",hi("spd"),"Move","Up to "+speedNow().v+" ft")+acb("ready:other",dic("utilize"),"Other","Anything else")+'</div>'}
  if(rs)return '<div class="acs"><button class="btn ghost" data-do="back">Back</button><span>'+{search:"Search with",study:"Study with",influence:"Influence with"}[rs]+'</span></div><div class="acg'+used+'">'+SKSET[rs].map(function(n){var x=skOf(n);return acb("sk:"+n,'<svg class="ic" viewBox="0 0 512 512"><path fill="currentColor" stroke="none" d="'+(SK_ICO[n]||"")+'"/></svg>',n,sign(x[2])+rollTag("check",x[1],n))}).join("")+'</div>';
  var st=skOf("Stealth");
  var h0='<div class="acg'+used+'">'+acb("filter:A",dic("attack"),"Attack or cast","Your Action spells",0)+acb("dodge",dic("dodge"),"Dodge","Harder to hit",speedNow().v===0,DOTIP.dodge)+acb("dash",dic("dash"),"Dash","+"+speedNow().v+" ft",speedNow().v===0,DOTIP.dash)+acb("disengage",dic("disengage"),"Disengage","Leave safely",0,DOTIP.disengage)+acb("help",dic("help"),"Help","An ally gets Adv",0,DOTIP.help)+acb("hide",dic("hide"),"Hide","Stealth "+sign(st[2])+", DC 15"+rollTag("check","DEX","Stealth"),0,DOTIP.hide)+(ui.rm?"":'<button class="acb acm" data-do="more"><span class="aci">'+dic("utilize")+'</span><b>5 more</b><small>Ready, Search, Study, Influence, Utilize</small></button></div>');if(!ui.rm)return h0;return h0+acb("ready",dic("ready"),"Ready","Act on a trigger",0,DOTIP.ready)+acb("search",dic("search"),"Search","Wisdom check",0,DOTIP.search)+acb("study",dic("study"),"Study","Intelligence check",0,DOTIP.study)+acb("influence",dic("influence"),"Influence","Charisma check",0,DOTIP.influence)+acb("utilize",dic("utilize"),"Utilize","Use an item",0,DOTIP.utilize)+'</div>'}
function bonusBody(){var pq=itemQty("potion"),dg=itemQty("dagger");
  return '<div class="acg'+(S.turn.BA?"":" used")+'">'+acb("inn",ic("innate"),"Innate Sorcery",S.innateOn?"On, "+S.innRounds+" rounds left":S.innate<1&&innCan()?"2 points":S.innate+" of 2 left",S.innateOn||!innCan(),TIPS.inn[1])+SPELLS.filter(function(x){return x.time==="BA"}).map(function(x){return acb("tile:"+x.id,ic(x.id),x.name,x.lvl?(canCast(x)?"Level "+x.lvl:"No slots left"):"Cantrip",!canCast(x))}).join("")+
    Object.keys(SLOTS).filter(function(l){return l<6}).map(function(l){return acb("mk"+l,rico("l"+l),"Make a slot","Level "+l+", "+MKCOST[l]+" points",S.sp<MKCOST[l],TIPS["mk"+l][1])}).join("")+acb("potion",dic("potion"),"Drink a potion",pq?"2d4 + 2 HP, "+pq+" left":"None left",!pq,"* You regain 2d4 + 2 HP\n* A Bonus Action")+acb("offhand",ic("swords"),"Off hand dagger",dg>1?sign(WPN.dagO[1])+" to hit, 1d4":"Needs two daggers",dg<2,"* After the Attack action with a light weapon\n* "+sign(WPN.dagO[1])+" to hit, 1d4 piercing")+'</div>'}
function itemQty(k){return S.inv.reduce(function(a,it){return a+(it.k===k?it.q:0)},0)}
function moveBody(){var v=speedNow(),half=Math.floor(v.v/2),pr=S.conds.indexOf("Prone")>=0,le=moveLeft();
  return '<div class="mvs"><button class="btn" data-do="mv:-5"'+(S.mv<=0?" disabled":"")+' aria-label="5 ft back">−5</button><span class="mvn"><b>'+le+'</b><small>'+(v.stop.length?"ft, "+andList(v.stop):"ft left")+'</small></span><button class="btn" data-do="mv:5"'+(le<=0?" disabled":"")+' aria-label="Move 5 ft">Move 5 ft</button></div>'+
    '<div class="acg">'+(pr?acb("stand",dic("stand"),"Stand up",v.v?half+" ft":"Not at Speed 0",!v.v||le<half,"* Costs half your Speed\n* Ends Prone"):acb("drop",dic("drop"),"Drop Prone","0 ft",0,"* Costs no movement\n* Melee attacks against you have Advantage, ranged ones Disadvantage"))+acb("dash",dic("dash"),"Dash","Action, +"+v.v+" ft",v.v===0,DOTIP.dash)+'</div><small class="mvf">Climbing, swimming and crawling cost 1 extra ft per ft. Long jump '+ABC.STR[2]+' ft, high jump '+(3+ABC.STR[3])+' ft, half of that standing still.</small>'}
function doAct(k){var a=k.split(":"),f=a[0],x=a[1];
  if(f==="end"){mut(function(){if(x==="hid"){S.hid=0;S.conds=S.conds.filter(function(c){return c!=="Invisible"})}else if(x==="ready"){if(S.conc==="Readied "+S.ready.name)S.conc=null;S.ready=null}else if(x==="mage")S.mage=0;else delete S.act[x]},{shield:"Shield ended",mage:"Mage Armor ended",dodge:"Stopped dodging",dis:"Disengage ended",help:"Help ended",hid:"No longer hidden",ready:"Let the readied action go"}[x]);return}
  if(f==="tok"){mut(function(){if(!S.mine)turnOn();S.turn[x]=S.turn[x]?0:1;ui.flash["tok"+x]=1});drawPanel(1);return}
  if(f==="back"){var bk=ui.rq;ui.rq=null;if(!bk)ui.rs=null;drawPanel(1);if(bk&&ui.kbd)kbTo('#rpop [data-do="'+bk+'"]');return}
  if(k==="more"){ui.rm=1;drawPanel(1);if(ui.kbd)kbTo('#rpop [data-do="ready"]');return}
  if(k==="go"){if(!ui.rq||Date.now()-ui.askT<300)return;var rq=ui.rq;ui.rq=null;runAct(rq);return}
  if(ASKS.test(k)){ui.rq=k;ui.askT=Date.now();drawPanel(1);return}
  if(f==="search"||f==="study"||f==="influence"||k==="ready"){ui.rs=f;drawPanel(1);return}
  if(f==="filter"){closeReact();var fb=document.querySelector('#filters [data-f="'+x+'"]');if(fb)fb.click();var ho=$("#hot");if(ho&&ho.getBoundingClientRect().top>innerHeight*.6)ho.scrollIntoView({block:"start",behavior:RM?"auto":"smooth"});return}
  if(f==="utilize"){closeReact();setView("inv");return}
  if(f==="tile"){closeReact();ui.casting=null;ui.cur=x;renderHot();renderDetail(1);bringIntoView(document.querySelector("#detail .detail"));return}
  if(f==="mv"){mut(function(){if(!S.mine)turnOn();S.mv=Math.max(0,Math.min(moveMax(),S.mv+ +x))},null);drawPanel(1);return}
}
function runAct(k){var a=k.split(":"),f=a[0],x=a[1];
  if(f==="drop"){setCond("Prone",true);drawPanel(1);return}
  if(f==="oa"){closeReact();oppAttack(x);return}
  if(cant(function(){runAct(k)})){closeReact();return}
  if(f==="stand"){var c=Math.floor(speedNow().v/2);mut(function(){if(!S.mine)turnOn();S.mv+=c;S.conds=S.conds.filter(function(n){return n!=="Prone"})},"Stood up, "+c+" ft");drawPanel(1);return}
  closeReact();
  if(f==="inn")innOn();
  else if(/^mk\d$/.test(f))makeSlot(+f.slice(2),$("#turn"));
  else if(f==="potion"||f==="offhand"){var it=-1;S.inv.forEach(function(q,i){if(q.k===(f==="potion"?"potion":"dagger")&&q.q>0)it=i});if(it>=0)iuRun(f==="potion"?"p:me":"w:dagO",it)}
  else if(f==="dodge"){mut(function(){useTok("A");S.act.dodge=1},"Dodge")}
  else if(f==="dash"){mut(function(){useTok("A");S.dash++},"Dash, "+speedNow().v+" ft more")}
  else if(f==="disengage"){mut(function(){useTok("A");S.act.dis=1},"Disengage")}
  else if(f==="help"){mut(function(){useTok("A");S.act.help=1},"Help")}
  else if(f==="hide"){mut(function(){useTok("A")},"Hide");var st=skOf("Stealth");d20("Hide",st[2],{kind:"check",ab:"DEX",sk:"Stealth",col:"#a48cff",resolve:function(tot){return tot>=15?{verdict:"held",vlabel:"Hidden",vsub:"DC "+tot+" to find you",note:"You are Invisible until you attack, make a loud sound or speak a spell.",onReveal:function(){mut(function(){S.hid=tot;if(S.conds.indexOf("Invisible")<0)S.conds.push("Invisible")},"Hidden, DC "+tot+" to find you",1)}}:{verdict:"lost",vlabel:"Seen",vsub:tot+" vs DC 15",note:"Not hidden."}}})}
  else if(f==="sk"){var q=skOf(x);mut(function(){useTok("A")},{search:"Search",study:"Study",influence:"Influence"}[ui.rs]+" with "+x);d20(x,q[2],{kind:"check",ab:q[1],sk:x,col:"#ffc24a"})}
  else if(f==="ready"){var sp=byId(x),v=sp&&sp.lvl>0?selLvl(sp):null,nm=sp?sp.name:x==="move"?"Move":"Something else";
    mut(function(){useTok("A");if(v){if(v==="free")S.free[sp.free]--;else{S.used[v]++;S.slotT=S.slotT||sp.name;ui.flash["slot"+v]=1}}if(sp&&sp.lvl>=0){S.conc="Readied "+sp.name;S.concLeft=null;S.concMax=null}S.ready={id:sp?x:"",name:nm,lvl:v==="free"?sp.lvl:v||0}},"Ready: "+nm);if(sp&&sp.lvl>=0&&QUIET.indexOf(x)<0)unhide("you spoke a spell")}
  if(k!=="hide"&&f!=="sk")FX.burst(document.querySelector("#turn .tok.A"),"#ff6a2b",14,3)}
function fireReady(){if(!S.ready||cant(fireReady))return;var R=S.ready,sp=R.id&&byId(R.id);closeReact();mut(function(){useTok("R");if(S.conc==="Readied "+R.name)S.conc=null;S.ready=null},"Readied action: "+R.name);
  if(!sp){show({title:"Readied action",total:"✦",brk:R.name==="Move"?"Move up to "+speedNow().v+" ft now.":"Do it now.",col:"#a48cff"});return}
  ui.cl={id:sp.id,l:R.lvl||sp.lvl};ui.pend=null;ui.cur=sp.id;ui.casting=null;renderHot();renderDetail(1);castFX(sp,elOf(sp,null));if(sp.atk!=null){attack(sp,null);unhide("you attacked")}else damage(sp)}
function reactBody(){var rb=byId("rebuke"),h="",R=S.ready,rs=R&&R.id&&byId(R.id);
  if(R)h+='<div class="rcard" style="--c:#a48cff"><div class="rci">'+(rs?artFor(rs,1):dic("ready"))+'</div><div class="rcb"><b>Ready: '+R.name+'</b><small>When your trigger happens, before your next turn.</small><div class="rbtns"><button class="btn hot" data-do="fire">Do it now</button></div></div></div>';
  h+='<div class="rcard" style="--c:'+ELEM.fire+'"><div class="rci">'+ART.art("rebuke",1,null,"a-flick")+'</div><div class="rcb"><b>Hellish Rebuke</b><small>When a creature you can see within 60 ft damages you. DEX save DC '+DC+', half on a success.</small><div class="rbtns">';
  h+=rbOpts();
  h+='</div></div></div>';
  var rx=SPELLS.filter(function(x){return x.time==="R"&&x.id!=="rebuke"});if(rx.length)h+='<div class="acg rx">'+rx.map(function(x){return acb("tile:"+x.id,ic(x.id),x.name,canCast(x)?"Level "+x.lvl:"No slots left",!canCast(x),x.sum)}).join("")+'</div>';
  h+='<div class="rcard" style="--c:#9fb2c4"><div class="rci">'+ART.art("spear",1,null,"a-swing")+'</div><div class="rcb"><b>Opportunity attack</b><small>When an enemy you can see leaves your reach.</small><div class="rbtns"><button class="btn" data-do="oa:spear">'+ic("spear")+'Spear</button><button class="btn" data-do="oa:unarmed">'+ic("unarmed")+'Unarmed</button></div></div></div>';
  return h}
function placePanel(anim){var p=$("#rpop"),b=(document.querySelector("#turn .tok."+ui.rk)||$("#rtok")).getBoundingClientRect(),w=p.getBoundingClientRect().width;p.style.left=(Math.max(8,Math.min(innerWidth-w-8,b.left))/Z())+"px";p.style.maxHeight="";p.classList.remove("tall");var tr=document.querySelector(".tray"),vt=$("#vitals"),lo=(tr?tr.getBoundingClientRect().top:innerHeight)-10,hi=Math.max(8,vt&&document.body.classList.contains("vit")?vt.getBoundingClientRect().bottom+8:8),ph=p.getBoundingClientRect().height,y=Math.max(hi,Math.min(b.bottom+8,lo-ph));if(ph>lo-hi){p.classList.add("tall");p.style.maxHeight=((lo-hi)/Z())+"px"}
  p.style.top=(y/Z())+"px";if(anim){p.classList.remove("in");void p.offsetWidth;p.classList.add("in")}}
function closeReact(){$("#rpop").hidden=true}
function oppAttack(id){if(cant(function(){oppAttack(id)}))return;var sp=byId(id);mut(function(){useTok("R")},"Opportunity attack with "+sp.name);ui.cur=sp.id;attack(sp,null)}
/* ---------- Damage: type the damage once, and everything it sets off is handled in one place ---------- */
/* the veil dims everything but what is open. Cards live deep in the page, so it is one sheet over the top with holes cut for them */
var VEIL=document.createElement("div"),veilK="",veilOn=0,veilTo=0;VEIL.id="veil";VEIL.setAttribute("aria-hidden","true");document.body.appendChild(VEIL);
function veilHoles(){var held=ui.held||(tipPin&&(tipPin.closest("[data-tip]")||tipPin));if(held&&held.isConnected&&!tipEl.hidden)return {z:69,e:[held]};
  if(!$("#rpop").hidden)return {z:57,e:[]};if(ui.hit||$("#logd").classList.contains("open"))return {z:57,e:[]};if(!$("#overlay").hidden||document.body.classList.contains("decide"))return null;
  var L=[].filter.call(document.querySelectorAll("#detail .detail,#invd .idc,#abil .pop,#skl .pop,.hpp"),function(e){var r=e.getBoundingClientRect();return r.width>40&&r.height>40&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(e).visibility!=="hidden"});
  /* what he picked stays lit beside its card, unless the card sits over it: two holes that overlap would cancel out */
  var C=L.map(function(e){return e.getBoundingClientRect()});
  if(!L.length&&rollOpen()&&!$("#result").classList.contains("rolling")&&!poolOn())return {z:57,e:[]};
  return L.length?{z:56,e:L.concat([].filter.call(document.querySelectorAll(".tile.sel,#inv .it.sel,#inv .eslot.sel,#inv .lrow.sel"),function(e){var r=e.getBoundingClientRect();return C.every(function(c){return r.right<=c.left||r.left>=c.right||r.bottom<=c.top||r.top>=c.bottom})}))}:null}
function veilTick(){var v=veilHoles(),k="";if(v){k="M0 0H"+innerWidth+"V"+innerHeight+"H0Z";var hd=v.z===56?headEnd():0;v.e.forEach(function(e){var r=e.getBoundingClientRect(),x=Math.round(r.left),y=Math.round(Math.max(hd,r.top)),w=Math.round(r.width),h=Math.round(r.bottom)-y,q=6;if(w<4||h<4)return;k+="M"+(x+q)+" "+y+"h"+(w-2*q)+"q"+q+" 0 "+q+" "+q+"v"+(h-2*q)+"q0 "+q+" -"+q+" "+q+"h-"+(w-2*q)+"q-"+q+" 0 -"+q+" -"+q+"v-"+(h-2*q)+"q0 -"+q+" "+q+" -"+q+"z"});
    if(k!==veilK){VEIL.style.clipPath='path(evenodd,"'+k+'")';VEIL.style.zIndex=v.z}}
  if(!!v!==VEIL.classList.contains("on"))VEIL.classList.toggle("on",!!v);if(k)veilK=k;
  /* it follows the open card while there is one, and sleeps the rest of the time */
  if(v||performance.now()<veilTo)requestAnimationFrame(veilTick);else veilOn=0}
function veilGo(){veilTo=performance.now()+400;if(!veilOn){veilOn=1;requestAnimationFrame(veilTick)}}
["click","keydown","keyup","pointerup","pointercancel","focusin"].forEach(function(n){document.addEventListener(n,veilGo,true)});veilGo();
document.addEventListener("click",function(e){var b=e.target.closest("#fold");if(!b)return;ui.fold=!ui.fold;b.setAttribute("aria-expanded",ui.fold);measure()});
var HITP=$("#hitp"),hitFrom=null;
function openHit(from){if($("#hitfx"))return;closeReact();closeTray();if(ui.hpOpen)hpPanel(false);tipHide();hitFrom=from;ui.hit={n:"",t:null,h:false,r:null,save:null,st:"pad"};showHit()}
/* the Hit Points wheel already has the number, so it opens on the type */
function hitWith(n,t){if(n<1)return;openHit($("#hud2 .hitb"));if(!ui.hit)return;ui.hit.n=String(Math.min(999,n));hitType(t||null);ui.hit.st="type";showHit()}
function hitType(t){var H=ui.hit;H.t=t;H.h=t!=null&&resists(t)}
function showHit(){drawHit();HITP.hidden=false;placeHit();HITP.classList.remove("in");void HITP.offsetWidth;HITP.classList.add("in");var f=ui.hit.st==="type"?HITP.querySelector(".hty.on")||HITP.querySelector(".hty"):ui.hit.st!=="pad"&&HITP.querySelector(".btn.hot");(f||HITP).focus({preventScroll:true})}
function closeHit(back){var H=ui.hit;if(!H)return;if(H.st==="play"){H.end();return}ui.hit=null;HITP.hidden=true;HITP.innerHTML="";
  /* a save he still owes stays on a card, so closing the window never skips it */
  if(H.st==="conc"&&!H.save&&S.conc===H.r.conc)concAsk(H.r);
  if(back&&hitFrom&&hitFrom.isConnected)hitFrom.focus({preventScroll:true})}
function concAsk(x){show({title:"Concentration check",total:"DC "+x.dc,brk:"CON save to hold "+x.conc+".",actions:[{label:"Roll CON save "+sign(ABC.CON[4]),cls:"hot",keep:1,fn:function(){concSave(x.conc,x.dc)}}]})}
/* the hit lands first, big and alone. It stays until he presses Continue */
function playHit(x,then){var d=document.createElement("div"),pc=function(v){return Math.max(0,Math.min(100,v/MAXHP*100))+"%"},go=function(){if(!d.isConnected)return;d.remove();then()};
  d.id="hitfx";d.setAttribute("role","status");d.style.setProperty("--e",x.type?DCOL(x.type):"#ff8d95");d.innerHTML='<canvas class="hxc" aria-hidden="true"></canvas><div class="hxh"></div><b class="hxn">'+(x.n?"\u2212"+x.n:x.dying||x.dead?"Hit":"0")+'</b>'+(x.type?'<b class="hxk">'+ic("e_"+x.type)+cap(x.type)+'</b>':"")+(x.half?'<span class="hxr">'+hi("ac")+x.raw+' halved</span>':"")+'<div class="hxb"><i style="width:'+pc(x.was)+'"></i></div><span class="hxt">'+(x.temp?x.temp+" temporary, ":"")+x.hp+" of "+MAXHP+' HP</span><div class="hxa"><button class="btn" data-hx="undo">Undo</button><button class="btn hot" data-hx="go">Continue</button></div>';
  document.body.appendChild(d);var cv=d.querySelector("canvas"),art,t0=0,
    fit=function(){var b=d.querySelector(".hxh").getBoundingClientRect(),z=Z();art=HITART(cv,x.type,(b.left+b.width/2)/z,(b.top+b.height/2)/z,b.height/z,x.n/MAXHP*1.6)},
    step=function(t){if(!cv.isConnected)return;t0=t0||t;var s=(t-t0)/1000;art.draw(s);d.dataset.at=Math.min(s,art.end).toFixed(2);if(s<art.end)requestAnimationFrame(step);else d.dataset.done=1},
    again=function(){if(!cv.isConnected){removeEventListener("resize",again);return}fit();if(d.dataset.done)art.draw(9)};
  fit();d.style.setProperty("--hit",art.hit+"s");addEventListener("resize",again);if(RM){art.draw(9);d.dataset.done=1}else requestAnimationFrame(step);
  void d.offsetWidth;d.classList.add("go");d.querySelector(".hxb i").style.width=pc(x.hp);d.onclick=function(e){var b=e.target.closest("[data-hx]");if(!b)return;e.stopPropagation();if(b.dataset.hx==="go")go();else{d.remove();hitDo("undo")}};d.querySelector("[data-hx=go]").focus({preventScroll:true});return go}
function canReact(){if(S.hp<=0||which(INCAP).length||!S.turn.R||conds().indexOf("Blinded")>=0)return false;return canCast(byId("rebuke"))}
function hitNext(){veilGo();var H=ui.hit,x=H&&H.r;if(!H)return;
  if(x.dead||x.dying||x.down)H.st="down";else if(x.dc&&!H.save&&S.conc===x.conc)H.st="conc";else if(canReact())H.st="react";
  else{ui.hit=null;HITP.hidden=true;HITP.innerHTML="";if(hitFrom&&hitFrom.isConnected)hitFrom.focus({preventScroll:true});return}
  showHit()}
function placeHit(){if(HITP.hidden)return;if(phoneOn()){HITP.style.left=HITP.style.top="";return}var z=Z(),b=(hitFrom&&hitFrom.isConnected?hitFrom:$("#orb")).getBoundingClientRect(),p=HITP.getBoundingClientRect(),tr=document.querySelector(".tray"),lo=(tr?tr.getBoundingClientRect().top:innerHeight)-8;
  HITP.style.left=Math.max(8,Math.min(innerWidth-p.width-8,b.left))/z+"px";HITP.style.top=Math.max(8,Math.min(b.bottom+8,lo-p.height))/z+"px"}
addEventListener("resize",placeHit);
function hpAfter(d){var t0=Math.min(S.temp,d);return "HP "+Math.max(0,S.hp-(d-t0))+(S.temp>t0?" and "+(S.temp-t0)+" temp":"")}
function hitBtn(k,cls,icon,big,small,off){return '<button class="hgo '+cls+'" data-hit="'+k+'"'+(off?" disabled":"")+'><span class="hci">'+hi(icon)+'</span><b>'+big+'</b><small>'+small+'</small></button>'}
function hitRow(cls,icon,a,b,act){return '<div class="hrw '+cls+'"><span class="hci">'+icon+'</span><span class="hrt"><b>'+a+'</b>'+(b?'<small>'+b+'</small>':'')+'</span>'+(act||"")+'</div>'}
function drawHit(){var H=ui.hit;if(!H)return;var a=document.activeElement,k=a&&HITP.contains(a)?(a.dataset.rb?'[data-rb="'+a.dataset.rb+'"]':a.dataset.hk!=null?'[data-hk="'+a.dataset.hk+'"]':a.dataset.hit?'[data-hit="'+a.dataset.hit+'"]':a.dataset.ht!=null?'[data-ht="'+a.dataset.ht+'"]':"self"):null,n=+H.n||0,h='<div class="poph"><b>'+(H.st==="type"?"Damage Type":"Damage")+'</b><button class="popx" data-hit="x" aria-label="Close">'+ic("x")+'</button></div>',x=H.r;
  if(H.st==="pad"){h+='<div class="hitn'+(n?"":" zero")+'" aria-live="polite"><b>'+(H.n||"0")+'</b><span>damage</span></div><div class="hitpad">'+[1,2,3,4,5,6,7,8,9,"c",0,"b"].map(function(q){return '<button data-hk="'+q+'"'+(q==="c"?' aria-label="Clear">C':q==="b"?' aria-label="Delete the last number"><svg class="ic" viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7zM12 9.5l5 5M17 9.5l-5 5"/></svg>':">"+q)+'</button>'}).join("")+'</div><div class="hitend one"><button class="btn hot" data-hit="type"'+(n||S.hp<=0?"":" disabled")+'>Continue</button></div>'}
  else if(H.st==="type"){var hf=Math.floor(n/2),got=H.h?hf:n,all=allHalf(),dn=S.hp<=0,ok=H.t!=null;
    h+='<div class="hsum"><span><b>'+n+' damage</b></span><button class="btn" data-hit="back">Change</button></div><div class="htys" role="group" aria-label="Damage type">'+DTYPES.concat("").map(function(t){return '<button class="hty'+(H.t===t?" on":"")+(t?"":" none")+'" data-ht="'+t+'" aria-pressed="'+(H.t===t)+'" style="--e:'+(t?DCOL(t):"#d9bf94")+'">'+(t?ic("e_"+t):"")+'<span>'+(t?cap(t):"No type")+'</span>'+(t&&resists(t)?'<em>Half</em>':"")+'</button>'}).join("")+'</div>'+
      '<button class="hres'+(H.h?" on":"")+'" data-hit="res" aria-pressed="'+H.h+'"'+(ok&&!all?"":" disabled")+tipAttr("Resistance","Half damage, rounded down. It turns on by itself for "+CHAR.resist.join(" and ")+".\n* Turn it on when a spell or an item gives you Resistance\n* Petrified gives you Resistance to all damage")+'>'+hi("ac")+'<b>Resistance</b><i>'+(H.h?all?"Petrified":"Half":"Off")+'</i></button><div class="hitgo">';
    if(dn)h+=hitBtn("f1","dmg","dmg","Hit","1 failed save",!ok||S.death.f>=3)+hitBtn("f2","dmg","dmg","Critical","2 failed saves",!ok||S.death.f>=3)+'<small class="hnote">A hit from within 5 ft is critical while you are down.</small>';
    else h+=hitBtn("dmg","dmg","dmg",ok?"Take "+got+(H.t?" "+H.t:""):"Take it",ok?(H.h?n+" halved, ":"")+hpAfter(got):"Pick a type",!ok);
    h+='</div>'}
  else{var tu=x.tempWas-x.temp,mine=hist[hist.length-1]===x.h||H.save,st=H.st,v=H.save,kept=v&&(v.ok||S.conc===x.conc);
    h='<div class="hsum"><span>'+hi("dmg")+'<b>'+(x.dying&&!x.n?"Hit while down":"Took "+x.n+(x.type?" "+x.type:""))+'</b>'+(x.dying||x.dead?"":"HP "+x.was+" \u2192 "+x.hp+(tu?", "+tu+" off temporary":""))+'</span>'+(hist[hist.length-1]===x.h?'<button class="btn" data-hit="undo">Undo</button>':"")+'</div><div class="hits">';
    if(st==="down"){if(x.dead)h+=hitRow("bad",hi("c_Unconscious"),"Tlecatl dies","The damage past 0 HP was "+MAXHP+" or more. Talk to your DM.");
      else if(x.dying)h+=hitRow("bad",hi("c_Unconscious"),"Failed saves "+S.death.f+" of 3",S.death.f>=3?"Tlecatl is dead. Talk to your DM.":"Successes "+S.death.s+" of 3");
      else h+=hitRow("bad",hi("c_Unconscious"),"Down at 0 HP","Unconscious and Prone. Roll a death save at the start of each turn."+(x.conc?" "+x.conc+" ended.":""))}
    if(v)h+=hitRow(kept?"good":"bad",ic("ring"),x.conc+(kept?" holds":" ends"),v.tot+" vs DC "+x.dc);
    if(st==="conc"&&!v)h+='<div class="hask"><h3>Concentration</h3><p>'+x.conc+', CON save DC '+x.dc+'</p></div></div><div class="hitend one"><button class="btn hot" data-hit="save"'+(H.busy?" disabled":"")+'>'+ic("die")+(H.busy?"Rolling":"Roll "+sign(ABC.CON[4])+rollTag("save","CON"))+'</button></div>';
    else if(st==="react")h+='<div class="hask"><h3>Reaction</h3><div class="hreb"><span class="rci">'+ART.art("rebuke",1,null,"a-flick")+'</span><span><b>Hellish Rebuke</b><small>If you can see who hit you, within 60 ft. DEX save DC '+DC+', half on a success.</small></span></div><div class="rbtns">'+rbOpts()+'</div></div></div><div class="hitend one"><button class="btn" data-hit="x">Skip</button></div>';
    else h+='</div><div class="hitend'+(st==="down"&&!x.dead&&S.death.f<3?"":" one")+'">'+(st==="down"&&!x.dead&&S.death.f<3?'<button class="btn" data-hit="again">Another hit</button>':"")+'<button class="btn hot" data-hit="'+(st==="res"?"next":"x")+'">'+(st==="res"?"Continue":"Done")+'</button></div>'}
  HITP.innerHTML=h;if(k){var f=k!=="self"&&HITP.querySelector(k);(f&&!f.disabled?f:HITP).focus({preventScroll:true})}if(!HITP.hidden)placeHit()}
function hitKey(q){var H=ui.hit;if(!H||H.st!=="pad")return;H.n=q==="c"?"":q==="b"?H.n.slice(0,-1):(H.n+q).replace(/^0+/,"").slice(0,3);drawHit()}
function hitDo(k){var H=ui.hit,n=+H.n||0,o=null;if(!H)return;
  if(k==="x"){closeHit(true);return}
  if(k==="next"){hitNext();return}
  if(k==="type"){if(!n&&S.hp>0)return;H.st="type";showHit();return}
  if(k==="back"){H.st="pad";showHit();return}
  if(k==="res"){H.h=!H.h;drawHit();return}
  if(k==="again"){H.n="";H.t=null;H.h=false;H.r=H.save=null;H.st="pad";drawHit();HITP.focus({preventScroll:true});return}
  if(k==="undo"){if(hist[hist.length-1]===H.r.h){undo();idle();H.r=H.save=null;H.st="type";showHit()}return}
  if(k==="save"){if(H.busy)return;H.busy=1;var x=H.r;drawHit();concSave(x.conc,x.dc,function(ok,tot){if(ui.hit!==H)return;H.busy=0;H.save={ok:ok,tot:tot};H.st="res";drawHit()});return}
  if(k==="f1"||k==="f2")o={fail:+k.slice(1)};else if(k==="dmg")o={};
  if(!o||H.st!=="type"||H.t==null||(!n&&!o.fail))return;o.type=H.t;o.half=H.h;H.save=null;H.st="play";H.r=takeHit(n,o);HITP.hidden=true;HITP.innerHTML="";H.end=playHit(H.r,function(){if(ui.hit===H)hitNext()})}
HITP.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||b.disabled)return;if(b.dataset.hk!=null){e.stopPropagation();hitKey(b.dataset.hk)}else if(b.dataset.ht!=null){e.stopPropagation();hitType(b.dataset.ht);drawHit();if(e.detail===0)kbTo("#hitp .hgo")}else if(b.dataset.hit){e.stopPropagation();hitDo(b.dataset.hit)}});
document.addEventListener("keydown",function(e){var H=ui.hit;if(H&&H.st==="play"&&e.key==="Enter"&&!e.target.closest("#hitfx button")){e.preventDefault();H.end();return}if(!H||H.st!=="pad"||e.ctrlKey||e.metaKey||e.altKey||document.body.classList.contains("decide"))return;if(e.key>="0"&&e.key<="9"){e.preventDefault();hitKey(e.key)}else if(e.key==="Backspace"){e.preventDefault();hitKey("b")}
  else if(e.key==="Enter"&&e.target===HITP){e.preventDefault();hitDo("type")}});
/* ---------- a tap outside a window closes it, and does nothing else (he asked on December 27, 2026) ---------- */
/* the window on top: what counts as inside it, and how it closes. Null when nothing is open. The Empower choice and the big sheets look after themselves */
function popTop(){var res=rollOpen(),R=$("#result");if(document.body.classList.contains("decide")||!$("#overlay").hidden)return null;
  if((ui.held||tipPin)&&!tipEl.hidden)return ["#tip",function(){ui.held=null;tipHide()}];
  if($("#hitfx"))return ["#hitfx",function(){}];
  if($("#logd").classList.contains("open"))return ["#logd",closeLog];
  if(document.querySelector(".tray.open"))return [".tray",closeTray];
  if(res&&R.classList.contains("rolling"))return ["#floatres",function(){}];
  if(ui.hit)return ["#hitp,#floatres",function(){if(res)idle();else closeHit(true)}];
  if(!$("#rpop").hidden)return ["#rpop,#floatres",closeReact];
  if(ui.hpOpen)return ["#hud2 .hpp,#floatres",function(){hpPanel(false)}];
  var hold=res&&!!R.querySelector(".acts button:not(.cundo,.pagain)"),off=function(){if(res&&!hold)idle()};
  if(ui.invSel!=null||ui.slotSel)return ["#invd .idc,#floatres,#inv .sel",function(){off();invShut()}];
  if(ui.abSel||ui.skSel)return ["#abil .pop,#skl .pop,.skinfo,#floatres",function(){off();ui.abSel=ui.skSel=null;renderAbil();renderSkills()}];
  if(ui.cur)return ["#detail .detail,#floatres,.tile.sel",function(){off();closeDetail()}];
  /* the dice belong to the roll, so the next throw can be picked while the last one shows */
  return res?["#floatres,.tray [data-die],.tray [data-m],#pool",idle]:null}
(function(){var out=0,t=0;
  window.addEventListener("pointerdown",function(e){clearTimeout(t);out=0;var p=popTop();if(!p||e.target.closest(p[0]))return;out=1;ui.touch=e.pointerType==="touch";e.stopImmediatePropagation()},true);
  ["mousedown","mouseup","pointerup","dblclick"].forEach(function(n){window.addEventListener(n,function(e){if(!out)return;e.stopImmediatePropagation();if(n==="mousedown")e.preventDefault();if(n==="pointerup")t=setTimeout(function(){out=0},600)},true)});
  window.addEventListener("pointercancel",function(){out=0},true);
  window.addEventListener("click",function(e){if(!out||e.detail===0)return;out=0;e.preventDefault();e.stopImmediatePropagation();var p=popTop();if(p)p[1]();veilGo()},true)})();
var invFrom=null;
function invShut(kb){var i=ui.invSel,sl=ui.slotSel,w=i!=null&&S.inv[i]&&S.inv[i].g==="worn"?S.inv[i].s:sl;ui.invSel=null;ui.slotSel=null;ui.invUse=null;renderInv();if(!kb)return;var e=(invFrom&&document.querySelector("#inv ."+invFrom+'[data-pick="'+i+'"]'))||(w&&document.querySelector('#inv .eslot[data-slot="'+w+'"]'))||document.querySelector('#inv .igrid .it[data-it="'+i+'"]');if(e)e.focus({preventScroll:true})}


function closeDetail(){if(!ui.cur)return;var c=document.querySelector(".detail");ui.cur=null;ui.casting=null;Array.prototype.forEach.call(document.querySelectorAll(".tile.sel"),function(x){x.classList.remove("sel")});
  if(c&&!RM){c.classList.add("closing");setTimeout(renderDetail,180)}else renderDetail()}

/* ---------- game menu ---------- */
var VIEWS=[["checks","Abilities",function(){return ic("cha")}],["combat","Battle",function(){return ic("swords")}],["inv","Inventory",function(){return bagIcon()}],["traits","Traits",function(){return ic("book")}]];
function vIdx(v){for(var i=0;i<VIEWS.length;i++)if(VIEWS[i][0]===v)return i;return 0}
/* HUD2 START */
/* header emblems: game-icons.net (Lorc, Skoll, Delapouite and others), CC BY 3.0, see CREDITS.md */
//@data header_icons
//@data hit_art
HUD_IC.c_Petrified="M150 90L262 60L250 200L110 230ZM282 62L392 112L420 250L270 204ZM102 252L246 219L236 446L90 402ZM268 224L424 272L410 422L256 446Z";
HUD_IC.c_Unconscious="M50 230H260V276L128 416H260V466H44V420L178 280H50ZM282 120H424V158L338 262H424V302H278V264L364 160H282ZM404 24H494V52L442 106H494V134H400V106L452 52H404Z";
HUD_IC.c_Exhaustion="M104 44H408V94H104ZM104 418H408V468H104ZM138 108H374L278 256L374 404H138L234 256ZM182 132L256 246L330 132Z";
function hi(k){return '<svg class="hi" viewBox="0 0 512 512" aria-hidden="true"><path fill="currentColor" d="'+HUD_IC[k]+'"/></svg>'}
var CONDTIP={Blinded:"You can't see, and you fail any check that needs sight.\n* Your attacks | Disadvantage\n* Attacks against you | Advantage",Charmed:"You can't attack the charmer or target them with anything harmful. The charmer has Advantage on social checks with you.",Deafened:"You can't hear, and you fail any check that needs hearing.",Frightened:"This applies while you can see what scares you. You can't willingly move closer to it.\n* Your attacks | Disadvantage\n* Your checks | Disadvantage",Grappled:"The grappler can drag you along.\n* Speed | 0\n* Attacks on anyone else | Disadvantage",Incapacitated:"You can't take actions, Bonus Actions or Reactions, and you can't speak.\n* Concentration | Ends\n* Initiative | Disadvantage",Invisible:"You can't be seen without magic or a special sense.\n* Your attacks | Advantage\n* Attacks against you | Disadvantage\n* Initiative | Advantage",Paralyzed:"You are Incapacitated, so no actions and no Concentration.\n* Speed | 0\n* STR and DEX saves | Fail\n* Attacks against you | Advantage\n* Hits from within 5 ft | Critical",Petrified:"You are turned to stone and Incapacitated, so no actions and no Concentration. You can't be Poisoned.\n* Speed | 0\n* All damage | Halved\n* STR and DEX saves | Fail\n* Attacks against you | Advantage",Poisoned:"Saves are not affected.\n* Your attacks | Disadvantage\n* Your checks | Disadvantage",Prone:"You can only crawl, or spend half your Speed to stand up.\n* Your attacks | Disadvantage\n* Attacks from within 5 ft | Advantage\n* Attacks from farther | Disadvantage",Restrained:"You are held in place.\n* Speed | 0\n* Your attacks | Disadvantage\n* DEX saves | Disadvantage\n* Attacks against you | Advantage",Stunned:"You are Incapacitated, so no actions and no Concentration.\n* STR and DEX saves | Fail\n* Attacks against you | Advantage",Unconscious:"You are Incapacitated and Prone, and you drop what you hold. Any healing at 0 HP wakes you up, still Prone.\n* Speed | 0\n* STR and DEX saves | Fail\n* Attacks against you | Advantage\n* Hits from within 5 ft | Critical"};
function condChip(c){return '<span class="cchip" tabindex="0"'+tipAttr(c,CONDTIP[c]||"")+'>'+(HUD_IC["c_"+c]?'<span class="cci">'+hi("c_"+c)+'</span>':'')+c+'</span>'}
function condChips(){return conds().map(condChip).join("")+(S.exh?'<span class="cchip" tabindex="0"'+tipAttr("Exhaustion "+S.exh,EXHTIP())+'><span class="cci">'+hi("c_Exhaustion")+'</span>Exhaustion '+S.exh+'</span>':"")}
function EXHTIP(){return "Each level makes every d20 roll and your Speed worse. A Long Rest takes away one level. Level 6 is death.\n* Every d20 | \u2212"+2*S.exh+"\n* Speed | \u2212"+5*S.exh+" ft"}
var H2N=null;
function hud2Build(){var hud=document.querySelector("section.hud");if(!hud)return;
  if(!H2N){H2N={orb:$("#orb"),id:hud.querySelector(".idrow>div"),rest:hud.querySelector(".rests"),ctl:hud.querySelector(".hpctl"),death:$("#death"),idrow:hud.querySelector(".idrow"),hudR:hud.querySelector(".hudR"),stats:$("#stats")};
    [["shortRest","short"],["longRest","long"]].forEach(function(r){var b=$("#"+r[0]);if(b&&!b.querySelector(".hri")){var sp=document.createElement("span");sp.className="hri";sp.innerHTML=hi(r[1]);b.insertBefore(sp,b.firstChild)}});
    [['[data-hp="dmg"]',"dmg","Damage","Type an amount, then tap to take that much damage. Temporary HP soaks it first."],['[data-hp="fire"]',"fire",null,null],['[data-hp="heal"]',"heal","Heal","Type an amount, then tap to heal that much, up to your maximum."],['[data-hp="temp"]',"temp",null,null],["#condBtn","cond","Conditions","Mark conditions affecting you, like Poisoned or Prone. Active ones show beside your hit points."]].forEach(function(r){var b=H2N.ctl.querySelector(r[0]);if(!b||b.querySelector(".hci"))return;var sp=document.createElement("span");sp.className="hci";sp.innerHTML=hi(r[1]);b.insertBefore(sp,b.firstChild);if(r[2]&&!b.dataset.tip){b.dataset.tt=r[2];b.dataset.tip=r[3]}});
    [].forEach.call(H2N.id.querySelectorAll(".sub>span"),function(sp,i){if(sp.querySelector(".idi"))return;var k=["race","cls","bg"][i];if(!k)return;var ic=document.createElement("span");ic.className="idi";ic.innerHTML=hi(k);sp.insertBefore(ic,sp.firstChild)});
    new MutationObserver(function(){hud2Sync()}).observe(H2N.stats,{childList:true});
    window.matchMedia("(min-width:1181px)").addEventListener("change",function(){hud2Build()})}
  var N=H2N,facts=document.querySelector(".facts.hudfacts"),old=document.getElementById("hud2");
  hud.insertBefore(N.orb,hud.firstChild);N.idrow.insertBefore(N.id,N.idrow.firstChild);N.idrow.appendChild(N.rest);N.hudR.insertBefore(N.ctl,N.stats);N.hudR.insertBefore(N.death,N.stats);if(facts)hud.appendChild(facts);
  if(old)old.remove();
  
  document.body.dataset.hud="d";var el=document.createElement("section");el.id="hud2";el.className="hud2 hv-d";
  el.innerHTML='<div class="h2id" data-slot="id"></div><div class="h2hp"><div class="h2vital h2plate" tabindex="0" role="button" aria-label="Hit points, open controls"><span class="wm">'+hi("hp")+'</span><div class="h2vn"><b class="hpn"></b><span class="hpm"></span><em class="hptmp"></em></div><div class="h2vb"><i class="fill"></i><i class="tfill"></i></div></div><button class="btn hitb" data-act="hit"'+tipAttr("Damage","Type the damage, then pick its type.\n* You resist Fire, so it is halved for you\n* Temporary HP goes first\n* Then the Concentration save and Hellish Rebuke, if they apply")+'><span class="hci">'+hi("dmg")+'</span>Damage</button><div class="h2conds"></div><div data-slot="death"></div><span class="h2ghost" data-slot="orb"></span><div class="popa hppa"></div></div><div class="h2stats" data-stats="tile"></div><div class="h2rest" data-slot="rest"></div><button class="fold" id="fold" aria-expanded="'+!!ui.fold+'"><span>Senses, languages, tools</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><div class="h2facts" data-slot="facts"></div>';
  hud.parentElement.insertBefore(el,hud);
  var M={id:N.id,orb:N.orb,death:N.death,rest:N.rest,facts:facts};Object.keys(M).forEach(function(k){var sl=el.querySelector('[data-slot="'+k+'"]');if(sl&&M[k])sl.appendChild(M[k])});
  hud2Sync()}
function whyTip(adv){var w=rollWhy("atk",null,null,adv),o=ui.mode;ui.mode="n";var t=rollMode(w).why;ui.mode=o;return (t?"\n"+t+".":"")+(w.pen?"\nExhaustion "+S.exh+": \u2212"+w.pen+".":"")+w.N.map(function(x){return "\n"+x+"."}).join("")}
function hud2Sync(){var el=document.getElementById("hud2");if(!el||!H2N)return;var box=el.querySelector("[data-stats]");if(!box)return;
  var dex=ABC.DEX[3],cha=ABC.CHA[3],str=ABC.STR[3],inn=S.innateOn?1:0,sp=30,st=H2N.stats.querySelectorAll(".stat"),V=[].map.call(st,function(x){var b=x.querySelector("b");return b?b.textContent:""});var SN=speedNow();sp=SN.v;
  var T=[["ac","Armor Class","Armor Class","An attack has to roll this number or higher to hit you.\n* "+calcAC().from+" | "+calcAC().base+"\n* Dexterity modifier | "+sign(calcAC().dex)+(calcAC().sh?"\n* Shield | +5":"")+"\n* = Armor Class | "+V[0],null],
   ["init","Initiative","Initiative","Rolled when a fight starts to set the turn order.\n* Dexterity modifier | "+sign(dex)+"\n* = Initiative | "+sign(dex),st[1]&&st[1].dataset.roll],
   ["spd","Speed","Speed","How far you can move on your turn."+(SN.stop.length||S.exh?"\n* Base | 30 ft":"")+(SN.stop.length?SN.stop.map(function(c){return "\n* "+c+" | 0 ft"}).join(""):S.exh?"\n* Exhaustion "+S.exh+" | \u2212"+5*S.exh+" ft":"")+"\n* "+(SN.stop.length||S.exh?"= Speed":"Distance")+" | "+sp+" ft\n* Squares | "+Math.floor(sp/5)+(conds().indexOf("Prone")>=0&&sp?"\nProne: standing up costs "+Math.floor(sp/2)+" ft.":""),null],
   ["dc","Spell save DC","Spell save DC","A creature saving against one of your spells has to roll this number or higher.\n* Base | 8\n* Proficiency | +"+PB+"\n* Charisma modifier | "+sign(cha)+(inn?"\n* Innate Sorcery | +1":"")+"\n* = Spell save DC | "+V[3]+(inn?"\nThe +1 is for Sorcerer spells only. Hellish Rebuke and Sacred Flame stay at DC "+DC+".":""),null],
   ["hit","Spell hit","Attack bonus","Added to the d20 when you attack.\n* Proficiency | +"+PB+"\n* Charisma modifier | "+sign(cha)+"\n* = Spell attack | "+sign(PB+cha)+"\n* Proficiency | +"+PB+"\n* Strength modifier | "+sign(str)+"\n* = Weapon attack | "+sign(PB+str),null]];
  box.innerHTML=T.map(function(t,i){var tag=t[4]?"button":"div",val=i===4?sign(PB+cha):V[i];if(i===4)return '<div class="h2t k-hit" tabindex="0"'+tipAttr("Spell attack","Added to the d20 when you attack with a spell.\n* Proficiency | +"+PB+"\n* Charisma modifier | "+sign(cha)+"\n* = Spell attack | "+sign(PB+cha)+whyTip(S.innateOn?["Innate Sorcery"]:[]))+'><span class="wm">'+hi("cls")+'</span><b>'+sign(PB+cha)+'</b><i><span class="lgl">Spell attack</span><span class="shl">Spell atk</span><span class="phl">Spell</span></i>'+rollTag("atk",null,null,S.innateOn?["Innate Sorcery"]:[])+'</div><div class="h2t k-wpn" tabindex="0"'+tipAttr("Weapon attack","Added to the d20 when you attack with your spear or an unarmed strike.\n* Proficiency | +"+PB+"\n* Strength modifier | "+sign(str)+"\n* = Weapon attack | "+sign(PB+str)+whyTip())+'><span class="wm">'+hi("sword")+'</span><b>'+sign(PB+str)+'</b><i><span class="lgl">Weapon attack</span><span class="shl">Weapon atk</span><span class="phl">Weapon</span></i>'+rollTag("atk")+'</div>';return '<'+tag+' class="h2t k-'+t[0]+(st[i]&&st[i].classList.contains("up")?" up":"")+(i===2&&sp<30?" dn":"")+'"'+(t[4]?' data-roll="'+esc(t[4])+'"':' tabindex="0"')+tipAttr(t[2],t[3])+'><span class="wm">'+hi(t[0])+'</span>'+(i===4?'<em class="h2alt">'+sign(PB+str)+' weapon</em>':'')+'<b>'+val+(i===2?'<small>ft</small>':'')+'</b><i>'+(i===3?'<span class="lgl">Spell save DC</span><span class="shl">Save DC</span>':i===0?'<span class="wdl">Armor Class</span><span class="phl">AC</span>':t[1])+'</i>'+(i===1?rollTag("init","DEX"):"")+'</'+tag+'>'}).join("");
  var o=H2N.orb,mx=((o.querySelector(".v span")||{}).textContent||"").replace(/[^0-9]/g,""),pn=(parseFloat(o.style.getPropertyValue("--p"))||0)/100;
  [].forEach.call(el.querySelectorAll(".h2vital"),function(vt){vt.style.setProperty("--pn",pn);vt.style.setProperty("--tn",S.temp>0?Math.min(1,S.temp/(parseInt(mx,10)||1)):0);vt.classList.toggle("low",pn<=.34);vt.classList.toggle("down",S.hp<=0);vt.querySelector(".hpn").textContent=S.hp;vt.querySelector(".hpm").textContent="/ "+mx+" HP";vt.querySelector(".hptmp").innerHTML=S.temp>0?'<span class="cci">'+hi("temp")+'</span>+'+S.temp:"";if(vt.classList.contains("h2plate")){vt.dataset.tt="Hit points";vt.dataset.tip="Tap to take damage, heal, add temporary HP or set conditions.\n* Current | "+S.hp+"\n* Maximum | "+mx+(S.temp>0?"\n* Temporary | +"+S.temp:"");vt.setAttribute("aria-expanded",!!ui.hpOpen)}});
  var cb=el.querySelector(".h2conds");if(cb)cb.innerHTML=condChips();[].forEach.call(el.querySelectorAll("[data-exh]"),function(b){var on=+b.dataset.exh<=S.exh;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});var xt=el.querySelector(".exht");if(xt)xt.textContent=exhText(S.exh);
  [].forEach.call(el.querySelectorAll(".hpp .cond"),function(b){var on=conds().indexOf(b.dataset.cond)>=0;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
  var pv=H2N.prev;H2N.prev={hp:S.hp,temp:S.temp};if(pv){if(S.hp<pv.hp||(S.temp<pv.temp&&S.hp===pv.hp))hpFx("dmg","\u2212"+((pv.hp-S.hp)+(pv.temp-S.temp>0?pv.temp-S.temp:0)));else if(S.hp>pv.hp)hpFx("heal","+"+(S.hp-pv.hp));else if(S.temp>pv.temp)hpFx("temp","+"+(S.temp-pv.temp))}}
function hpFx(kind,txt){[].forEach.call(document.querySelectorAll("#hud2 .h2vital"),function(vt){vt.classList.remove("fx-dmg","fx-heal","fx-temp");void vt.offsetWidth;vt.classList.add("fx-"+kind);var f=document.createElement("span");f.className="hpfloat "+kind;f.textContent=txt;vt.appendChild(f);setTimeout(function(){f.remove();vt.classList.remove("fx-"+kind)},1100)})}
function hpPanel(open){var el=document.getElementById("hud2");if(!el)return;var host=el.querySelector(".hppa");ui.hpOpen=!!open;if(!open){host.innerHTML="";hud2Sync();return}ui.abSel=ui.skSel=null;try{renderAbil();renderSkills()}catch(e){}tipHide();
  host.innerHTML='<div class="pop hpp" role="dialog" aria-label="Hit points"><div class="poph"><b>Hit points</b><button class="popx" data-hpp="close" aria-label="Close">'+ic("x")+'</button></div>'+
   '<div class="h2vital big"><span class="wm">'+hi("hp")+'</span><div class="h2vn"><b class="hpn"></b><span class="hpm"></span><em class="hptmp"></em></div><div class="h2vb"><i class="fill"></i><i class="tfill"></i></div></div>'+
   '<div class="hpw"><div class="hpwheel" tabindex="0" role="spinbutton" aria-label="Amount. Roll up to heal, down for damage" aria-valuemin="-99" aria-valuemax="99" aria-valuenow="0"><div class="hpwl">'+(function(){var o="";for(var v=99;v>=-99;v--)o+='<div class="hpwi" data-n="'+v+'">'+(v>0?"+"+v:v<0?"\u2212"+(-v):"0")+'</div>';return o})()+'</div></div>'+
   '<div class="hpwside"><div class="hpwhint"><span class="up">\u25B2 Heal</span><span class="dn">\u25BC Damage</span></div><button class="ha apply" data-hpp="apply" disabled><span>'+hi("hp")+'</span><em>Roll the wheel</em></button><button class="ha temp" data-hpp="temp" disabled'+tipAttr("Temporary HP","A buffer that soaks damage first. It does not stack: new temporary HP replaces the old.")+'><span>'+hi("temp")+'</span><em>Set as temp HP</em></button></div></div>'+
   '<div class="hpch">Conditions</div><div class="hpconds">'+CONDS.map(function(c){return '<button class="cond'+(conds().indexOf(c)>=0?" on":"")+'" aria-pressed="'+(conds().indexOf(c)>=0)+'" data-cond="'+c+'"'+tipAttr(c,CONDTIP[c]||"")+'><span class="cci">'+hi("c_"+c)+'</span>'+c+'</button>'}).join("")+'</div><div class="exh"><span class="exhl"><span class="cci">'+hi("c_Exhaustion")+'</span>Exhaustion</span><span class="exhn">'+[1,2,3,4,5,6].map(function(n){return '<button class="exb'+(n<=S.exh?" on":"")+'" data-exh="'+n+'" aria-pressed="'+(n<=S.exh)+'" aria-label="Exhaustion level '+n+'">'+n+'</button>'}).join("")+'</span><small class="exht">'+exhText(S.exh)+'</small></div><div class="condflash" aria-live="polite"></div></div>';
  hud2Sync();hpWheelInit(host.querySelector(".hpwheel"))}
var HPW_H=36;
function hpWheelSet(w,v,smooth){v=Math.max(-99,Math.min(99,v));w.scrollTo({top:(99-v)*HPW_H,behavior:smooth?"smooth":"auto"})}
function hpWheelRead(w){var v=99-Math.round(w.scrollTop/HPW_H);v=Math.max(-99,Math.min(99,v));if(v===ui.hpVal&&w._init)return;w._init=1;ui.hpVal=v;w.setAttribute("aria-valuenow",v);w.classList.toggle("neg",v<0);w.classList.toggle("pos",v>0);
  var its=w.querySelectorAll(".hpwi"),ci=99-v;for(var k=Math.max(0,ci-5);k<=Math.min(198,ci+5);k++){var d=Math.abs(k-ci);its[k].className="hpwi"+(d===0?" cur":d===1?" n1":d===2?" n2":"")}
  var pp=w.closest(".hpp"),ap=pp.querySelector('[data-hpp="apply"]'),tp=pp.querySelector('[data-hpp="temp"]'),n=Math.abs(v);
  ap.disabled=v===0;ap.className="ha apply"+(v<0?" dmg":v>0?" heal":"");ap.querySelector("span").innerHTML=hi(v<0?"dmg":v>0?"heal":"hp");ap.querySelector("em").textContent=v<0?"Take "+n+" damage":v>0?"Heal "+n:"Roll the wheel";
  tp.disabled=v<=0;tp.querySelector("em").textContent=v>0?"Set "+n+" temp HP":"Set as temp HP"}
function hpWheelInit(w){if(!w)return;ui.hpVal=0;w._init=0;hpWheelSet(w,0);hpWheelRead(w);var raf=0;w.addEventListener("scroll",function(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;hpWheelRead(w)})});
  var drag=null;w.addEventListener("pointerdown",function(e){w._goal=null;if(e.pointerType==="touch")return;drag={y:e.clientY,t:w.scrollTop,moved:0};w.classList.add("drag");w.setPointerCapture(e.pointerId)});
  w.addEventListener("pointermove",function(e){if(!drag)return;var dy=e.clientY-drag.y;if(Math.abs(dy)>3)drag.moved=1;w.scrollTop=drag.t-dy});
  function end(e){if(!drag)return;var d=drag;drag=null;w.classList.remove("drag");if(!d.moved){var it=document.elementFromPoint(e.clientX,e.clientY);it=it&&it.closest(".hpwi");if(it){hpWheelSet(w,+it.dataset.n,true);return}}hpWheelSet(w,99-Math.round(w.scrollTop/HPW_H),true)}
  w.addEventListener("pointerup",end);w.addEventListener("pointercancel",end);
  w.addEventListener("keydown",function(e){var now=w._goal!=null&&Date.now()-w._goalT<700?w._goal:ui.hpVal,st=e.key==="ArrowUp"?1:e.key==="ArrowDown"?-1:e.key==="PageUp"?5:e.key==="PageDown"?-5:e.key==="Home"?-now:0;if(st){e.preventDefault();w._goal=Math.max(-99,Math.min(99,now+st));w._goalT=Date.now();hpWheelSet(w,w._goal,!e.repeat)}else if(e.key==="Enter"){e.preventDefault();var ap=w.closest(".hpp").querySelector('[data-hpp="apply"]');if(w._goal!=null&&w._goal!==ui.hpVal){hpWheelSet(w,w._goal,false);hpWheelRead(w)}w._goal=null;if(!ap.disabled)ap.click()}});
  if(!("ontouchstart" in window))w.focus({preventScroll:true})}
document.addEventListener("click",function(e){var el=document.getElementById("hud2");if(!el)return;var b=e.target.closest("[data-hpp]"),inp;
  if(b&&el.contains(b)){e.stopPropagation();var k=b.dataset.hpp,w=el.querySelector(".hpwheel");if(w&&w._goal!=null&&Date.now()-w._goalT<700&&k==="apply"){hpWheelSet(w,w._goal,false);hpWheelRead(w)}if(w)w._goal=null;var v=ui.hpVal||0;
    if(k==="close"){hpPanel(false);return}

    if(b.disabled||!v)return;
    if(k==="apply"){if(v<0){hpPanel(false);hitWith(-v);return}heal(v)}else if(k==="temp"&&v>0)setTemp(v);
    w._init=0;hpWheelSet(w,0,true);setTimeout(function(){if(w.isConnected){w._init=0;hpWheelRead(w)}},350);return}
  var cd=e.target.closest(".hpp .cond");if(cd){var nm=cd.dataset.cond,on=S.conds.indexOf(nm)<0,fl=el.querySelector(".condflash");if(fl){fl.className="condflash";void fl.offsetWidth;fl.innerHTML='<span class="cfi">'+hi("c_"+nm)+'</span><b>'+nm+'</b><i>'+(on?"added":"removed")+'</i>';fl.className="condflash show "+(on?"on":"off")}return}
  if(e.target.closest("#hud2 .h2plate")){hpPanel(!ui.hpOpen);return}
  if(ui.hpOpen&&!e.target.closest("#hud2 .hpp"))hpPanel(false)},true);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&ui.hpOpen){e.preventDefault();var hin=document.activeElement&&document.activeElement.closest("#hud2 .hpp");hpPanel(false);if(hin){var hpl=document.querySelector("#hud2 .h2plate");if(hpl)hpl.focus({preventScroll:true})}}if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("h2plate")){e.preventDefault();hpPanel(!ui.hpOpen)}});
document.addEventListener("input",function(e){if(e.target.id==="hpamt")ui.hpAmt=e.target.value});
function hudSwitch(){if(H2N)return;hud2Build()}
/* HUD2 END */

function tomeWrap(){var m=$("#gmenu");if(!m||m.closest(".tome"))return;var col=m.parentElement,t=document.createElement("div");t.className="tome";var pg=document.createElement("div");pg.className="tomepages";var n=m.nextSibling,mv=[];while(n){mv.push(n);n=n.nextSibling}col.insertBefore(t,m);t.appendChild(m);t.appendChild(pg);mv.forEach(function(x){pg.appendChild(x)})}
function placeSide(){var pg=$(".tomepages"),side=$(".col.side");if(!pg||!side)return;side.classList.add("tomeside");var all=ui.view==="all",host=all?side:pg;Array.prototype.forEach.call(document.querySelectorAll('section.pan[data-v="checks all"],section.pan[data-v="traits all"]'),function(x){if(x.parentElement!==host)host.appendChild(x)});try{renderSkills()}catch(e){}}
function renderMenu(){tomeWrap();hudSwitch();placeSide();var m=$("#gmenu");m.innerHTML='<div class="bmk">'+VIEWS.map(function(V,i){var BK={checks:"abil",combat:"combat",inv:"inv",traits:"traits",all:"all"}[V[0]],bu=ART3.iurl("ban_"+BK),bm=ART3.iurl("em_"+BK),TC={abil:"#66272a",combat:"#374166",inv:"#2e4e33",traits:"#6b4e1c",all:"#553762"}[BK],TX={abil:"#1e090a",combat:"#0c1124",inv:"#09170d",traits:"#1f1606",all:"#150b1c"}[BK];return '<button class="gm bm'+(ui.view===V[0]?" on":"")+'" style="--i:'+i+';--bc:'+TC+';--bx:'+TX+'" data-view="'+V[0]+'" aria-label="'+V[1]+'"><img class="bmside" alt="" src="'+bm[0]+'"><img class="bmtop" alt="" src="'+bu[0]+'"><span class="rbl">'+V[1]+'</span></button>'}).join("")+'</div>';
  /* on a phone the same four tabs sit in the tray, above the dice. Being part of it, everything that clears the tray clears them too. */
  var f=document.querySelector(".tray"),pn=$("#ptabs");if(!pn){pn=document.createElement("nav");pn.id="ptabs";pn.setAttribute("aria-label","Tabs");f.insertBefore(pn,f.firstChild)}
  pn.innerHTML=VIEWS.map(function(V){var K={checks:"abil",combat:"combat",inv:"inv",traits:"traits"}[V[0]],on=ui.view===V[0];return '<button class="pt'+(on?" on":"")+'" data-view="'+V[0]+'"'+(on?' aria-current="page"':"")+' style="--tc:'+{abil:"#6b1a24",combat:"#22356b",inv:"#1d5136",traits:"#6a4d12"}[K]+'"><img alt="" src="'+ART3.iurl("em_"+K)[0]+'"><span>'+V[1]+'</span></button>'}).join("")}
function placeInk(){var on=document.querySelector(".gm.on"),k=$("#gmink");if(on&&k){k.style.left=on.offsetLeft+"px";k.style.width=on.offsetWidth+"px"}}
function setView(v,first){var pi=vIdx(ui.view),ni=vIdx(v);tipHide();clearTimeout(tipTimer);
  /* cards belong to one tab: leaving it closes them */
  if(!first&&v!==ui.view){if(v!=="combat"&&v!=="all"&&ui.cur){ui.cur=null;ui.casting=null;Array.prototype.forEach.call(document.querySelectorAll(".tile.sel"),function(x){x.classList.remove("sel")});renderDetail()}
    if(v!=="inv"&&v!=="all"&&(ui.invSel!=null||ui.slotSel)){ui.invSel=null;ui.slotSel=null;ui.invUse=null;renderInv()}
    if(v!=="checks"&&v!=="all"&&(ui.abSel||ui.skSel)){ui.abSel=ui.skSel=null;renderAbil();renderSkills()}}
  ui.view=v;document.body.dataset.view=v;placeSide();try{localStorage.setItem("tlecatl-view",v)}catch(e){}
  document.documentElement.style.setProperty("--dir",ni>=pi?1:-1);
  Array.prototype.forEach.call(document.querySelectorAll("[data-v]"),function(sec){var on=sec.dataset.v.split(" ").indexOf(v)>=0;sec.classList.toggle("von",on);sec.classList.remove("vin");if(on&&!first){void sec.offsetWidth;sec.classList.add("vin")}});
  Array.prototype.forEach.call(document.querySelectorAll(".gm"),function(b){b.classList.toggle("on",b.dataset.view===v)});Array.prototype.forEach.call(document.querySelectorAll(".pt"),function(b){var on=b.dataset.view===v;b.classList.toggle("on",on);if(on)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});placeInk();
  if(v==="inv"||v==="all")renderInv();
  setTimeout(placeCards,0);
  /* the phone tabs are always in reach, so a tab picked from deep in a page opens at its own top */
  if(!first&&phoneOn()){var tm=document.querySelector(".tome"),ty=tm?tm.getBoundingClientRect().top-50:0;if(ty<0)scrollBy({top:ty,behavior:"instant"})}
  if(!first){var ob=document.querySelector(phoneOn()?".pt.on":".gm.on");if(ob)FX.burst(ob,"#ff8a3a",12,3)}}
document.addEventListener("keydown",function(e){var tg=e.target;if(tg&&(tg.tagName==="INPUT"||tg.tagName==="TEXTAREA"||tg.tagName==="SELECT"))return;if(!$("#overlay").hidden||ui.hpOpen||ui.hit||!$("#rpop").hidden||document.body.classList.contains("decide")||e.ctrlKey||e.metaKey||e.altKey)return;var n=+e.key;if(n>=1&&n<=VIEWS.length){setView(VIEWS[n-1][0]);return}
  if(e.key==="q"||e.key==="e"){var i=vIdx(ui.view)+(e.key==="e"?1:-1);i=(i+VIEWS.length)%VIEWS.length;setView(VIEWS[i][0])}});
addEventListener("resize",placeInk);

/* ---------- tooltips ---------- */
function fmtTip(t){var lines=String(t).split("\n"),h="",inList=false;lines.forEach(function(l){if(l.indexOf("* ")===0){if(!inList){h+="<ul>";inList=true}var q=l.slice(2).split(" | ");var mc=q[0].indexOf("= ")===0?" tot":q[0].indexOf("> ")===0?" cur":"";if(mc)q[0]=q[0].slice(2);h+=q.length===2?"<li class=\"mrow"+mc+"\"><span>"+rt(q[0])+"</span><b>"+rt(q[1])+"</b></li>":"<li>"+rt(l.slice(2))+"</li>"}else{if(inList){h+="</ul>";inList=false}h+="<span>"+rt(l)+"</span>"}});if(inList)h+="</ul>";return h}
var tipEl=$("#tip"),tipCur=null,tipTimer=0,tipPin=null;
function Z(){return ui.zoom||1}
var PROFTBL=[[1,4],[5,8],[9,12],[13,16],[17,20]].map(function(r,i){return "\n* "+(i+2===PB?"> ":"")+"Levels "+r[0]+" to "+r[1]+" | +"+(i+2)}).join("");
/* a tip stays quiet for the thing whose own card is open, and while an ability or skill popup is up */
function tipQuiet(el){return ui.abSel||ui.skSel||(ui.hit&&el.matches(".hitb"))||el.getAttribute("aria-expanded")==="true"||el.matches(".tile.sel,.it.sel,.eslot.sel,.qk.sel,.lrow.sel")||(ui.hpOpen&&el.closest(".h2plate"))||(!dockOn()&&(ui.slotSel||ui.invSel!=null)&&el.closest("#inv"))}
/* the first spot beside el that fits the screen and covers no open card */
function tipSpot(el,b,tw,th){var vw=innerWidth,vh=innerHeight,A=[$("#dock"),document.querySelector(".hpp"),$("#rpop").hidden?null:$("#rpop")].filter(function(c,i){return c&&!c.contains(el)&&(i||(dockOn()&&c.classList.contains("has-card")))}).map(function(c){return c.getBoundingClientRect()}).filter(function(r){return r.width>0});
  var cx=Math.min(vw-tw-8,Math.max(8,b.left+b.width/2-tw/2)),cy=Math.min(vh-th-8,Math.max(8,b.top+b.height/2-th/2)),up=b.top-th-8,dn=b.bottom+8,P=[[cx,up],[cx,dn]];
  A.forEach(function(r){[Math.min(cx,r.left-tw-8),Math.max(cx,r.right+8)].forEach(function(x){P.push([x,up],[x,dn])})});P.push([b.right+8,cy],[b.left-tw-8,cy]);var H=el.closest(".hpp,#rpop,.sheet");if(H){var q=H.getBoundingClientRect(),sd=[[q.left-tw-8,cy],[q.right+8,cy]];P=(b.left+b.width/2>q.left+q.width/2?sd.reverse():sd).concat(P)}
  var fit=P.filter(function(p){return p[0]>=8&&p[0]+tw<=vw-7&&p[1]>=8&&p[1]+th<=vh-7});
  return fit.filter(function(p){return !A.some(function(r){return p[0]<r.right&&p[0]+tw>r.left&&p[1]<r.bottom&&p[1]+th>r.top})})[0]||fit[0]||[cx,up<8?dn:up]}
function tipShow(el){if(tipQuiet(el)){tipEl.hidden=true;return}var ii=el.getAttribute("data-itip");if(ii!=null&&S.inv[+ii]){tipEl.innerHTML=nd(itemTip(+ii));tipEl.classList.add("itip")}else{tipEl.classList.remove("itip");tipEl.innerHTML='<b></b><p></p>';tipEl.querySelector("b").innerHTML=rt(nd(el.getAttribute("data-tt")||""));tipEl.querySelector("p").innerHTML=fmtTip(nd(el.getAttribute("data-tip")))}tipEl.hidden=false;
  var b=el.getBoundingClientRect(),tr=tipEl.getBoundingClientRect(),tw=tr.width,th=tr.height,sp=tipSpot(el,b,tw,th),x=sp[0],y=sp[1];
  tipEl.style.left=(x/Z())+"px";tipEl.style.top=(y/Z())+"px";tipEl.classList.remove("in");void tipEl.offsetWidth;tipEl.classList.add("in")}
function tipHide(){veilGo();tipEl.hidden=true;tipCur=null;if(tipPin){tipPin.classList.remove("on");tipPin=null}}
document.addEventListener("mouseover",function(e){if(ui.held||ui.touch)return;var el=e.target.closest("[data-tip]");if(tipPin){if(!el||el.contains(tipPin))return;tipHide()}if(el===tipCur)return;tipCur=el;clearTimeout(tipTimer);if(!el){tipEl.hidden=true;return}tipTimer=setTimeout(function(){if(tipCur===el)tipShow(el)},220)});
document.addEventListener("focusin",function(e){var t=e.target;if(!t.matches)return;var eye=t.classList.contains("eye"),el=eye?t.closest("[data-tip]"):t.hasAttribute("data-tip")?t:null;if(!el||(!eye&&!t.matches(":focus-visible")))return;tipShow(el);if(!tipEl.hidden)t.setAttribute("aria-describedby","tip")});
document.addEventListener("focusout",function(e){var t=e.target;if(t.getAttribute&&t.getAttribute("aria-describedby")==="tip")t.removeAttribute("aria-describedby");if(!tipPin&&!ui.held&&t.closest&&t.closest("[data-tip]"))tipEl.hidden=true});
tipEl.setAttribute("role","tooltip");
/* press and hold on a touch screen: the tooltip, without setting the button off. It stays until the next touch. */
(function(){var h=null,eat=0;function off(){if(h){clearTimeout(h.t);h=null}}
  /* a tap also sends a pretend hover, which would leave tips behind. Touch gets tips by holding, or from the eye. */
  ["pointerdown","pointermove"].forEach(function(n){document.addEventListener(n,function(e){ui.touch=e.pointerType==="touch"},true)});
  document.addEventListener("pointerdown",function(e){if(e.pointerType==="mouse")return;off();eat=0;if(ui.held){ui.held=null;tipHide()}var el=e.target.closest("[data-tip]");if(!el||el.closest("#tip"))return;
    h={el:el,x:e.clientX,y:e.clientY,t:setTimeout(function(){if(!h)return;var el=h.el;h=null;if(tipPin)tipHide();tipCur=el;clearTimeout(tipTimer);tipShow(el);if(tipEl.hidden)return;ui.held=el;veilGo();eat=1;if(drag)drag.held=1;if(navigator.vibrate)try{navigator.vibrate(8)}catch(x){}},450)}},true);
  document.addEventListener("pointermove",function(e){if(h&&Math.abs(e.clientX-h.x)+Math.abs(e.clientY-h.y)>10)off()},true);
  ["pointerup","pointercancel"].forEach(function(n){document.addEventListener(n,off,true)});document.addEventListener("scroll",function(){off();if(ui.held){ui.held=null;tipHide()}},{capture:true,passive:true});
  window.addEventListener("click",function(e){if(!eat)return;eat=0;e.preventDefault();e.stopImmediatePropagation()},true);
  document.addEventListener("contextmenu",function(e){if((ui.held||h)&&e.target.closest("[data-tip]"))e.preventDefault()})})();

/* ---------- events ---------- */
document.addEventListener("keydown",function(e){if(e.repeat&&e.key==="Enter"&&e.target.closest&&e.target.closest("button"))e.preventDefault()},true);
document.addEventListener("click",function(e){
  var ey=e.target.closest(".eye");if(ey){e.stopPropagation();var host=ey.closest("[data-tip]");if(tipPin===ey){tipHide();return}tipHide();if(host){tipShow(host);if(!tipEl.hidden){tipPin=ey;ey.classList.add("on")}}return}
  if(tipPin)tipHide();
  if((ui.abSel||ui.skSel)&&!e.target.closest(".pop,.skinfo,[data-absel],[data-sk]")){ui.abSel=ui.skSel=null;renderAbil();renderSkills()}
  if((ui.invSel!=null||ui.slotSel)&&!e.target.closest(".idc,.it,.eslot,.igrid,[data-pick],#invd,#floatres,#result,#overlay,.tray,footer,#tip")){ui.invSel=null;ui.slotSel=null;ui.invUse=null;renderInv()}
  var rp0=document.querySelector("#rpop");if(rp0&&!rp0.hidden&&!e.target.closest("#rpop,[data-react],[data-tokp],#tip")){try{closeReact()}catch(_){}}
  var es0=e.target.closest(".eslot");if(es0&&!e.target.closest(".it")){invFrom=null;var sl0=es0.dataset.slot;ui.slotSel=ui.slotSel===sl0&&ui.invSel==null?null:sl0;ui.invSel=null;ui.invUse=null;renderInv();bringIntoView(document.querySelector("#invd .idc"));return}
  var tq=e.target.closest("[data-tip]");if(tq&&!e.target.closest("button,input,label,a,.it,.eslot,.h2plate,#tip")){if(tipPin===tq){tipHide();return}tipHide();tipShow(tq);if(!tipEl.hidden){tipPin=tq;tq.classList.add("on")}return}
  var t=e.target.closest("button");if(!t)return;var d=t.dataset;tipEl.hidden=true;clearTimeout(tipTimer);
  if(d.pick!=null&&d.pick!==""&&t.closest("#inv")){var pk=+d.pick;if(ui.invSel!==pk)ui.invUse=null;ui.invSel=pk;ui.slotSel=null;invFrom=t.classList.contains("lrow")?"lrow":"qk";renderInv();bringIntoView(document.querySelector("#invd .idc"));if(e.detail===0)focusCard();return}
  if(d.view){setView(d.view);return}
  if(d.tile){if(ui.cur===d.tile){closeDetail();return}ui.casting=null;ui.cur=d.tile;Array.prototype.forEach.call(document.querySelectorAll(".tile"),function(x){x.classList.toggle("sel",x===t)});renderDetail(1);FX.burst(t,COL[byId(d.tile).t],8,3);bringIntoView(document.querySelector("#detail .detail"));if(e.detail===0)kbTo("#detail .dx");return}
  if(d.absel){ui.abSel=ui.abSel===d.absel?null:d.absel;ui.skSel=null;renderAbil();renderSkills();bringIntoView(document.querySelector("#abil .pop"));if(e.detail===0)kbTo(ui.abSel?"#abil .poproll":'[data-absel="'+d.absel+'"]');return}
  if(d.sk){ui.skSel=ui.skSel===d.sk?null:d.sk;ui.abSel=null;renderAbil();renderSkills();bringIntoView(document.querySelector("#skl .pop"));if(e.detail===0)kbTo(ui.skSel?"#skl .poproll,#skl .skinfo .btn.hot":'#skl [data-sk="'+d.sk+'"]');var si=document.querySelector(".skinfo");if(si){FX.burst(si,getComputedStyle(si).getPropertyValue("--c")||"#ffc24a",8,2);bringIntoView(si,1)}return}
  if(d.init){closeModal();var ir=d.init.split("|");d20(ir[0],+ir[1],{col:ir[2],icon:ir[3],kind:ir[4],ab:ir[5]});newFight();return}
  if(d.roll&&d.roll.indexOf("Initiative|")===0){modal('<div class="lu"><h2>Initiative</h2><p class="lus">Roll when a fight starts. It sets who goes first.</p><div class="lug"><span class="lur"><span>Dexterity</span><b>'+sign(ABC.DEX[3])+'</b></span><span class="lur"><span>Your turn</span><b>Starts fresh at round 1</b></span></div><div class="row lunav"><button class="btn" data-close>Cancel</button><button class="btn hot" data-init="'+esc(d.roll)+'">'+ic("die")+rollBtn("Initiative",ABC.DEX[3],"init","DEX")+'</button></div></div>');kbTo("#sheet [data-init]");return}
  if(d.roll){var p=d.roll.split("|");d20(p[0],+p[1],{col:p[2],icon:p[3],kind:p[4],ab:p[5],sk:p[6]});return}
  if(d.die){poolAdd(+d.die,1);return}
  if(d.pool){if(d.pool==="go"){var pp=ui.pool,pm_=ui.pmod;poolClear();poolRoll(pp,pm_)}else if(d.pool==="x"){poolClear();if(e.detail===0)kbTo('.tray [data-die="20"]')}else if(d.pool==="up"||d.pool==="dn"){ui.pmod=Math.max(-99,Math.min(99,ui.pmod+(d.pool==="up"?1:-1)));drawPool();kbTo('#pool [data-pool="'+d.pool+'"]')}else if(d.pool==="bon"){ui.pbon=1;ui.pmod=1;drawPool();kbTo('#pool [data-pool="up"]')}else if(d.pool.charAt(0)==="+")poolAdd(+d.pool.slice(1),1);else poolAdd(+d.pool,-1);return}
  if(d.hp){var amt=parseInt($("#amt").value,10);if(isNaN(amt)){$("#amt").focus();return}$("#amt").value="";if(d.hp==="dmg")hitWith(amt);else if(d.hp==="fire")hitWith(amt,"fire");else if(d.hp==="heal")heal(amt);else setTemp(amt);return}
  if(d.react){if(d.react==="open"){if($("#rpop").hidden||ui.rk!=="R"){openReact();if(e.detail===0)kbTo("#rpop button:not([disabled])")}else closeReact()}else if(d.react==="toggle"){mut(function(){S.turn.R=S.turn.R?0:1;ui.flash.tokR=1});drawPanel(1)}return}
  if(d.rb&&d.rb!=="go"){ui.rbs=d.rb==="free"?"free":+d.rb;if(ui.hit)drawHit();else{drawPanel(1);if(e.detail===0)kbTo('#rpop [data-rb="'+d.rb+'"]')}return}
  if(d.rb){var rbv=rbSel();if(!rbv)return;closeReact();var rsp=byId("rebuke");ui.sel.rebuke=rbv;ui.rbs=null;ui.casting=null;if(ui.hit){cast(rsp);closeHit();return}ui.cur="rebuke";cast(rsp);return}
  if(d.tokp){if($("#rpop").hidden||ui.rk!==d.tokp){openReact(d.tokp);if(e.detail===0)kbTo("#rpop .acb:not([disabled])")}else closeReact();return}
  if(d.do){ui.kbd=e.detail===0;if(d.do==="fire")fireReady();else doAct(d.do);return}
  if(d.pip){var k=d.pip,u=d.u==="1";mut(function(){ui.flash[k]=1;if(k==="sp")S.sp+=u?1:-1;else if(k==="innate")S.innate+=u?1:-1;else if(k==="hd")S.hd+=u?1:-1;else{var l=+k.slice(4);S.used[l]+=u?-1:1}});return}
  if(d.cond){if(S.conds.indexOf(d.cond)<0&&conds().indexOf(d.cond)>=0)return;setCond(d.cond,S.conds.indexOf(d.cond)<0);t.classList.toggle("on",S.conds.indexOf(d.cond)>=0);return}
  if(d.exh){setExh(+d.exh);return}
  if(d.bsel){ui.bsel=ui.bsel===d.bsel?null:d.bsel;render();kbTo(ui.bsel&&e.detail===0?".bgo":'[data-bsel="'+d.bsel+'"]');return}
  if(d.f){ui.f=d.f;Array.prototype.forEach.call(document.querySelectorAll(".chip"),function(c){c.classList.toggle("on",c===t)});renderHot();return}
  if(d.m){ui.mode=d.m;Array.prototype.forEach.call(t.parentNode.children,function(c){c.classList.toggle("on",c===t)});modeUI();return}
  if(d.sel){var sid=t.closest(".card").dataset.id,ssp=byId(sid);ui.sel[sid]=d.sel==="free"?"free":+d.sel;renderDetail();var dco=document.querySelector(".dico");if(dco){dco.classList.add("tierpop");var ce2=center(dco),ee=elOf(ssp,mmOf(sid));if(ee&&+d.sel>ssp.lvl)FX.elem(ee,ce2[0],ce2[1],.5);else FX.burst(dco,COL[ssp.t],10,3)}return}
  if(d.mm){var spm=byId(t.closest(".card").dataset.id),m=mmOf(spm.id);
    if(d.mm==="emp")m.emp=!m.emp;else if(d.mm==="tm"){m.tm=m.tm?null:(TMEL.filter(function(x){return x!==spm.el})[1])}else if(d.mm==="inn"){if(!S.innateOn)innOn();return}
    renderDetail();var on=document.querySelector('.opt[data-mm="'+d.mm+'"].on');if(on)FX.burst(on,"#ffc24a",14,3);return}
  if(d.el){var spe=byId(t.closest(".card").dataset.id);if(spe.pick)ui.pk[spe.id]=d.el;else if(spe.special==="burst"){ui.bel=d.el;try{localStorage.setItem("tlecatl-bel",d.el)}catch(x){}}else mmOf(spe.id).tm=d.el;
    renderDetail();var ce=center(document.querySelector('.elc[data-el="'+d.el+'"]'));FX.elem(d.el,ce[0],ce[1],.35);return}
  if(d.cast){var sp=byId(t.closest(".card").dataset.id);
    if(d.cast==="open"){ui.casting=sp.id;renderDetail();var cp=document.querySelector(".cpanel");if(cp)FX.burst(cp,ELEM[elOf(sp,mmOf(sp.id))]||COL[sp.t],10,3)}
    else if(d.cast==="cancel"){ui.casting=null;ui.mm[sp.id]={emp:false,tm:null};renderDetail()}
    else if(d.cast==="go"){ui.casting=null;cast(sp)}
    else if(d.cast==="ritual"){ui.casting=null;cast(sp,false,true)}
    else if(d.cast==="dmg")damage(sp,sp.alt&&ui.grip==="two"?sp.alt:null);
    else if(d.cast==="x")xRoll(sp);else if(d.cast==="again")again(sp);
    else if(d.cast==="util"){var o=rollExpr(sp.util);show({title:sp.name,total:o.total,brk:o.brk,col:COL[sp.t],dcol:COL[sp.t],el:"radiant"},o.dice)}return}
  if(d.grip){ui.grip=d.grip;renderDetail();return}
  if(d.eq){var pe2=d.eq.split("|");equip(+pe2[0],pe2[1]);return}
  if(d.uneq){unequip(+d.uneq);return}
  if(d.iu){var pu=d.iu.split("|");ui.invUse=ui.invUse===+pu[1]?null:+pu[1];renderInvDetail();var ub=document.querySelector(".ubox");if(ub){FX.burst(ub,"#ffc24a",6,2);requestAnimationFrame(function(){ub.scrollIntoView({block:"nearest",behavior:RM?"auto":"smooth"})})}return}
  if(d.iux){var px=d.iux.split("|");iuRun(px[0],+px[1]);return}
  if(d.iq){var pq=d.iq.split("|"),qi=+pq[0];var qit=S.inv[qi],nq=Math.max(0,qit.q+(+pq[1]));mut(function(){qit.q=nq;if(nq===0&&qit.g==="worn"){S.inv.splice(qi,1);ui.invSel=null;ui.invUse=null}},{k:"note",icon:"item:"+qit.k,title:ITEMDEF[qit.k].n+": "+nq});renderInv();return}
  var a2=d.act;if(!a2)return;
  if(a2==="resClose"){idle();return}
  if(a2==="hit"){if(ui.hit)closeHit();else openHit(t);return}
  if(a2==="invAll"){ui.invAll=!ui.invAll;try{localStorage.setItem("tlecatl-list",ui.invAll?"on":"off")}catch(x){}renderInv();var ab=$("#inv .ivall");if(ab)ab.focus({preventScroll:true});return}
  if(a2==="invClose"){invShut(e.detail===0);return}
  if(a2==="closeDetail"){closeDetail();return}
  if(a2==="endTurn")endTurn();
  else if(a2==="myTurn")myTurn();
  else if(a2==="round1"){mut(function(){S.round=1;S.mine=true;S.turn={A:1,BA:1,R:1};S.mv=S.dash=0;S.act={};S.slotT="";S.burst=S.burstUsed=false},"Back to round 1")}
  else if(/^mm_/.test(a2)){var mx=MMS[+a2.slice(3)];if(spendSP(mx[1],mx[0]))show({title:mx[0],total:"\u2726",brk:mx[2],note:mx[1]+" {sp} spent.",col:"#ffc24a"})}
  else if(/^burn\d$/.test(a2)){var l2=+a2.slice(4);mut(function(){S.used[l2]++;S.sp=Math.min(MAXSP,S.sp+l2);ui.flash.sp=1;ui.flash["slot"+l2]=1},"Converted a level "+l2+" slot to Sorcery Points");FX.burst(t,"#ff6a2b",24,5)}
  else if(a2==="emp")empower();
  else if(a2==="trans"){var cs=byId(ui.cur);if(cs&&canTM(cs)){var mt=mmOf(cs.id);if(!mt.tm)mt.tm=TMEL.filter(function(x){return x!==cs.el})[1];renderDetail(1)}
    else show({title:"Transmuted Spell",total:"✦",brk:"Select a spell that deals acid, cold, fire, lightning, poison or thunder damage, then turn on Transmute in its options.",note:"Costs 1 {sp} when you cast.",col:"#ffc24a"})}
  else if(/^mk\d$/.test(a2)){makeSlot(+a2.slice(2),t)}
  else if(a2==="innOn")innOn();
  else if(a2==="innOff"){mut(function(){S.innateOn=false},"Innate Sorcery ended")}
  else if(a2==="insp"){mut(function(){S.insp=!S.insp});if(S.insp)FX.burst(t,"#ffc24a",26,5)}
  else if(a2==="concInfo"){var cs=SPELLS.filter(function(x){return x.name===S.conc})[0];if(cs){ui.casting=null;ui.cur=cs.id;renderHot();renderDetail(1);bringIntoView(document.querySelector("#detail .detail"))}}
  else if(a2==="concEnd"){mut(function(){S.conc=null;S.concLeft=null},"Dropped concentration")}
  else if(a2==="burstSkip"){mut(function(){S.burst=false})}
  else if(a2==="bolster"){mut(useBurst,"Spellfire Burst: Bolstering Flames");var o1=rollExpr(bolD());show({icon:"sburst",kind:"heal",title:"Bolstering Flames temp HP",total:o1.total,brk:o1.brk,note:"For you or a creature within 30 ft.",col:"#3fd0a2",dcol:"#3fd0a2",el:"heal",actions:[{label:"Give it to me",cls:"heal",keep:1,fn:function(){gainTemp(o1.total)}}]},o1.dice)}
  else if(a2==="radiant"){mut(useBurst,"Spellfire Burst: Radiant Fire");var o2=rollExpr(radD());show({icon:"sburst",kind:"dmg",title:"Radiant Fire",total:o2.total,brk:o2.brk,note:"Fire or radiant damage to a creature within 30 ft. No attack roll or save.",col:"#ffd35a",dcol:"#ffd35a",el:"radiant"},o2.dice)}
});
$("#amt").addEventListener("keydown",function(e){if(e.key==="Enter")document.querySelector('[data-hp="dmg"]').click()});
var modalFrom=null;
function modal(html){var o=$("#overlay"),sh=$("#sheet");if(o.hidden)modalFrom=document.activeElement;sh.innerHTML=html;o.hidden=false;sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");var h=sh.querySelector("h2");if(h)sh.setAttribute("aria-label",h.textContent);var f=sh.querySelector("button:not([disabled]):not([data-tip])")||sh.querySelector("button:not([disabled])");if(f)f.focus({preventScroll:true})}
function closeModal(){var o=$("#overlay");if(o.hidden)return;o.hidden=true;if(modalFrom&&modalFrom.isConnected&&modalFrom.focus)modalFrom.focus({preventScroll:true});modalFrom=null}
document.addEventListener("keydown",function(e){if(e.key!=="Tab"||$("#overlay").hidden)return;var f=$("#sheet").querySelectorAll("button:not([disabled]),input,select,textarea,[tabindex='0']");if(!f.length)return;var a=f[0],z=f[f.length-1],c=document.activeElement;if(!$("#sheet").contains(c)){e.preventDefault();a.focus()}else if(e.shiftKey&&c===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&c===z){e.preventDefault();a.focus()}});
$("#overlay").addEventListener("click",function(e){if(e.target.id==="overlay"||e.target.dataset.close!=null)closeModal()});
/* Escape closes the top thing only: a window, then a roll, then the card under it. Focus goes back to what opened it. */
function rollOpen(){var r=$("#result");return !!(r&&!r.classList.contains("idle")&&r.parentNode&&r.parentNode.id==="floatres")}
function kbTo(q){var e=document.querySelector(q);if(e)e.focus({preventScroll:true})}
document.addEventListener("keydown",function(e){if(e.key==="Escape"){if(e.defaultPrevented){tipHide();return}if(!$("#overlay").hidden||!$("#rpop").hidden){var rin=$("#rpop").contains(document.activeElement);closeModal();closeReact();if(rin)kbTo("#turn .tok."+ui.rk)}else if(document.body.classList.contains("decide"))keepRoll();else if(poolOn())poolClear();else if(rollOpen())idle();else if(ui.hit)closeHit(true);else if(!$("#logd").hidden)closeLog();else if(ui.invSel!=null||ui.slotSel)invShut(true);else if(ui.abSel||ui.skSel){var pq=ui.abSel?'[data-absel="'+ui.abSel+'"]':'#skl [data-sk="'+ui.skSel+'"]';ui.abSel=ui.skSel=null;renderAbil();renderSkills();kbTo(pq)}else if(ui.cur){var cq='#hot [data-tile="'+ui.cur+'"]',ci=!!document.activeElement.closest("#detail");closeDetail();if(ci)kbTo(cq)}tipHide()}
  /* the Empower choice holds the keyboard until it is made */
  if(document.body.classList.contains("decide")&&(e.key==="Tab"||((e.key==="Enter"||e.key===" ")&&!$("#result").contains(document.activeElement)))){var db=[].slice.call($("#result").querySelectorAll("button:not([disabled])"));if(!db.length)return;e.preventDefault();e.stopPropagation();var di=db.indexOf(document.activeElement);if(e.key==="Tab"&&di>=0)db[(di+(e.shiftKey?db.length-1:1))%db.length].focus();else($("#ract .btn.hot:not([disabled])")||db[0]).focus()}});
renderStatic();
$("#undo").onclick=undo;
function applyZoom(){var z=ui.zoom;Array.prototype.forEach.call(document.querySelectorAll(".layout,.tray,.sheet,.tip,.rpop,.hitp,#floatres,#vitals"),function(e){e.style.zoom=z});$("#zV").textContent=Math.round(z*100)+"%";$("#zV").classList.toggle("auto",!ui.zoomMan);try{if(ui.zoomMan)localStorage.setItem("tlecatl-zoom",String(z))}catch(e){}measure();setTimeout(placeInk,50)}
/* auto size follows the window width; a size picked by hand sticks until the % button resets it to auto */
function autoZoom(){var vw=innerWidth;return vw>=2400?1.4:vw>=1880?1.15:1}
function setZoom(z){ui.zoomMan=true;try{localStorage.setItem("tlecatl-zoom-man","1")}catch(e){}ui.zoom=Math.round(Math.max(.8,Math.min(1.8,z))*10)/10;applyZoom()}
(function(){var z=0,man=false;try{man=localStorage.getItem("tlecatl-zoom-man")==="1";z=parseFloat(localStorage.getItem("tlecatl-zoom"))}catch(e){}ui.zoomMan=!!(man&&z);ui.zoom=ui.zoomMan?z:autoZoom()})();
$("#zDn").onclick=function(){setZoom(ui.zoom-.1)};$("#zUp").onclick=function(){setZoom(ui.zoom+.1)};$("#zV").onclick=function(){ui.zoomMan=false;try{localStorage.removeItem("tlecatl-zoom-man");localStorage.removeItem("tlecatl-zoom")}catch(e){}ui.zoom=autoZoom();applyZoom()};
document.addEventListener("keydown",function(e){var tg=e.target;if(tg&&(tg.tagName==="INPUT"||tg.tagName==="TEXTAREA"||tg.tagName==="SELECT")||e.ctrlKey||e.metaKey)return;if(e.key==="+"||e.key==="=")setZoom(ui.zoom+.1);else if(e.key==="-"||e.key==="_")setZoom(ui.zoom-.1)});
applyZoom();
function trayOn(on){ui.dt=on;document.body.classList.toggle("nodice",!on);try{localStorage.setItem("tlecatl-tray",on?"on":"off")}catch(e){}$("#dtBtn").textContent="Dice tray "+(on?"on":"off");if(!on)poolClear();measure()}
document.body.classList.toggle("nodice",!ui.dt);
$("#dtBtn").onclick=function(){trayOn(!ui.dt);if(ui.dt)closeTray()};
$("#d3Btn").onclick=function(){ui.d3=!ui.d3;try{localStorage.setItem("tlecatl-d3",ui.d3?"on":"off")}catch(e){}this.textContent="3D dice "+(ui.d3?"on":"off")};
var LOGF="all",LKIND={all:["All"],roll:["Rolls",["roll","atk","die"]],spell:["Spells",["cast","dmg"]],hp:["HP",["hurt","heal"]]};
function logIcon(e){if(e.icon&&String(e.icon).indexOf("item:")===0)return IART(e.icon.slice(5));if(e.icon&&byId(e.icon))return ART.art(e.icon,1)||ic(e.icon);var c={hurt:["bolt","#ff4f5e"],heal:["cure","#3fd0a2"],rest:["wis","#a48cff"],die:["die","#ffc24a"],note:["star","#cdb07a"]}[e.k]||[e.icon&&ICO[e.icon]?e.icon:"die",e.col||"#cdb07a"];if(e.icon&&ICO[e.icon]&&!c[0])c[0]=e.icon;return '<svg class="ic" viewBox="0 0 24 24" style="color:'+(e.col||c[1])+'">'+ICO[e.icon&&ICO[e.icon]?e.icon:c[0]]+'</svg>'}
function fmtTime(t){if(!t)return "";var d=new Date(t);return d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}
function renderLog(){var L=$("#logList"),list=S.log.map(function(m){return typeof m==="string"?{k:"note",title:m}:m});
  if(LOGF!=="all")list=list.filter(function(e){return LKIND[LOGF][1].indexOf(e.k)>=0});
  $("#logf").innerHTML=Object.keys(LKIND).map(function(k){return '<button class="chip'+(LOGF===k?" on":"")+'" data-logf="'+k+'">'+LKIND[k][0]+'</button>'}).join("");
  if(!list.length){L.innerHTML='<p class="lempty">Empty. Rolls and spells are listed here.</p>';return}
  var h="",lastR=null;list.forEach(function(e,i){if(e.r!=null&&e.r!==lastR){h+='<div class="lround"><span>Round '+e.r+'</span></div>';lastR=e.r}
    var tot=typeof e.total==="number"?'<div class="len'+(e.k==="hurt"?" neg":e.k==="heal"?" pos":"")+'">'+(e.k==="heal"?"+":"")+e.total+'</div>':"";
    e={k:e.k,cls:e.cls,col:e.col,el:e.el,icon:e.icon,total:e.total,t:e.t,r:e.r,title:nd(e.title||""),brk:e.brk?nd(e.brk):"",note:e.note?nd(e.note):""};h+='<div class="le k-'+e.k+(e.cls?" "+e.cls:"")+'" style="--c:'+(e.col||(e.el&&ELEM[e.el])||"#cdb07a")+';animation-delay:'+Math.min(i*25,300)+'ms"><div class="lei">'+logIcon(e)+'</div><div class="leb"><b>'+esc(e.title||"")+'</b>'+(e.brk?'<small>'+rt(e.brk)+'</small>':'')+(e.note?'<em>'+rt(e.note)+'</em>':'')+'</div>'+tot+'<time>'+fmtTime(e.t)+'</time></div>'});
  L.innerHTML=h}
function openLog(){var d=$("#logd");d.hidden=false;renderLog();void d.offsetWidth;d.classList.add("open")}
function closeLog(){var d=$("#logd");d.classList.remove("open");setTimeout(function(){d.hidden=true},260)}
$("#logBtn").onclick=function(){if($("#logd").hidden)openLog();else closeLog()};
document.addEventListener("click",function(e){var f=e.target.closest("[data-logf]");if(f){LOGF=f.dataset.logf;renderLog();return}if(e.target.closest("#logx"))closeLog();if(e.target.closest("#logclr")){S.log=[];save();renderLog();return}
  if(!$("#logd").hidden&&$("#logd").classList.contains("open")&&document.contains(e.target)&&!e.target.closest("#logd,#logBtn,.tray,#floatres,#result,#tip"))closeLog()});
$("#condBtn").onclick=function(){modal('<h2>Conditions</h2><p>Tap to toggle. Active ones show next to your health.</p><div class="row">'+CONDS.map(function(c){return '<button class="cond'+(S.conds.indexOf(c)>=0?" on":"")+'" data-cond="'+c+'"'+tipAttr(c,CONDTIP[c]||"")+'><span class="cci">'+hi("c_"+c)+'</span>'+c+'</button>'}).join("")+'</div><div class="row"><button class="btn" data-close>Done</button></div>')};
/* an hour passes: everything that lasts a minute or so is over, and the next turn starts fresh */
function hourPassed(){if(S.conc&&(S.concMax||0)<=600){S.conc=null;S.concLeft=null}S.innateOn=false;S.innRounds=0;S.burst=false;S.burstUsed=false;S.turn={A:1,BA:1,R:1};S.round=1;S.mine=true;S.mv=S.dash=0;S.act={};S.slotT="";S.ready=null}
function needHP(what){if(S.hp>0)return false;modal('<h2>'+what+'</h2><p>You need at least 1 HP to start a '+what+'.</p><div class="row"><button class="btn" data-close>Close</button></div>');return true}
function shortRest(out){if(needHP("Short Rest"))return;var ends=[S.innateOn?"Innate Sorcery":"",S.conc||""].filter(Boolean);
  modal('<h2>Short Rest</h2><p>Spend Hit Dice '+rico("hd")+' to heal. Each one is 1d6'+pmT(ABC.CON[3])+'. You have <b>'+S.hd+'</b> left and <b>'+S.hp+' / '+MAXHP+'</b> HP.</p>'+(ends.length?'<p>'+andList(ends)+(ends.length>1?" end":" ends")+' during the hour.</p>':'')+'<div class="row"><button class="btn'+(S.hd<1||S.hp>=MAXHP?"":" hot")+'" id="hdRoll"'+(S.hd<1||S.hp>=MAXHP?" disabled":"")+'>Roll a Hit Die</button><button class="btn'+(S.hd<1||S.hp>=MAXHP?" hot":"")+'" id="srGo">Finish the rest</button></div>'+(LV>=5&&!S.rest5&&S.sp<MAXSP?'<div class="row"><button class="btn" id="srSp"'+tipAttr("Sorcerous Restoration","* Regain Sorcery Points up to half your level\n* Once per Long Rest")+'>Regain '+Math.min(Math.floor(LV/2),MAXSP-S.sp)+' '+rico("sp")+'</button></div>':"")+'<p id="hdOut"></p>');
  var sr=$("#srSp");if(sr)sr.onclick=function(){var g=Math.min(Math.floor(LV/2),MAXSP-S.sp);mut(function(){S.sp+=g;S.rest5=1;ui.flash.sp=1},"Sorcerous Restoration: "+g+" Sorcery Points");shortRest("Regained "+g+" Sorcery "+(g>1?"Points":"Point")+".")};
  if(typeof out==="string")$("#hdOut").textContent=out;
  $("#hdRoll").onclick=function(){var o=rollExpr("1d6"+pm(ABC.CON[3]));mut(function(){S.hd--;S.hp=Math.min(MAXHP,S.hp+Math.max(1,o.total));S.death={s:0,f:0};ui.flash.hd=1},"Hit Die: healed "+o.total);bump("mend");FX.rise($("#orb"),"#3fd0a2",26);shortRest("Rolled "+o.brk+" and healed "+o.total+".")};
  $("#srGo").onclick=function(){closeModal();mut(hourPassed,{k:"rest",title:"Short Rest",brk:"HP "+S.hp+" / "+MAXHP});idle()}}
$("#shortRest").onclick=function(){shortRest()};
/* ---------- D&D Beyond: what to type in there. S.ddb is what his page showed at the last catch up, S.ddbLR a Long Rest since then ---------- */
var CONAME={pp:"Platinum",gp:"Gold",ep:"Electrum",sp:"Silver",cp:"Copper"};
function ddbOf(s,rest){var o={lvl:s.charLvl,hp:s.hp,temp:s.temp,death:s.hp>0||rest?"None":s.death.s+" saved, "+s.death.f+" failed",insp:s.insp?"On":"Off",conds:s.conds.filter(function(c){return !(c==="Invisible"&&s.hid)}).slice().sort().join(", ")||"None",exh:s.exh};
  for(var l in SLOTS)o["s"+l]=Math.max(0,s.used[l]-s.extra[l]);o.sp=3+s.ups.length-s.sp;var me=s===S;o.max=me?MAXHP:20;AB.forEach(function(a){o["a_"+a[0]]=me?a[2]:CHAR.scores[a[0]]});s.learn.forEach(function(x){o["p_"+rowIn(x)[0]]="Add it"});s.drop.forEach(function(x){o["q_"+outName(x.id)]="Take it off"});if(LV>=5)o.dark=1-(s.free.dark==null?1:s.free.dark);o.innate=2-s.innate;o.rebuke=1-s.free.rebuke;o.cure=1-s.free.cure;o.hd=s.charLvl-s.hd;for(var c in CONAME)o["c_"+c]=s.coins[c];
  s.inv.forEach(function(it){o["i_"+it.k]=(o["i_"+it.k]||0)+it.q});return o}
var DDBN={lvl:"Level",max:"Hit Point maximum",dark:"Darkness used",hp:"Hit Points",temp:"Temp HP",death:"Death Saves",insp:"Heroic Inspiration",conds:"Conditions",exh:"Exhaustion",sp:"Sorcery Points used",innate:"Innate Sorcery used",rebuke:"Hellish Rebuke used",cure:"Cure Wounds used",hd:"Hit Dice used"};
function ddbName(k){return DDBN[k]||(k.indexOf("a_")===0?abName(k.slice(2)):/^[pq]_/.test(k)?k.slice(2):"")||(/^s\d$/.test(k)?"Level "+k[1]+" slots used":k.indexOf("c_")===0?CONAME[k.slice(2)]:(ITEMDEF[k.slice(2)]||{n:k}).n)}
function ddbBase(){if(!S.ddb){var f=fresh();["pelt","sdoll"].forEach(function(k){if(!f.inv.some(function(i){return i.k===k}))f.inv.push({k:k,q:1})});return ddbOf(f)}
  return S.ddb}
function ddbRested(b){var o={};for(var k in b)o[k]=b[k];o.hp=MAXHP;o.temp=0;o.death="None";o.exh=Math.max(0,(+b.exh||0)-1);["sp","innate","rebuke","cure","hd"].forEach(function(k){o[k]=0});for(var l in SLOTS)o["s"+l]=0;return o}
function ddbDiff(b){var now=ddbOf(S),L=[],k,w;for(k in now){w=b[k]!=null?b[k]:k==="max"?20:k.indexOf("a_")===0?CHAR.scores[k.slice(2)]:/^[pq]_/.test(k)?"":0;if(String(w)!==String(now[k]))L.push([k,ddbName(k),w,now[k]])}
  for(k in b)if(now[k]==null&&k.indexOf("i_")===0&&b[k])L.push([k,ddbName(k),b[k],0]);return L}
function ddbRows(){var b=ddbBase(),L=[];if(S.ddbLR){L.push(["LR","Long Rest","","Take it there first"]);b=ddbRested(b)}return L.concat(ddbDiff(b))}
function ddbCopy(b){var n={},m;for(m in b)n[m]=b[m];return n}
/* S.ses is where the last check in left off, so a line ticked off in the middle of a session still shows, done, at the end */
function ddbTick(k){var b=ddbBase();if(!S.ses)S.ses={t:0,b:ddbCopy(b)};ui.ddbU[k]={had:b[k]!=null,v:b[k]};if(k==="LR"){S.ddb=ddbRested(b);S.ddbLR=0}else{var n=ddbCopy(b);n[k]=ddbOf(S)[k]||0;S.ddb=n}save();ddbCount()}
function ddbUntick(k){var u=ui.ddbU[k],n=ddbCopy(ddbBase());if(!u)return;if(u.had)n[k]=u.v;else delete n[k];S.ddb=n;save();ddbCount()}
function ddbModal(){ui.ddbDone={};ui.ddbU={};var T=ddbRows(),has={};T.forEach(function(r){has[r[0]]=1});ui.ddbL=T;ui.ddbP=S.ses?ddbDiff(S.ses.b).filter(function(r){return !has[r[0]]}):[];drawDdb()}
function ddbGrp(k){return k==="LR"?0:/^(lvl$|max$|[apqic]_)/.test(k)?1:2}
function drawDdb(){var T=ui.ddbL,P=ui.ddbP,left=T.filter(function(r){return !ui.ddbDone[r[0]]}).length,all=T.length+P.length,t=S.ses&&S.ses.t;
  function row(r,old){var d=old||ui.ddbDone[r[0]];return '<button class="ddbr'+(d?" done":"")+'" data-ddb="'+r[0]+'" aria-pressed="'+!!d+'"'+(old||d&&r[0]==="LR"?" disabled":"")+'><span class="ddbc">'+(d?dic("tick"):"")+'</span><b>'+r[1]+'</b><span class="ddbv">'+(r[2]===""?"":'<small>'+r[2]+'</small>'+dic("to"))+'<em>'+r[3]+'</em></span></button>'}
  modal('<h2>D&D Beyond</h2>'+(all?'<p>'+(left?"Tick each one after it is typed in there.":"All done.")+' <b class="ddbs">'+(t?"Since "+new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})+", ":"")+(all-left)+' of '+all+' done</b></p>'+["","Level, spells and gear","Health and spell slots"].map(function(g,i){var h=T.filter(function(r){return ddbGrp(r[0])===i}).map(function(r){return row(r)}).join("")+P.filter(function(r){return ddbGrp(r[0])===i}).map(function(r){return row(r,1)}).join("");return h?(g?'<h3 class="ddbh">'+g+'</h3>':"")+'<div class="ddbl">'+h+'</div>':""}).join(""):'<p>Everything there matches this sheet.</p>')+
    '<div class="row">'+(left?'<button class="btn hot" data-ddb="all">Mark all done</button>':all?'<button class="btn hot" data-ddb="end"'+tipAttr("End session","* Clears this list\n* The next one starts from here")+'>End session</button>':"")+'<button class="btn" data-close>'+(left?"Later":all?"Close":"Done")+'</button></div>')}
function ddbCount(){var b=$("#ddbBtn"),n=ddbRows().length;if(b)b.innerHTML='D&D Beyond'+(n?' <span class="ddbn">'+n+'</span>':"")}
document.addEventListener("click",function(e){var b=e.target.closest("[data-ddb]");if(!b)return;var k=b.dataset.ddb,sc=$("#sheet").scrollTop;
  if(k==="end"){S.ses={t:Date.now(),b:ddbOf(S)};save();closeModal();show({title:"Session checked in",total:"\u2713",brk:"The next list starts from here.",col:"#cdb07a"});return}
  if(k==="all")ui.ddbL.forEach(function(r){if(!ui.ddbDone[r[0]]){ddbTick(r[0]);ui.ddbDone[r[0]]=1}});else if(ui.ddbDone[k]){ddbUntick(k);delete ui.ddbDone[k]}else{ddbTick(k);ui.ddbDone[k]=1}
  drawDdb();$("#sheet").scrollTop=sc;var f=document.querySelector('#sheet [data-ddb="'+k+'"]:not(:disabled)')||document.querySelector('#sheet [data-ddb="end"]')||document.querySelector("#sheet [data-close]");if(f)f.focus({preventScroll:true})});
/* ---------- things he finds: his own items, kept in S.own and added to ITEMDEF. Names and notes lose anything that could be markup. ---------- */
var OWNT={"Adventuring gear":"","Magic item":"","Potion":"","Scroll":"","Weapon":"hand","Armor":"body"},OWNS=[["","Carried"],["body","Body"],["head","Head"],["neck","Neck"],["cloak","Cloak"],["hands","Hands"],["waist","Waist"],["feet","Feet"],["ring","Ring"],["hand","Held"]];
function ownText(v,n){return String(v==null?"":v).replace(/[<>&"]/g,"").replace(/\s+/g," ").trim().slice(0,n)}
function ownReg(L){L.forEach(function(x){ITEMDEF[x.id]={n:ownText(x.n,60)||"Item",t:OWNT[x.t]!=null?x.t:"Adventuring gear",w:1,h:1,wt:Math.max(0,+x.wt||0),c:"",d:ownText(x.d,400)||"No notes.",stack:1,own:1};if(GEN[x.ic]||GENA[x.ic])ITEMDEF[x.id].ic=x.ic;if(OWNS.some(function(o){return o[0]&&o[0]===x.sl}))ITEMDEF[x.id].sl=x.sl})}
/* simple pictures for anything he finds. The name picks one, then where it is worn, then its kind, and he can change it. Existing art (potion, scroll, rope...) joins the same list. */
var GEN={sword:['Sword','sword|blade|rapier|scimitar|saber|katana|cutlass','<path d="M26 2l4 0 0 4L13 23l-4-4z" fill="url(#aSteel)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M27.500 4.500L12 20" fill="none" stroke="#fff" stroke-width=".7" opacity=".55" stroke-linecap="round"/><path d="M6.500 16.500l9 9" stroke="#1e1006" stroke-width="4" stroke-linecap="round"/><path d="M6.500 16.500l9 9" stroke="#d9a53c" stroke-width="2.400" stroke-linecap="round"/><path d="M10 22l-5 5" stroke="#1e1006" stroke-width="4"/><path d="M10 22l-5 5" stroke="#6b3a1e" stroke-width="2.400"/><circle cx="4.500" cy="27.500" r="2.200" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
axe:['Axe','axe|greataxe|battleaxe|handaxe|halberd|glaive|pick','<path d="M7 30L22 5" stroke="#1e1006" stroke-width="4" stroke-linecap="round"/><path d="M7 30L22 5" stroke="#a06a38" stroke-width="2.400" stroke-linecap="round"/><path d="M16 5c5-5 13-2 14 7-4-1-6 0-9 4z" fill="url(#aSteel)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M18 5.500c4-3 9-1 10.500 4" fill="none" stroke="#fff" stroke-width=".7" opacity=".55" stroke-linecap="round"/><path d="M16 5l-5 2 7 5z" fill="url(#aSteel)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
hammer:['Hammer or mace','hammer|maul|mace|club|flail|morningstar|war ?pick','<path d="M6 29L19 12" stroke="#1e1006" stroke-width="4" stroke-linecap="round"/><path d="M6 29L19 12" stroke="#a06a38" stroke-width="2.400" stroke-linecap="round"/><path d="M12 7l6-5 12 10-5 6z" fill="url(#aSteel)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M14.500 7L18 4.200l9 7.500" fill="none" stroke="#fff" stroke-width=".7" opacity=".55" stroke-linecap="round"/>'],
bow:['Bow','bow|longbow|shortbow','<path d="M7 3c18 1 23 8 21 25" fill="none" stroke="#1e1006" stroke-width="4" stroke-linecap="round"/><path d="M7 3c18 1 23 8 21 25" fill="none" stroke="#b0763e" stroke-width="2.400" stroke-linecap="round"/><path d="M7 3l21 25" stroke="#e8dcc0" stroke-width=".9"/><path d="M4 29L22 10" stroke="#1e1006" stroke-width="2.400"/><path d="M4 29L22 10" stroke="#c9a46a" stroke-width="1.200"/><path d="M26 6l-1.500 6-4.500-4.500z" fill="url(#aSteel)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M3 30l1-5 4 4z" fill="#b03a2a" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
crossbow:['Crossbow','crossbow','<path d="M9 28L23 9" stroke="#1e1006" stroke-width="5" stroke-linecap="round"/><path d="M9 28L23 9" stroke="#9a6234" stroke-width="3.200" stroke-linecap="round"/><path d="M9 4c5-2 18 7 19 17" fill="none" stroke="#1e1006" stroke-width="3.600" stroke-linecap="round"/><path d="M9 4c5-2 18 7 19 17" fill="none" stroke="#b9c4d2" stroke-width="2" stroke-linecap="round"/><path d="M9 4l7 14 12 3" fill="none" stroke="#e8dcc0" stroke-width=".9"/><path d="M13 27l4 3" stroke="#1e1006" stroke-width="2" stroke-linecap="round"/>'],
ammo:['Arrows or bolts','arrow|bolt|dart|ammunition|bullet|quiver|javelin','<g transform="translate(-4 0)"><path d="M10 27V7" stroke="#1e1006" stroke-width="2.400"/><path d="M10 27V7" stroke="#c9a46a" stroke-width="1.200"/><path d="M10 2l3 6h-6z" fill="url(#aSteel)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 22l3 3v5l-3-2-3 2v-5z" fill="#b03a2a" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/></g><g transform="translate(6 0)"><path d="M10 27V7" stroke="#1e1006" stroke-width="2.400"/><path d="M10 27V7" stroke="#c9a46a" stroke-width="1.200"/><path d="M10 2l3 6h-6z" fill="url(#aSteel)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 22l3 3v5l-3-2-3 2v-5z" fill="#b03a2a" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/></g><g transform="translate(16 0)"><path d="M10 27V7" stroke="#1e1006" stroke-width="2.400"/><path d="M10 27V7" stroke="#c9a46a" stroke-width="1.200"/><path d="M10 2l3 6h-6z" fill="url(#aSteel)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 22l3 3v5l-3-2-3 2v-5z" fill="#b03a2a" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/></g>'],
staff:['Staff','staff|quarterstaff','<path d="M7 30L22 9" stroke="#1e1006" stroke-width="4" stroke-linecap="round"/><path d="M7 30L22 9" stroke="#a06a38" stroke-width="2.400" stroke-linecap="round"/><path d="M21 13c-4-5 0-11 5-10 4 1 4 7 0 8" fill="none" stroke="#1e1006" stroke-width="3.600" stroke-linecap="round"/><path d="M21 13c-4-5 0-11 5-10 4 1 4 7 0 8" fill="none" stroke="#a06a38" stroke-width="2" stroke-linecap="round"/><circle cx="24.500" cy="7.500" r="3" fill="#6fb7ff" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
wand:['Wand or rod','wand|rod','<path d="M6 27L22 10" stroke="#1e1006" stroke-width="4" stroke-linecap="round"/><path d="M6 27L22 10" stroke="#7a3f8a" stroke-width="2.400" stroke-linecap="round"/><path d="M6 27l4-4" stroke="#e0b050" stroke-width="2.600" stroke-linecap="round"/><path d="M25 1l1.600 4.400L31 7l-4.400 1.600L25 13l-1.600-4.400L19 7l4.400-1.600z" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
shield:['Shield','shield|buckler','<path d="M16 2l11 4c1 11-3 19-11 24C8 25 4 17 5 6z" fill="url(#aSteel)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 5l8 3c.500 8-2 14-8 18.500C10 22 7.500 16 8 8z" fill="#8f2320" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 5v21.500M8 13h16" stroke="#e0b050" stroke-width="1.600"/><circle cx="16" cy="13" r="2.600" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
armor:['Armor','armor|armour|mail|plate|breastplate|leather|cuirass|scale','<path d="M9 4l3 2c2 2 6 2 8 0l3-2 6 5-3 6-2-1c1 5 1 9 0 14-5 2-11 2-16 0-1-5-1-9 0-14l-2 1-3-6z" fill="url(#aSteel)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 9v19M10 15c4 2 8 2 12 0M10 21c4 2 8 2 12 0" fill="none" stroke="#3c4656" stroke-width="1"/><path d="M9.500 6.500L6 9.500" fill="none" stroke="#fff" stroke-width=".7" opacity=".55" stroke-linecap="round"/>'],
clothes:['Clothes or robe','robe|clothes|shirt|tunic|vestment|dress|outfit|costume','<path d="M11 3c3 3 7 3 10 0l8 5-3 7-3-1 2 15H7l2-15-3 1-3-7z" fill="#3f5fa8" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 6v23" stroke="#e0b050" stroke-width="1.400"/><path d="M8.500 20h15" stroke="#e0b050" stroke-width="1.800"/>'],
helmet:['Helmet','helm|helmet|crown|circlet|headband|diadem','<path d="M4 20C4 9 9 4 16 4s12 5 12 16v7l-7 2v-9H11v9l-7-2z" fill="url(#aSteel)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 4v16" stroke="#e0b050" stroke-width="2.400"/><path d="M7 15c1-4 3-7 6-8" fill="none" stroke="#fff" stroke-width=".7" opacity=".55" stroke-linecap="round"/>'],
hat:['Hat or hood','hat|hood|cap|mask|goggles','<path d="M3 25c4-3 6-3 7-6L17 3l4 6 2 10c1 3 3 3 6 6-6 5-20 5-26 0z" fill="#5a3a86" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 19c4 2 9 2 13 0l.500 3c-4 2-10 2-14.500 0z" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
boots:['Boots','boot|boots|shoes|slippers|sandals','<path d="M10 3h10v14c5 1 9 3 9 8v3H10z" fill="#8a5630" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M9.500 27h20v3h-20z" fill="#3a2010" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 6h10v4H10z" fill="#b0763e" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M13 14v8" fill="none" stroke="#fff" stroke-width=".7" opacity=".55" stroke-linecap="round"/>'],
gloves:['Gloves or bracers','glove|gloves|gauntlet|bracer|bracers','<path d="M9 29V19L6 13c-1-2 2-4 3-2l3 4V5c0-3 3-3 3 0v7V3.500c0-3 3.500-3 3.500 0V12V5c0-3 3-3 3 0v8V8c0-3 3-3 3 0v12l-3 9z" fill="#8a5630" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 23h13.500l-1.500 6H9z" fill="#b0763e" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
belt:['Belt','belt|girdle|sash','<path d="M2 11c9 4 19 4 28 0v9c-9 4-19 4-28 0z" fill="#8a5630" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><rect x="10" y="10" width="12" height="13" rx="2" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><rect x="13" y="13" width="6" height="7" rx="1" fill="#5a3418" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 16.500h7" stroke="#1e1006" stroke-width="1.600"/>'],
cloak:['Cloak','cloak|cape|mantle|shawl','<path d="M16 3c4 0 6 2 6 5 6 6 7 14 7 21-8-3-18-3-26 0 0-7 1-15 7-21 0-3 2-5 6-5z" fill="#2f6b46" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M12 10c-3 6-4 12-4 17M20 10c3 6 4 12 4 17M16 11v16" fill="none" stroke="#143a24" stroke-width="1"/><circle cx="16" cy="9" r="2.600" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
amulet:['Amulet','amulet|necklace|pendant|periapt|medallion|brooch|locket|talisman|scarab','<path d="M5 3c1 10 6 14 11 15 5-1 10-5 11-15" fill="none" stroke="#1e1006" stroke-width="2.800"/><path d="M5 3c1 10 6 14 11 15 5-1 10-5 11-15" fill="none" stroke="#e0b050" stroke-width="1.400" stroke-dasharray="1.500 1"/><circle cx="16" cy="23" r="6" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="16" cy="23" r="3.200" fill="#c2303f" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
ring:['Ring','ring|band|signet','<circle cx="16" cy="20" r="8.500" fill="none" stroke="#1e1006" stroke-width="5"/><circle cx="16" cy="20" r="8.500" fill="none" stroke="#e0b050" stroke-width="3.200"/><path d="M16 2l5 5-5 6-5-6z" fill="#6fb7ff" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M11 7h10" stroke="#fff" stroke-width=".6" opacity=".7"/>'],
gem:['Gem','gem|jewel|diamond|ruby|emerald|sapphire|pearl|opal|amethyst|crystal|stone|shard','<path d="M9 5h14l7 8-14 16L2 13z" fill="#3fae7e" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 5l3 8 4 16 4-16 3-8M2 13h28M12 13l4-8 4 8" fill="none" stroke="#d6ffe9" stroke-width=".8" opacity=".8"/>'],
coins:['Coins or treasure','coin|coins|gold|treasure|purse|money','<ellipse cx="12" cy="25" rx="9" ry="3.600" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="12" cy="21" rx="9" ry="3.600" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="12" cy="17" rx="9" ry="3.600" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="23" cy="11" r="7" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="23" cy="11" r="4.600" fill="none" stroke="#8a5a12" stroke-width=".9"/>'],
key:['Key','key|lockpick','<circle cx="10" cy="10" r="6" fill="none" stroke="#1e1006" stroke-width="5"/><circle cx="10" cy="10" r="6" fill="none" stroke="#d9a53c" stroke-width="3"/><path d="M14.500 14.500L28 28M23 23l4-4M19 19l3-3" stroke="#1e1006" stroke-width="5" stroke-linecap="round"/><path d="M14.500 14.500L28 28M23 23l4-4M19 19l3-3" stroke="#d9a53c" stroke-width="3" stroke-linecap="round"/>'],
food:['Food','food|bread|meat|cheese|apple|fruit|pie|cake|fish|egg|meal|jerky|stew','<path d="M16 9c-6-4-13 0-12 8 1 8 7 13 12 11 5 2 11-3 12-11 1-8-6-12-12-8z" fill="#c2303f" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 9c0-4 1-6 3-7" fill="none" stroke="#4a2a12" stroke-width="2" stroke-linecap="round"/><path d="M18 6c3-4 7-3 9-2-2 4-6 5-9 2z" fill="#4f8f3a" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M8 14c0-2 1-3 3-3.500" fill="none" stroke="#fff" stroke-width=".7" opacity=".55" stroke-linecap="round"/>'],
herb:['Herb or plant','herb|plant|flower|leaf|root|mushroom|seed|moss|berry|berries','<path d="M16 30V12" stroke="#2c5a24" stroke-width="2.400" stroke-linecap="round"/><path d="M16 13C10 12 9 6 16 1c7 5 6 11 0 12z" fill="#5da345" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M15 21C8 22 4 18 4 11c7 0 11 4 11 10z" fill="#4f8f3a" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M17 25c7 1 11-3 11-10-7 0-11 4-11 10z" fill="#4f8f3a" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
drink:['Drink','ale|wine|beer|mead|drink|tea|coffee|juice|rum|whiskey|tankard|mug|cup|goblet','<path d="M22 12h3c5 0 5 11 0 11h-3" fill="none" stroke="#1e1006" stroke-width="4"/><path d="M22 12h3c5 0 5 11 0 11h-3" fill="none" stroke="#a06a38" stroke-width="2.200"/><path d="M6 8h17v21H6z" fill="url(#aWood)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M6 13h17M6 25h17" stroke="#b9c4d2" stroke-width="2"/><path d="M5 9c-1-4 3-5 5-4 1-3 6-3 7 0 4-2 8 1 6 4z" fill="#fff3d6" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
bottle:['Bottle or vial','bottle|vial|poison|antitoxin|acid|elixir|philter|perfume|holy water|ink|flask|jar','<path d="M13 3h6v7c6 3 8 7 8 12 0 5-4 8-11 8S5 27 5 22c0-5 2-9 8-12z" fill="#cfe3d8" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M6.500 19h19c1 6-3 9.500-9.500 9.500S5.500 25 6.500 19z" fill="#5fae3f"/><rect x="12" y="1" width="8" height="4" rx="1" fill="url(#aWood)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 17c.500-2 2-4 4-5" fill="none" stroke="#fff" stroke-width=".7" opacity=".55" stroke-linecap="round"/>'],
lantern:['Lantern or candle','lantern|lamp|candle|light','<path d="M9 8c0-8 14-8 14 0" fill="none" stroke="#1e1006" stroke-width="2"/><path d="M8 8h16l2 4H6z" fill="#5a4630" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><rect x="8" y="12" width="16" height="14" fill="#ffe6a0" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 14c4 4 3 9 0 10-3-1-4-6 0-10z" fill="#ff9a3a"/><path d="M12 12v14M20 12v14" stroke="#1e1006" stroke-width="1"/><path d="M6 26h20v4H6z" fill="#5a4630" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
tools:['Tools','tool|tools|kit|supplies|utensils|hammer and|piton|chisel|saw|shovel|needle','<path d="M4 27L19 12" stroke="#1e1006" stroke-width="5" stroke-linecap="round"/><path d="M4 27L19 12" stroke="#b9c4d2" stroke-width="3" stroke-linecap="round"/><path d="M18 9c0-5 4-7 8-6l-4 4 3 3 4-4c1 5-2 8-7 8z" fill="url(#aSteel)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M28 28L12 12" stroke="#1e1006" stroke-width="5" stroke-linecap="round"/><path d="M28 28L17 17" stroke="#b03a2a" stroke-width="3.200" stroke-linecap="round"/><path d="M15 15L6 6" stroke="#b9c4d2" stroke-width="2.200" stroke-linecap="round"/>'],
music:['Instrument','lute|lyre|flute|drum|horn|harp|viol|bagpipes|pipe|instrument|bell','<path d="M17 15L27 5" stroke="#1e1006" stroke-width="5" stroke-linecap="round"/><path d="M17 15L27 5" stroke="#7a4a24" stroke-width="3.200" stroke-linecap="round"/><path d="M25 2l5 5" stroke="#1e1006" stroke-width="2.600" stroke-linecap="round"/><path d="M8 13c4-3 7-1 7 1 2 0 5 4 2 9-3 6-10 8-13 5S2 17 8 13z" fill="url(#aWood)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="11.500" cy="19.500" r="2.800" fill="#2a1206"/><path d="M8 24L25 7" stroke="#fff3d6" stroke-width=".8"/>'],
map:['Map','map|chart|plans','<path d="M3 7l8-3 10 3 8-3v21l-8 3-10-3-8 3z" fill="#ead6a6" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M11 4v21M21 7v21" stroke="#a8864e" stroke-width=".9"/><path d="M6 20c4-6 8 2 12-4s4-4 5-5" fill="none" stroke="#8e1912" stroke-width="1.600" stroke-dasharray="2.400 1.800"/><path d="M22 9l4 4M26 9l-4 4" stroke="#8e1912" stroke-width="1.800"/>'],
letter:['Letter or note','letter|note|contract|deed|papers|paper|document|journal page','<path d="M3 8h26v18H3z" fill="#efe0bb" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M3 8l13 11L29 8" fill="none" stroke="#8a6a3a" stroke-width="1.200"/><circle cx="16" cy="19" r="4" fill="#b3261e" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
bag:['Bag or pouch','bag|pouch|sack|backpack|satchel|haversack|pack|case','<path d="M9 11C3 17 3 29 10 29h12c7 0 7-12 1-18z" fill="#8a5630" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 11L6 5l6 2 4-4 4 4 6-2-3 6z" fill="#a87443" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 11h14" stroke="#e0b050" stroke-width="2.400" stroke-linecap="round"/>'],
chest:['Chest or box','chest|box|crate|barrel|coffer|strongbox','<path d="M3 14C3 6 7 4 11 4h10c4 0 8 2 8 10z" fill="url(#aWood)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M3 14h26v14H3z" fill="url(#aWood)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M3 14h26M8 4.800V28M24 4.800V28" stroke="#d9a53c" stroke-width="2"/><rect x="13" y="12" width="6" height="7" rx="1" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/>'],
trinket:['Trinket or statue','trinket|statue|statuette|figurine|idol|totem|doll|toy|carving|skull|bone|tooth|claw','<path d="M9 26c0-6 2-8 4-9-3-1-5-4-4-8 1-5 13-5 14 0 1 4-1 7-4 8 2 1 4 3 4 9z" fill="#7f8a94" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M6 26h20v4H6z" fill="#59636c" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="13" cy="10" r="1.500" fill="#2a1206"/><circle cx="19" cy="10" r="1.500" fill="#2a1206"/><path d="M13 14h6" stroke="#2a1206" stroke-width="1.200"/>'],
orb:['Orb or magic thing','orb|sphere|globe|eye|cube|bead|figment|relic|artifact|magic','<path d="M8 25h16l3 5H5z" fill="url(#aGold)" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="16" cy="14" r="11.500" fill="#5a3fa8" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="16" cy="14" r="8" fill="#8f78ea" opacity=".6"/><path d="M9 11c1-3 3-5 6-6" fill="none" stroke="#fff" stroke-width="1.600" opacity=".8" stroke-linecap="round"/><path d="M17 9l1.200 3.300 3.300 1.200-3.300 1.200L17 18l-1.200-3.300-3.300-1.200 3.300-1.200z" fill="#ffe9a8"/>'],
bomb:['Bomb or powder','bomb|grenade|powder|explosive|smoke|alchemist','<circle cx="14" cy="19" r="11" fill="#3a3f48" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M18 5l6 5-3 4-6-5z" fill="#59636c" stroke="#1e1006" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="M22 7c2-4 4-3 6-5" fill="none" stroke="#c9a46a" stroke-width="1.800" stroke-linecap="round"/><path d="M29 0l.8 2.200L32 3l-2.200.8L29 6l-.8-2.200L26 3l2.200-.8z" fill="#ff9a3a"/><path d="M7 17c1-3 3-5 5-5.500" fill="none" stroke="#fff" stroke-width=".7" opacity=".55" stroke-linecap="round"/>']};
var GENA={spear:["Spear","spear|lance|pike|trident"],dagger:["Dagger","dagger|knife|dirk|stiletto|sickle"],potion:["Potion","potion"],parch:["Scroll","scroll|parchment"],book:["Book","book|tome|grimoire|spellbook|manual|journal|diary"],torch:["Torch","torch"],rope:["Rope","rope|chain|net|string"],waterskin:["Waterskin","waterskin|canteen"],holy:["Holy symbol","holy symbol|symbol|emblem|reliquary|rosary|prayer"]};
function genArt(g){return GEN[g]?'<svg class="iart" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid meet">'+GEN[g][2]+'</svg>':GENA[g]?IART(g):""}
function genName(g){return (GEN[g]||GENA[g]||["Item"])[0]}
/* the last matching word wins, so "Potion of Fire" is a potion and "Fire Sword" is a sword: the word before "of" counts most */
function genPick(n,t,sl){n=String(n||"").toLowerCase();var head=n.split(/ of | with | for /)[0],best="",at=-1;[head,n].forEach(function(txt){if(best)return;[GEN,GENA].forEach(function(L){Object.keys(L).forEach(function(k){var m,re=new RegExp("(?:^|[^a-z])(?:[a-z]*?)("+L[k][1]+")(?:s|es)?(?![a-z])","g"),w=0;while((m=re.exec(txt))&&w++<9){var e=m.index+m[0].length,whole=new RegExp("(?:^|[^a-z])(?:"+L[k][1]+")(?:s|es)?$").test(m[0]);var v=e*2+(whole?1:0);if((whole||m[1].length>3)&&v>at){at=v;best=k}}})})});
  return best||{head:"helmet",neck:"amulet",cloak:"cloak",hands:"gloves",waist:"belt",feet:"boots",ring:"ring"}[sl]||{Potion:"potion",Scroll:"parch",Weapon:"sword","Magic item":"orb",Armor:"armor"}[t]||"bag"}
function ownArt(k){var D=ITEMDEF[k];return D&&D.own?genArt(D.ic||genPick(D.n,D.t,D.sl)):""}
function ownModal(i,err){ui.ownIc="";var it=i==null?null:S.inv[i],x=it&&S.own.filter(function(o){return o.id===it.k})[0]||{n:"",d:"",t:"Adventuring gear",sl:"",wt:0};ui.ownI=i==null?null:i;ui.ownIc=x.ic||"";
  modal('<div class="lu"><h2>'+(it?"Edit item":"New item")+'</h2><div class="ownt"><button class="ownp" id="ownP" data-own="pic" aria-label="Change the picture" aria-expanded="false"></button><label class="luf"><span>Name</span><input id="ownN" maxlength="60" autocomplete="off" value="'+esc(x.n)+'"></label></div><div class="owng" id="ownG" hidden></div><label class="luf"><span>What it does</span><textarea id="ownD" rows="3" maxlength="400">'+esc(x.d||"")+'</textarea></label>'+
    '<div class="lufs"><label class="luf"><span>Kind</span><select id="ownT">'+Object.keys(OWNT).map(function(t){return '<option'+(t===x.t?" selected":"")+'>'+t+'</option>'}).join("")+'</select></label><label class="luf"><span>Goes on</span><select id="ownS">'+OWNS.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===(x.sl||"")?" selected":"")+'>'+o[1]+'</option>'}).join("")+'</select></label>'+
    (it?"":'<label class="luf"><span>How many</span><input id="ownQ" type="number" min="1" max="999" value="1"></label>')+'<label class="luf"><span>Weight, lb each</span><input id="ownW" type="number" min="0" max="999" step="0.1" value="'+(x.wt||0)+'"></label></div><p class="lus luerr" role="alert">'+(err||"")+'</p><div class="row lunav"><button class="btn" data-close>Cancel</button><button class="btn hot" data-own="save">'+(it?"Save":"Add it")+'</button></div></div>');ownPic();["ownN","ownT","ownS"].forEach(function(q){$("#"+q).addEventListener("input",ownPic)});$("#ownN").focus({preventScroll:true})}
function ownPic(){var b=$("#ownP");if(b)b.innerHTML=genArt(ui.ownIc||genPick($("#ownN").value,$("#ownT").value,$("#ownS").value))+"<small>Change</small>"}
function ownGrid(){var g=$("#ownG"),o=g.hidden;g.hidden=!o;$("#ownP").setAttribute("aria-expanded",String(o));if(o){g.innerHTML=Object.keys(GEN).concat(Object.keys(GENA)).map(function(k){return '<button data-own="ic:'+k+'" aria-label="'+genName(k)+'" title="'+genName(k)+'">'+genArt(k)+'</button>'}).join("");g.querySelector("button").focus({preventScroll:true})}}
function ownSave(){var n=ownText($("#ownN").value,60),d=ownText($("#ownD").value,400),t=$("#ownT").value,sl=$("#ownS").value,wt=Math.max(0,Math.min(999,+$("#ownW").value||0)),q=$("#ownQ")?Math.max(1,Math.min(999,Math.floor(+$("#ownQ").value)||1)):1,i=ui.ownI;
  if(!n){$("#sheet .luerr").textContent="Give it a name.";$("#ownN").focus();return}
  if(i!=null){var id=S.inv[i].k;closeModal();mut(function(){S.own.forEach(function(o){if(o.id===id){o.n=n;o.d=d;o.t=t;o.sl=sl;o.wt=wt;o.ic=ui.ownIc}});ownReg(S.own);var it=S.inv[i];if(it.g==="worn"&&!accepts(it.s,id)){var sp0=findSpot(id,i);if(sp0){it.g=sp0.g;it.x=sp0.x;it.y=sp0.y;delete it.s}}},{k:"note",icon:"item:"+id,title:"Changed "+n});renderInv();return}
  /* a name he already carries, or one the sheet knows, joins that item */
  var known=Object.keys(ITEMDEF).filter(function(k){var D=ITEMDEF[k];return D.n.toLowerCase()===n.toLowerCase()||(D.sn||"").toLowerCase()===n.toLowerCase()})[0],k=known||"o_"+Date.now().toString(36);
  if(!known)ITEMDEF[k]={w:1,h:1};var home=ITEMDEF[k].stack?S.inv.filter(function(z){return z.k===k&&z.g!=="worn"})[0]:null,sp=home||findSpot(k);if(!sp){if(!known)delete ITEMDEF[k];$("#sheet .luerr").textContent="No room in your bags. Make space first.";return}
  closeModal();mut(function(){if(!known){S.own.push({id:k,n:n,d:d,t:t,sl:sl,wt:wt,ic:ui.ownIc});ownReg(S.own)}if(home)home.q+=q;else{home={k:k,g:sp.g,x:sp.x,y:sp.y,q:ITEMDEF[k].stack?q:1};S.inv.push(home)}ui.slotSel=null;ui.invUse=null;ui.invSel=S.inv.indexOf(home)},{k:"note",icon:"item:"+k,title:"Added "+ITEMDEF[k].n+(q>1?" ×"+q:"")});renderInv();bringIntoView(document.querySelector("#invd .idc"))}
document.addEventListener("click",function(e){var b=e.target.closest("[data-own]");if(!b)return;var p=b.dataset.own.split(":"),i=+p[1];
  if(p[0]==="new")ownModal(null);else if(p[0]==="edit")ownModal(i);else if(p[0]==="save")ownSave();else if(p[0]==="pic")ownGrid();else if(p[0]==="ic"){ui.ownIc=p[1];ownPic();$("#ownG").hidden=true;$("#ownP").setAttribute("aria-expanded","false");$("#ownP").focus({preventScroll:true})}
  else if(p[0]==="del"&&S.inv[i]){var n=ITEMDEF[S.inv[i].k].n;mut(function(){S.inv.splice(i,1);ui.invSel=ui.invUse=ui.slotSel=null},{k:"note",icon:"item:"+S.inv[i].k,title:"Removed "+n});renderInv();show({title:"Removed "+n,total:"\u2713",brk:"",col:"#cdb07a",actions:[{label:"Undo",cls:"ghost",keep:1,fn:undo}]})}});
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.id==="ownN"){e.preventDefault();ownSave()}});
/* ---------- levels: everything that grows. S.ups is one record for each level after 3, S.learn the spells picked, S.drop the ones traded away, S.mms Metamagic learned later.
   derive() works out every number from those and the CHARACTER block, so nothing else has to know what level this is. ---------- */
//@data spellbook
/* always prepared later on, in the same shape as BOOK. Facts from the wiki pages of the 2024 rules, checked December 26, 2026 */
var GIFTROW=[
["Aura of Vitality",3,"Abjuration","A","Self, 30 ft","VC",10,{d:"2d6",heal:1},"When you cast it, and at the start of each of your turns, one creature within 30 ft regains 2d6 HP."],
["Fire Shield",4,"Evocation","A","Self","V",100,{d:"2d8",pick:["fire","cold"],later:1,e:"fire"},"Warm: Resistance to Cold, and a creature within 5 ft that hits you in melee takes 2d8 fire. Chill: Resistance to Fire, and 2d8 cold."],
["Wall of Fire",4,"Evocation","A","120 ft","VC",10,{s:"DEX",h:1,d:"5d8",u:"1d8",e:"fire"},"A wall 60 ft long and 20 ft high, or a ring 20 ft across. One side burns anyone who ends a turn within 10 ft of it."],
["Greater Restoration",5,"Abjuration","A","Touch","V",0,{cost:"diamond dust worth 100 gp, which is used up"},"Ends one: an Exhaustion level, Charmed or Petrified, a curse, a lowered ability score or a lowered HP maximum."],
["Flame Strike",5,"Evocation","A","60 ft","V",0,{s:"DEX",h:1,d:"10d6",u:"2d6",e:"fire",dt:"fire and radiant"},"A column 10 ft in radius and 40 ft high. Half of the damage is fire and half is radiant."]];
var GIFT={5:["Aura of Vitality","Dispel Magic","Darkness"],6:["Counterspell"],7:["Fire Shield","Wall of Fire"],9:["Greater Restoration","Flame Strike"]};
/* cantrips known, spells prepared, slots of each level */
var LVT={3:[4,6,[4,2]],4:[5,7,[4,3]],5:[5,9,[4,3,2]],6:[5,10,[4,3,3]],7:[5,11,[4,3,3,1]],8:[5,12,[4,3,3,2]],9:[5,14,[4,3,3,3,1]],10:[6,15,[4,3,3,3,2]],11:[6,16,[4,3,3,3,2,1]],12:[6,16,[4,3,3,3,2,1]],13:[6,17,[4,3,3,3,2,1,1]],14:[6,17,[4,3,3,3,2,1,1]],15:[6,18,[4,3,3,3,2,1,1,1]],16:[6,18,[4,3,3,3,2,1,1,1]],17:[6,19,[4,3,3,3,2,1,1,1,1]],18:[6,20,[4,3,3,3,3,1,1,1,1]],19:[6,21,[4,3,3,3,3,2,1,1,1]],20:[6,22,[4,3,3,3,3,2,2,1,1]]};
var ROM=["","I","II","III","IV","V","VI","VII","VIII","IX"],MKCOST=[0,2,3,5,6,7];
var BASE_C=["sburst","bward","cflames","retrieve"],BASE_P=["bhands","cbolt","flife","dmagic"];
var ASI=[4,8,12,16,19],MMLV=[10,17];
var MMS=[["Careful Spell",1,"Up to your Charisma modifier of targets succeed on their save, and take nothing where a success means half."],["Distant Spell",1,"Doubles the range, or makes Touch 30 ft."],["Extended Spell",1,"Doubles a duration of 1 minute or longer, up to 24 hours, with Advantage on saves to keep Concentration."],["Heightened Spell",2,"One target has Disadvantage on its save."],["Quickened Spell",2,"An Action spell becomes a Bonus Action. No other level 1 or higher spell this turn."],["Seeking Spell",1,"Reroll a spell attack that missed, and keep the new roll."],["Subtle Spell",1,"No words, gestures or cheap materials."],["Twinned Spell",1,"A spell that takes one more target from a higher slot counts as one level higher for that."]];
/* what each level brings, for the Traits tab and the level window. [group, name, icon, color, tag, text] */
var LVF={5:[[0,"Sorcerous Restoration","font","radiant","@rest5","* Short Rest: regain {sp} up to half your level\n* Once per Long Rest"]],
  6:[[1,"Absorb Spells","ring","ward","Always prepared","* Counterspell is always prepared\n* When a target fails its save against it, you regain 1d4 {sp}"]],
  7:[[0,"Sorcery Incarnate","innate","arcane","Costs 2 {sp}","* With no Innate Sorcery uses left, 2 {sp} turns it on\n* While it is on, up to two Metamagic options on each spell"]],
  14:[[1,"Honed Spellfire","sburst","fire","Always on","* Bolstering Flames adds your level to the temp HP\n* Radiant Fire deals 1d8"]],
  18:[[1,"Crown of Spellfire","sun","radiant","1 per Long Rest, or 5 {sp}","* Comes on with Innate Sorcery\n* Fly 60 ft, and hover\n* Once per turn when an attack hits you, roll up to CHA Hit Dice {hd} and take that much less\n* A save for half damage means none on a success, half on a failure"]],
  20:[[0,"Arcane Apotheosis","empower","arcane","Always on","* While Innate Sorcery is on, one Metamagic option each turn costs no {sp}"]]};
var LV=3,MAXSL=2,lvSig=null,SP0=SPELLS.slice(),FEATS0=JSON.parse(JSON.stringify(FEATS)),BOOKSP={};
SP0.forEach(function(s){s.sum0=s.sum});
(function(){ICO.L=DOIC.ready;TIME.L="Longer";
  var G={Abjuration:["#5aa8ff",DOIC.dodge],Conjuration:["#ffb84d",'<ellipse cx="12" cy="12" rx="9" ry="6"/><ellipse cx="12" cy="12" rx="5" ry="3"/><path d="M12 2v4M12 18v4"/>'],Divination:["#9fd8e8",'<path d="M2 12s3.500-6 10-6 10 6 10 6-3.500 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'],Enchantment:["#ff8ac4",'<path d="M12 20S4 15 4 9.500A4 4 0 0 1 12 8a4 4 0 0 1 8 1.500C20 15 12 20 12 20z"/>'],Evocation:["#ff9a5a",'<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.500 3.500M15.500 15.500L19 19M19 5l-3.500 3.500M8.500 15.500L5 19"/><circle cx="12" cy="12" r="2.500" fill="currentColor"/>'],Illusion:["#b79cff",'<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6" stroke-dasharray="3 2.500"/>'],Necromancy:["#a8c08a",'<path d="M12 3c-5 0-8 3-8 7 0 3 1.500 4.500 3 5.500V19h10v-3.500c1.500-1 3-2.500 3-5.500 0-4-3-7-8-7z"/><circle cx="9" cy="11" r="1.800" fill="currentColor"/><circle cx="15" cy="11" r="1.800" fill="currentColor"/>'],Transmutation:["#5fd0a8",'<path d="M4 9h13l-4-4M20 15H7l4 4"/>']};
  for(var k in G){COL[k]=G[k][0];ICO["s_"+k]=G[k][1]}
  ELEM.necrotic="#a8c08a";ICO.e_necrotic=ICO.s_Necromancy;ICO.e_force=ICO.s_Evocation;ICO.e_radiant=ICO.star;
  for(var e in ELEM)if(!COL[e]&&ELEM[e])COL[e]=ELEM[e]})();
function addDice(a,b,n){if(!b||n<1)return a;var x=a.split("d"),y=b.split("d");return x[1]===y[1]?(+x[0]+n*y[0])+"d"+x[1]:a+"+"+n*y[0]+"d"+y[1]}
function pm(n){return n>0?"+"+n:n<0?"-"+(-n):""}
function pmT(n){return n>0?" + "+n:n<0?" \u2212 "+(-n):""}
function rowOf(n){for(var i=0;i<BOOK.length;i++)if(BOOK[i][0]===n)return BOOK[i];for(i=0;i<GIFTROW.length;i++)if(GIFTROW[i][0]===n)return GIFTROW[i];return null}
/* turns a row into the same kind of object as the spells above */
function mkSpell(row){var q=row[7]||{},n=row[0],lv=row[1],id="b_"+n.toLowerCase().replace(/[^a-z]+/g,""),sig=JSON.stringify(row);if(BOOKSP[id]&&BOOKSP[id].sig===sig)return BOOKSP[id];
  var s={id:id,row:row,sig:sig,book:1,name:n,lvl:lv,school:row[2],time:TIME[row[3]]?row[3]:"L",tl:row[3],range:row[4],sorc:1,v:row[5].indexOf("V")>=0,an:"a-pulse",t:q.e&&COL[q.e]?q.e:q.heal?"heal":row[2],sum:row[8]+(q.cost?" Needs "+q.cost+".":"")};
  if(row[5].indexOf("C")>=0)s.conc=1;if(row[5].indexOf("R")>=0)s.ritual=1;if(q.a)s.atk=HIT;if(q.s)s.save=q.s;if(q.h)s.half=1;if(q.heal)s.heal=1;if(q.pick)s.pick=q.pick;if(q.later)s.later=1;if(q.x)s.x=q.x;
  if(q.u||q.d==="darts"||/slot level|higher slot/.test(row[8]))s.up=1;if(q.chk)Object.defineProperty(s,"util",{enumerable:true,get:function(){return "1d20"+pm(CHA)}});
  if(q.d){s.el=q.e||(q.heal?"heal":"phys");s.dtype=q.heal?"healing":q.dt||q.e;
    s.dmg=q.d==="true"?function(){return "1d6"+(cdice()>1?"+"+(cdice()-1)+"d6":"")+pm(CHA)}:q.d==="darts"?function(l){return (2+l)+"d4+"+(2+l)}:lv===0?function(){var x=q.d.split("d");return x[0]*cdice()+"d"+x[1]}:function(l){return addDice(q.d,q.u,l-lv)+(q.mod?pm(CHA):"")}}
  TL[id]=s.sum;CDUR[id]=row[6]||10;ICO[id]=GLYPH[n]?GLYPH[n]:q.e&&ICO["e_"+q.e]?ICO["e_"+q.e]:q.heal?ICO.cure:ICO["s_"+row[2]]||ICO.star;if((q.d&&!q.heal)||q.s)OFF[id]=1;
  BOOKSP[id]=s;return s}
["Flame Blade","Dragon's Breath"].forEach(function(n){rowOf(n)[7].later=1});
var GLYPH={"Darkness":'<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z" fill="currentColor"/>',"Mage Armor":'<path d="M8 3L3 6l2 5 2-1v11h10V10l2 1 2-5-5-3c-1 2-7 2-8 0z"/><path d="M12 9v9"/>',"Fly":DOIC.stand,"Haste":DOIC.dash,"Expeditious Retreat":DOIC.dash,"Misty Step":DOIC.disengage,"Mirror Image":ICO.s_Illusion,"Knock":DOIC.utilize,"See Invisibility":ICO.s_Divination,"Magic Missile":'<path d="M3 20L12 11M9 21l8-8M3 14l8-8"/><path d="M12 11l1-4 3 3zM17 13l1-4 3 3zM11 6l1-4 3 3z" fill="currentColor"/>',"Invisibility":DOIC.hide,"Sleep":'<path d="M5 6h7l-7 8h7M14 12h5l-5 6h5"/>'};
function bookArt(sp,cls){var c=COL[sp.t]||"#cdb07a";return '<svg class="art n2 bka '+(cls||"")+'" viewBox="0 0 64 64" aria-hidden="true" style="color:'+c+'"><circle cx="32" cy="32" r="25" fill="#160a08"/><circle cx="32" cy="32" r="25" fill="'+c+'" opacity=".3"/><circle cx="32" cy="26" r="16" fill="'+c+'" opacity=".22"/><circle cx="32" cy="32" r="25" fill="none" stroke="'+c+'" stroke-width="2"/><circle cx="32" cy="32" r="21.500" fill="none" stroke="'+c+'" stroke-width=".8" stroke-dasharray="1.500 3" opacity=".8"/><g transform="translate(14.500 14.500) scale(1.460)" fill="none" stroke="#fff6e6" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" color="#fff6e6">'+ICO[sp.id]+'</g></svg>'}
/* long names break only where they need to, and without a hyphen */
function tlName(sp){return sp.short||(sp.book?sp.name.replace(/[A-Za-z]{10,}/g,function(w){var m=Math.ceil(w.length/2);return w.slice(0,m)+"&shy;"+w.slice(m)}):sp.name)}
function learned(kind){return S.learn.filter(function(x){return (rowIn(x)[1]===0)===(kind==="c")})}
function rowIn(x){return x.row||rowOf(x.n)||["?",0,"Evocation","A","","",0,{},""]}
function dropped(id,lv){return S.drop.some(function(x){return x.id===id&&!(lv>x.lv)})}
/* how many are chosen now, against how many the class allows */
function openPicks(kind,L){var base=(kind==="c"?BASE_C:BASE_P).filter(function(i){return !dropped(i)}).length;return Math.max(0,LVT[L||LV][kind==="c"?0:1]-base-learned(kind).filter(function(x){return !dropped(mkSpell(rowIn(x)).id,x.lv)}).length)}
function derive(){var sig=JSON.stringify([S.ups,S.learn,S.drop,S.mms]);S.charLvl=3+S.ups.length;if(sig===lvSig)return;lvSig=sig;ui.lvDraw=1;
  LV=S.charLvl;PB=2+(LV>4)+(LV>8)+(LV>12)+(LV>16);var sc={},k;for(k in CHAR.scores)sc[k]=CHAR.scores[k];S.ups.forEach(function(u){(u.ab||[]).forEach(function(a){if(sc[a]!=null)sc[a]++})});
  AB.forEach(function(a){a[2]=sc[a[0]];a[3]=Math.floor((a[2]-10)/2);a[4]=a[3]+(a[5]?PB:0)});
  SKILLS.forEach(function(s){s[2]=ABC[s[1]][3]+(s[3]?PB:0)+(CHAR.skillExpert.indexOf(s[0])>=0?PB:0)+(CHAR.skillBonus[s[0]]||0)});
  var str=ABC.STR[3],dex=ABC.DEX[3],con=ABC.CON[3],fin=Math.max(str,dex);CHA=ABC.CHA[3];HIT=PB+CHA;DC=8+HIT;MAXSP=LV;MAXHP=14+LV*con+S.ups.reduce(function(t,u){return t+(+u.hp||4)},0);
  var T=LVT[LV][2];MAXSL=T.length;for(k in SLOTS)delete SLOTS[k];T.forEach(function(n,i){SLOTS[i+1]=n});
  /* the spells */
  SPELLS.length=0;var seen={};function add(s,lv){if(!seen[s.id]&&!dropped(s.id,lv)){seen[s.id]=1;SPELLS.push(s)}}
  SP0.forEach(function(s){add(s)});S.learn.forEach(function(x){add(mkSpell(rowIn(x)),x.lv)});for(k in GIFT)if(LV>=+k)GIFT[k].forEach(function(n){var s=mkSpell(rowOf(n));if(n==="Darkness")s.free="dark";if(!seen[s.id]){seen[s.id]=1;SPELLS.push(s)}});
  SPELLS.sort(function(a,b){return Math.max(0,a.lvl)-Math.max(0,b.lvl)});
  SPELLS.forEach(function(s){if(s.atk!=null&&s.lvl>=0)s.atk=HIT});
  var sp=byId("spear"),un=byId("unarmed");sp.atk=un.atk=PB+str;sp.dmg=function(){return "1d6"+pm(str)};sp.alt="1d8"+pm(str);un.dmg=function(){return String(Math.max(0,1+str))};
  sp.sum="Simple weapon, 1d6"+pmT(str)+" piercing. Pick the Two hands grip to use both hands for 1d8"+pmT(str)+".";un.sum="Deal damage, or grapple or shove instead. The target makes a STR or DEX save against DC "+(8+PB+str)+".";TL.unarmed="A burning fist for "+(1+str)+", or seize and shove instead.";
  byId("cure").dmg=function(l){return (2*l)+"d8"+pm(CHA)};var sb=SP0.filter(function(x){return x.id==="sburst"})[0];sb.sum=sb.sum0.replace("up to 4","up to "+CHA);
  /* weapons in the bag */
  function w(k,hit,d){WPN[k][1]=hit;WPN[k][2]=d}var h=PB+str,hf=PB+fin;w("spear1",h,"1d6"+pm(str));w("spear2",h,"1d8"+pm(str));w("spearT",h,"1d6"+pm(str));w("dag",hf,"1d4"+pm(fin));w("dagT",hf,"1d4"+pm(fin));w("dagO",hf,"1d4");w("torch",h,"1");w("crow",str,"1d4"+pm(str));
  IST.spear.dmg="1d6"+pm(str);IST.spear.vers="1d8"+pm(str);IST.spear.hit=h;IST.dagger.dmg="1d4"+pm(fin);IST.dagger.hit=hf;IST.torch.hit=h;IST.oil.save="DC "+(8+PB+dex)+" DEX";
  for(k in IUSE)IUSE[k].forEach(function(u){if(u.d0==null)u.d0=u.d;var a=k==="dagger"?hf:h,m=k==="dagger"?fin:str;u.d=u.d0.replace("+3 to hit",sign(a)+" to hit").replace(/(1d[468]) \+ 1\b/g,"$1"+pmT(m)).replace("(both +1 for you)",str===dex?"(both "+sign(str)+" for you)":"("+sign(fin)+" for you)").replace("DC 11 DEX","DC "+(8+PB+dex)+" DEX").replace("DC 11.","DC "+(8+PB+str)+".")});
  /* the words that carry numbers */
  TIPS.sp[1]="* "+MAXSP+" per Long Rest\n* Spend them on Empower, Transmute or new slots\n* Spending one on your turn as part of a Magic action or Bonus Action readies Spellfire Burst, once per turn";
  TIPS.hd[1]="* Spend them on a Short Rest\n* Each heals 1d6"+pmT(con)+"\n* All back on a Long Rest";
  TIPS.emp[1]=TIPS.emp[1].replace(/up to \d+/,"up to "+CHA);
  for(var l=1;l<=MAXSL;l++){TIPS["slot"+l]=["Level "+l+" slots {l"+l+"}","* Spend one to cast a level "+l+" spell"+(l>1?"\n* Or make a lower level spell stronger":"")+"\n* Tap a gem to spend it or bring it back\n* All back on a Long Rest"];
    TIPS["burn"+l]=["Convert level "+l+" slot","Font of Magic. No action needed. Spend 1 {l"+l+"} to gain "+l+" {sp}."];
    if(l<6)TIPS["mk"+l]=["Create level "+l+" slot","Font of Magic. Costs your Bonus Action. "+MKCOST[l]+" {sp} become 1 {l"+l+"}. The slot vanishes when you finish a Long Rest."]}
  /* the Traits tab */
  FEATS.length=0;FEATS0.forEach(function(g){FEATS.push({g:g.g,from:g.from,list:g.list.map(function(f){var o={};for(var q in f)o[q]=f[q];return o})})});
  function feat(n,fn){FEATS.forEach(function(g){g.list.forEach(function(f){if(f.n===n)fn(f)})})}
  var mk=[];for(l=1;l<=Math.min(5,MAXSL);l++)mk.push("* "+MKCOST[l]+" {sp} creates a level "+l+" slot {l"+l+"} (Bonus Action)");
  feat("Font of Magic",function(f){f.d="* "+MAXSP+" Sorcery Points {sp} per Long Rest\n"+mk.join("\n")+"\n* Convert a slot to {sp} equal to its level (no action)"});
  feat("Empowered Spell",function(f){f.d=f.d.replace("up to 4","up to "+CHA)});
  feat("Spellfire Burst",function(f){f.d=f.d.replace("1d4 + 4",bolD().replace(/\+/g," + ")).replace("takes 1d4","takes "+radD())});
  feat("Spellfire Spells",function(f){[[5,["Aura of Vitality","Dispel Magic"]],[7,["Fire Shield","Wall of Fire"]],[9,["Greater Restoration","Flame Strike"]]].forEach(function(x){if(LV>=x[0])f.d+="\n* "+x[1].join("\n* ")})});
  if(LV>=5)feat("Fiendish Legacy (Infernal)",function(f){f.tg=["@rebuke","@dark"];f.d+="\n* Darkness free once per Long Rest"});
  for(k in LVF)if(LV>=+k)LVF[k].forEach(function(f){FEATS[f[0]].list.push({n:f[1],i:f[2],t:f[3],an:"a-pulse",tg:[f[4]],d:f[5].replace("up to CHA","up to "+CHA)})});
  S.mms.forEach(function(m){var x=MMS.filter(function(q){return q[0]===m.n})[0];if(x)FEATS[0].list.push({n:x[0],i:"transmute",t:"arcane",an:"a-pulse",tg:["Costs "+x[1]+" {sp}"],d:"* "+x[2]})});
  S.ups.forEach(function(u,i){if(u.feat)FEATS[2].list.push({n:u.feat.n,i:"star5",t:"radiant",an:"a-pulse",tg:["Level "+(i+4)],d:"* "+[(u.ab||[]).length?abName(u.ab[0])+" +1":"",u.feat.d||""].filter(Boolean).join("\n* ")});
    else if(u.ab&&u.ab.length)FEATS[2].list.push({n:"Ability Score Improvement",i:"star5",t:"radiant",an:"a-pulse",tg:["Level "+(i+4)],d:u.ab[0]===u.ab[1]?"* "+abName(u.ab[0])+" +2":u.ab.map(function(a){return "* "+abName(a)+" +1"}).join("\n")})})}
function abName(a){return ABC[a]?ABC[a][1]:a}
function bolD(){return "1d4"+pm(CHA+(LV>=14?LV:0))}
function radD(){return LV>=14?"1d8":"1d4"}
function innCan(){return S.innate>0||(LV>=7&&S.sp>=2)}
/* after a level changes, the parts of the page that are drawn once */
function lvlRedraw(){if(!ui.lvDraw)return;ui.lvDraw=0;renderAbil();renderSkills();renderTraits();var fx=document.querySelector(".hudfacts")||document.querySelector(".facts");if(fx)fx.innerHTML=factsHTML();lvlUI();var m=document.querySelector("#orb .v span");if(m)m.textContent="/ "+MAXHP+" HP";if(ui.cur&&!byId(ui.cur))ui.cur=null}

/* ---------- the level window, and the guide that walks through one level ---------- */
function lvlUI(){$("#lvlNum").textContent=S.charLvl}
function luFacts(row){var q=row[7]||{},s=mkSpell(row),l=Math.max(1,row[1]);return [row[1]?"Level "+row[1]:"",row[3]==="A"?"Action":row[3]==="BA"?"Bonus Action":row[3]==="R"?"Reaction":row[3],row[4],s.dmg?fmtD(s.dmg(l))+" "+(s.heal?"heal":s.pick?"your choice":s.dtype):"",s.save?s.save+" save":"",s.conc?"Concentration":"",s.ritual?"Ritual":""].filter(Boolean).join(", ")}
/* what gets better going from one level to the next */
function lvGain(L){var a=LVT[L-1],b=LVT[L],o=[["Hit Points","d6 or 4, "+sign(ABC.CON[3]).replace("+","plus ").replace("-","minus ")]];
  o.push(["Sorcery Points",L]);var pa=2+(L-1>4)+(L-1>8)+(L-1>12)+(L-1>16),pb=2+(L>4)+(L>8)+(L>12)+(L>16);if(pb>pa)o.push(["Proficiency","+"+pb]);
  b[2].forEach(function(n,i){if(n!==a[2][i])o.push(["Level "+(i+1)+" slots",n])});if(b[0]>a[0])o.push(["Cantrips","+"+(b[0]-a[0])]);if(b[1]>a[1])o.push(["Prepared spells","+"+(b[1]-a[1])]);
  if(ASI.indexOf(L)>=0)o.push([L===19?"Epic Boon":"Ability scores or a feat",""]);if(MMLV.indexOf(L)>=0)o.push(["Metamagic options","+2"]);(LVF[L]||[]).forEach(function(f){o.push([f[1],""])});if(L===5||L===11||L===17)o.push(["Damage cantrips",(1+(L>=5)+(L>=11)+(L>=17))+" dice"]);return o}
function lvlModal(){var L=LV+1,op=openPicks("p")+openPicks("c"),d=ui.lu;
  modal('<h2>Level '+LV+'</h2>'+(L<=20?'<div class="lug"><b class="luh">At level '+L+'</b>'+lvGain(L).map(function(x){return '<span class="lur"><span>'+x[0]+'</span><b>'+x[1]+'</b></span>'}).join("")+'</div><div class="row"><button class="btn hot" data-lu="start">'+(d&&d.L===L?"Next, level "+L:"Level up to "+L)+'</button></div>':'<p>The highest level there is.</p>')+
    '<div class="row lusm">'+(op?'<button class="btn" data-lu="open">Pick '+op+' open '+(op>1?"spells":"spell")+'</button>':"")+(S.ups.length?'<button class="btn" data-lu="edit">Change level '+LV+'</button><button class="btn" data-lu="down">Back to level '+(LV-1)+'</button>':"")+'<button class="btn" data-close>Close</button></div>')}
function luSteps(){var d=ui.lu;if(d.only)return d.only;var s=["hp"];if(ASI.indexOf(d.L)>=0)s.push("ab");if(LVT[d.L][0]>LVT[d.L-1][0]||d.cant)s.push("cant");s.push("sp");if(MMLV.indexOf(d.L)>=0)s.push("mm");s.push("end");return s}
/* open: how many can still be taken at the level being built, counting what is already picked in the guide */
function luRoom(k){var d=ui.lu,L=d.L,kind=k==="cant"?"c":"p",base=(kind==="c"?BASE_C:BASE_P).filter(function(i){return !dropped(i)||d.back[i]}).length,old=S.learn.filter(function(x){return x.lv!==d.lv&&(rowIn(x)[1]===0)===(kind==="c")&&(!dropped(mkSpell(rowIn(x)).id,x.lv)||d.back[mkSpell(rowIn(x)).id])}).length;return LVT[L][kind==="c"?0:1]-base-old+(d.out[kind]?1:0)}
function luNew(L,edit){var d={L:L,lv:L,i:0,hp:null,how:null,mode:"two",ab:[],feat:{n:"",d:""},c:[],p:[],out:{c:null,p:null},mm:[],back:{},edit:!!edit,f:null,see:null};
  if(edit){var u=S.ups[L-4];d.hp=u.hp;d.how=u.how;d.ab=(u.ab||[]).slice();d.mode=u.feat?"feat":u.ab&&u.ab[0]===u.ab[1]?"two":"one";if(u.feat)d.feat={n:u.feat.n,d:u.feat.d};S.learn.forEach(function(x){if(x.lv===L)d[rowIn(x)[1]===0?"c":"p"].push(x)});S.drop.forEach(function(x){if(x.lv===L){d.back[x.id]=1;d.out[x.k]=x.id;if(x.k==="c")d.cant=1}});S.mms.forEach(function(x){if(x.lv===L)d.mm.push(x.n)})}
  return d}
function luOpen(){ui.lu.see=null;idle();luDraw()}
function luBtn(k,t,cls,off){return '<button class="btn '+(cls||"")+'" data-lu="'+k+'"'+(off?" disabled":"")+'>'+t+'</button>'}
function luHead(t,sub){var d=ui.lu,s=luSteps();return '<h2>'+(d.only?t:"Level "+d.L)+'</h2>'+(d.only?"":'<div class="lup" aria-hidden="true">'+s.map(function(x,i){return '<i'+(i<=d.i?' class="on"':"")+'></i>'}).join("")+'</div><h3 class="lut">'+t+'</h3>')+(sub?'<p class="lus">'+sub+'</p>':"")}
/* scores once this level's picks are in */
function luScore(a){var d=ui.lu,s=CHAR.scores[a];S.ups.forEach(function(u,i){if(d.edit&&i===d.L-4)return;(u.ab||[]).forEach(function(x){if(x===a)s++})});return s}
function luDraw(){var d=ui.lu,st=luSteps(),k=st[d.i],h="",ok=true,next="Next",a=document.activeElement,fk=a&&a.dataset&&a.closest("#sheet")?a.dataset.lu||a.dataset.li:null,sc=$("#sheet .lul")?$("#sheet .lul").scrollTop:0,was=d.at;d.at=k;
  if(k==="hp"){var cm=Math.floor((luScore("CON")-10)/2);ok=d.hp!=null;
    h=luHead("Hit Points","Roll it or take the average. A roll stays.")+'<div class="lu2">'+luBtn("hp:roll",'<span class="luic">'+dieIco(6)+'</span><b>'+(d.how==="roll"?"Rolled "+d.hp:"Roll a d6")+'</b><small>1 to 6</small>',"lub"+(d.how==="roll"?" on":""),d.how==="roll")+luBtn("hp:avg",'<span class="luic lun">4</span><b>Take 4</b><small>The average</small>',"lub"+(d.how==="avg"?" on":""),d.how==="roll")+'</div>'+
      '<p class="lueq">'+(ok?'<b>+'+(d.hp+cm)+'</b> Hit Points: '+d.hp+pmT(cm)+' Constitution':"&nbsp;")+'</p>'}
  else if(k==="ab"){var boon=d.L===19,capS=boon?30:20,m=d.mode;if(boon)m=d.mode="feat";ok=m==="feat"?!!d.feat.n.trim():d.ab.length===2;
    h=luHead(boon?"Epic Boon":"Ability scores or a feat")+(boon?"":'<div class="lum" role="group">'+[["two","+2 to one"],["one","+1 to two"],["feat","A feat"]].map(function(x){return luBtn("mode:"+x[0],x[1],m===x[0]?"on":"")}).join("")+'</div>')+
      (m==="feat"?'<label class="luf"><span>'+(boon?"Boon":"Feat")+'</span><input id="luFn" maxlength="40" placeholder="Its name" value="'+esc(d.feat.n)+'"></label><label class="luf"><span>What it does</span><textarea id="luFd" rows="2" maxlength="300">'+esc(d.feat.d)+'</textarea></label><p class="lus">Most feats also raise one score by 1.</p>':"")+
      '<div class="lua">'+AB.slice().sort(function(x,y){return x.__i-y.__i}).map(function(b){var s=luScore(b[0]),n=d.ab.filter(function(q){return q===b[0]}).length,add=m==="two"?2:1,off=!n&&(s+add>capS||(m==="one"&&d.ab.length>=2)),t=s+n,md=Math.floor((t-10)/2),m0=Math.floor((s-10)/2);return luBtn("ab:"+b[0],'<b>'+b[1]+'</b><span class="luv">'+(n?s+' '+dic("to")+' '+t:s)+'</span><small>'+(n&&md>m0?"Modifier "+sign(m0)+" to "+sign(md):"Modifier "+sign(md))+'</small>',"lub"+(n?" on":""),off)}).join("")+'</div>'}
  else if(k==="cant"||k==="sp"){var kind=k==="cant"?"c":"p",room=luRoom(k),got=d[kind].length,L=k==="cant"?0:null,top=LVT[d.L][2].length;if(got>room){d[kind]=d[kind].slice(0,Math.max(0,room));got=d[kind].length}
    if(k==="sp"&&d.f==null)d.f=top;var have={};SPELLS.forEach(function(s){have[s.id]=1});S.learn.forEach(function(x){if(x.lv===d.lv)delete have[mkSpell(rowIn(x)).id]});if(d.L>=5)GIFT[5].forEach(function(n){have[mkSpell(rowOf(n)).id]=1});if(d.L>=6)have[mkSpell(rowOf("Counterspell")).id]=1;
    var mine=d[kind].filter(function(x){return x.row}).map(function(x){return x.row}),list=mine.concat(BOOK.filter(function(r){return (k==="cant"?r[1]===0:r[1]===d.f)&&!have[mkSpell(r).id]}));if(k==="sp")list=list.filter(function(r){return r[1]===d.f});
    next=got<room?(got?"Leave "+(room-got)+" open":"Leave open"):"Next";if(d.only&&d.i===st.length-1){var al=d.c.length+d.p.length;next=al?"Learn "+(al>1?"them":"it"):"Close"}
    h=luHead(k==="cant"?"Cantrips":"Spells",'<b>'+got+' of '+room+'</b> picked')+
      (k==="sp"?'<div class="lum" role="group">'+Array.apply(null,Array(top)).map(function(_,i){var n=i+1,c=d.p.filter(function(x){return rowIn(x)[1]===n}).length;return luBtn("f:"+n,"Level "+n+(c?" ("+c+")":""),d.f===n?"on":"")}).join("")+'</div>':"")+
      '<div class="lul">'+(list.length?list.map(function(r){var id=mkSpell(r).id,on=d[kind].some(function(x){return mkSpell(rowIn(x)).id===id}),see=d.see===id;return '<div class="lui'+(on?" on":"")+(see?" see":"")+'"><button class="lut1" data-li="'+id+'" aria-expanded="'+see+'"><span class="luar">'+bookArt(mkSpell(r))+'</span><b>'+r[0]+(on?'<span class="luok">'+dic("tick")+'</span>':"")+'</b><small>'+luFacts(r)+'</small></button>'+(see?'<div class="lud"><p>'+mkSpell(r).sum+'</p>'+luBtn("take:"+id,on?"Take it off":got<room?"Learn it":"Full, take one off first",on?"":"hot",!on&&got>=room)+'</div>':"")+'</div>'}).join(""):'<p class="lus">None in the list. Write one in from the book.</p>')+'</div>'+
      '<div class="row lusm">'+luBtn("own","Write one in")+(d.only?"":d.out[kind]?luBtn("swap:"+kind,"Keep "+outName(d.out[kind])):luBtn("swap:"+kind,k==="cant"?"Trade a cantrip":"Trade a spell")+(k==="sp"&&st.indexOf("cant")<0?luBtn("cant","Trade a cantrip"):""))+'</div>'}
  else if(k==="mm"){ok=d.mm.length===2;h=luHead("Metamagic",'<b>'+d.mm.length+' of 2</b> picked')+'<div class="lul">'+MMS.filter(function(x){return !S.mms.some(function(y){return y.n===x[0]&&y.lv!==d.lv})}).map(function(x){var on=d.mm.indexOf(x[0])>=0;return '<div class="lui see'+(on?" on":"")+'"><button class="lut1 pl" data-lu="mm:'+x[0]+'" aria-pressed="'+on+'"'+(!on&&d.mm.length>=2?" disabled":"")+'><b>'+x[0]+(on?'<span class="luok">'+dic("tick")+'</span>':"")+'</b><small>'+x[1]+(x[1]>1?" points. ":" point. ")+x[2]+'</small></button></div>'}).join("")+'</div>'}
  else{h=luHead(d.edit?"All set":"Ready");h+='<div class="lug">'+luDiff().map(function(x){return '<span class="lur"><span>'+x[0]+'</span><b>'+(x[1]===""?"":'<small>'+x[1]+'</small>'+dic("to"))+x[2]+'</b></span>'}).join("")+'</div>';next=d.edit?"Save":"Level up"}
  h+='<div class="row lunav">'+(d.i>0?luBtn("prev","Back"):'<button class="btn" data-close>Later</button>')+luBtn("next",next,ok&&next!=="Close"&&!/^Leave/.test(next)?"hot":"",!ok)+'</div>';
  modal('<div class="lu lu-'+k+'">'+h+'</div>');var nl=$("#sheet .lul");if(nl&&was===k)nl.scrollTop=sc;
  if(fk){var f=document.querySelector('#sheet [data-lu="'+fk+'"]:not([disabled]),#sheet [data-li="'+fk+'"]')||document.querySelector('#sheet [data-lu="next"]:not([disabled])');if(f)f.focus({preventScroll:true})}}
function outName(id){var s=SP0.filter(function(x){return x.id===id})[0]||BOOKSP[id];return s?s.name:id}
/* the state with this level in it, worked out on a copy, so the last step can show before and after */
function luApply(T){var d=ui.lu;T.learn=T.learn.filter(function(x){return x.lv!==d.lv});if(!d.only){T.drop=T.drop.filter(function(x){return x.lv!==d.lv});T.mms=T.mms.filter(function(x){return x.lv!==d.lv});
    var u={hp:d.hp,how:d.how};if(ASI.indexOf(d.L)>=0){u.ab=d.ab.slice();if(d.mode==="feat")u.feat={n:d.feat.n.trim(),d:d.feat.d.trim()}}T.ups[d.L-4]=u;["c","p"].forEach(function(k){if(d.out[k])T.drop.push({lv:d.lv,k:k,id:d.out[k]})});d.mm.forEach(function(n){T.mms.push({lv:d.lv,n:n})})}
  d.c.concat(d.p).forEach(function(x){var y={lv:d.lv};if(x.row)y.row=x.row;else y.n=x.n;T.learn.push(y)})}
function luNums(){var o={"Hit Point maximum":MAXHP,"Proficiency bonus":"+"+PB,"Sorcery Points":MAXSP,"Spell save DC":DC,"Spell attack":"+"+HIT};AB.forEach(function(a){o[a[1]]=a[2]});for(var l in SLOTS)o["Level "+l+" slots"]=SLOTS[l];return o}
function luDiff(){var d=ui.lu,was=S,A=luNums(),n0={},n1={};SPELLS.forEach(function(s){n0[s.name]=1});S=JSON.parse(JSON.stringify(was));luApply(S);derive();var B=luNums();SPELLS.forEach(function(s){n1[s.name]=s.lvl});S=was;derive();ui.lvDraw=0;
  var o=[];for(var k in B)if(String(A[k])!==String(B[k]))o.push([k,A[k]==null?0:A[k],B[k]]);for(k in n1)if(!n0[k])o.push([k,"",n1[k]?"New spell":"New cantrip"]);for(k in n0)if(!(k in n1))o.push([k,"","Traded away"]);if(d.mode==="feat"&&ASI.indexOf(d.L)>=0)o.push([d.feat.n.trim(),"","New feat"]);d.mm.forEach(function(n){o.push([n,"","New Metamagic"])});if(!d.edit)(LVF[d.L]||[]).forEach(function(f){o.push([f[1],"","New trait"])});return o}
function luDone(){var d=ui.lu,L=d.L;closeModal();ui.lu=null;var h0=MAXHP,s0=MAXSP,l0=LV;
  ui.lu=d;mut(function(){luApply(S);derive();S.hp=S.hp>0?Math.max(1,S.hp+MAXHP-h0):0;S.sp=Math.max(0,S.sp+MAXSP-s0);S.hd+=LV-l0},d.only?"Learned "+andList(d.c.concat(d.p).map(function(x){return rowIn(x)[0]})):{k:"rest",title:d.edit?"Changed level "+L:"Level "+L,brk:"HP "+S.hp+" / "+MAXHP});ui.lu=null;
  if(d.only)show({title:"Learned",total:"\u2726",brk:andList(d.c.concat(d.p).map(function(x){return rowIn(x)[0]}))+".",col:"#ffc24a",actions:[{label:"Undo",cls:"ghost",fn:undo}]});
  else{show({title:d.edit?"Level "+L+" changed":"Level "+L,total:L,nolog:1,brk:"Hit Points "+S.hp+" / "+MAXHP+", Sorcery Points "+S.sp+" / "+MAXSP+".",cls:d.edit?"":"crit",col:"#ffc24a",actions:[{label:"Undo",cls:"ghost",fn:undo}]});if(!d.edit)FX.rain("#ffc24a")}}
function luDown(){var L=LV,h0=MAXHP;closeModal();mut(function(){var f=function(x){return x.lv!==L};S.ups.pop();S.learn=S.learn.filter(f);S.drop=S.drop.filter(f);S.mms=S.mms.filter(f);derive();S.hp=S.hp>0?Math.max(1,S.hp+MAXHP-h0):0;S.sp=Math.min(MAXSP,S.sp);S.hd=Math.max(0,S.hd-1);for(var l=1;l<=9;l++)S.used[l]=Math.min(S.used[l],(SLOTS[l]||0)+S.extra[l])},"Back to level "+(L-1));ui.cur=null;renderHot();renderDetail();
  show({title:"Back to level "+(L-1),total:L-1,nolog:1,brk:"Level "+L+" and its picks are off the sheet.",col:"#ffc24a",actions:[{label:"Undo",cls:"ghost",fn:undo}]})}
function luRoll(){var d=ui.lu,v=r(6);d.hp=v;d.how="roll";show({title:"Hit Points for level "+d.L,total:v,nolog:1,brk:"d6 ["+v+"]",col:"#ff5a63",dcol:"#c22a35",onReveal:function(){if(ui.lu===d&&!$("#overlay").hidden)luDraw()}},[{s:6,v:v}])}
/* trading: pick the one that goes */
function luSwap(kind){var d=ui.lu,L=(kind==="c"?BASE_C:BASE_P).filter(function(i){return !dropped(i)||d.back[i]}).map(function(i){return SP0.filter(function(s){return s.id===i})[0]}).concat(S.learn.filter(function(x){return x.lv!==d.lv&&(rowIn(x)[1]===0)===(kind==="c")}).map(function(x){return mkSpell(rowIn(x))}));
  modal('<div class="lu"><h2>Level '+d.L+'</h2><h3 class="lut">'+(kind==="c"?"Trade a cantrip":"Trade a spell")+'</h3><p class="lus">One of each per level.</p><div class="lul">'+L.map(function(s){return '<div class="lui"><button class="lut1" data-lu="out:'+kind+':'+s.id+'"><span class="luar">'+artFor(s,1,"")+'</span><b>'+s.name+'</b><small>'+(TL[s.id]||s.sum)+'</small></button></div>'}).join("")+'</div><div class="row lunav">'+luBtn("back","Back")+'</div></div>')}
/* a spell from another book, typed in by hand */
function luOwn(err){var d=ui.lu,k=luSteps()[d.i],top=LVT[d.L][2].length,o=d.own||(d.own={n:"",lv:k==="cant"?0:d.f||1,t:"A",r:"60 ft",roll:"",dice:"",e:"fire",up:"",c:0,txt:""});function sel(id,v,a){return '<select id="'+id+'">'+a.map(function(x){return '<option value="'+x[0]+'"'+(String(x[0])===String(v)?" selected":"")+'>'+x[1]+'</option>'}).join("")+'</select>'}
  modal('<div class="lu luown"><h2>Write one in</h2><label class="luf"><span>Name</span><input id="loN" maxlength="40" value="'+esc(o.n)+'"></label><div class="lufs">'+(k==="cant"?"":'<label class="luf"><span>Level</span>'+sel("loL",o.lv,Array.apply(null,Array(top)).map(function(_,i){return [i+1,i+1]}))+'</label>')+'<label class="luf"><span>Time</span>'+sel("loT",o.t,[["A","Action"],["BA","Bonus Action"],["R","Reaction"],["1 min","1 minute"],["10 min","10 minutes"]])+'</label><label class="luf"><span>Range</span><input id="loR" maxlength="24" value="'+esc(o.r)+'"></label><label class="luf"><span>Roll</span>'+sel("loA",o.roll,[["","None"],["a","Spell attack"],["STR","STR save"],["DEX","DEX save"],["CON","CON save"],["INT","INT save"],["WIS","WIS save"],["CHA","CHA save"]])+'</label><label class="luf"><span>Damage</span><input id="loD" maxlength="8" placeholder="3d6" value="'+esc(o.dice)+'"></label><label class="luf"><span>Type</span>'+sel("loE",o.e,["acid","cold","fire","force","lightning","necrotic","poison","psychic","radiant","thunder"].map(function(x){return [x,cap(x)]}))+'</label>'+(k==="cant"?"":'<label class="luf"><span>Per higher slot</span><input id="loU" maxlength="8" placeholder="1d6" value="'+esc(o.up)+'"></label>')+'<label class="luf"><span>Concentration</span>'+sel("loC",o.c,[[0,"No"],[1,"Yes"]])+'</label></div><label class="luf"><span>What it does</span><textarea id="loX" rows="3" maxlength="400">'+esc(o.txt)+'</textarea></label><p class="lus luerr" aria-live="polite">'+(err||"")+'</p><div class="row lunav">'+luBtn("back","Back")+luBtn("ownok","Learn it","hot")+'</div></div>')}
function luOwnRead(){var o=ui.lu.own,g=function(i){var e=$("#"+i);return e?e.value.trim():null};o.n=g("loN");if(g("loL")!=null)o.lv=+g("loL");o.t=g("loT");o.r=g("loR");o.roll=g("loA");o.dice=(g("loD")||"").toLowerCase().replace(/\s/g,"");o.e=g("loE");o.up=(g("loU")||"").toLowerCase().replace(/\s/g,"");o.c=+g("loC");o.txt=g("loX");return o}
function luOwnOK(){var d=ui.lu,k=luSteps()[d.i],kind=k==="cant"?"c":"p",o=luOwnRead(),re=/^[1-9]\d?d(4|6|8|10|12)$/;if(!o.n)return luOwn("It needs a name.");if(o.dice&&!re.test(o.dice))return luOwn("Damage looks like 3d6.");if(o.up&&!re.test(o.up))return luOwn("Per higher slot looks like 1d6.");
  if(SPELLS.some(function(s){return s.name.toLowerCase()===o.n.toLowerCase()})||d[kind].some(function(x){return rowIn(x)[0].toLowerCase()===o.n.toLowerCase()}))return luOwn("You already know "+esc(o.n)+".");if(d[kind].length>=luRoom(k))return luOwn("No room left. Take one off first.");
  var q={};if(o.roll==="a")q.a=1;else if(o.roll)q.s=o.roll;if(o.dice){q.d=o.dice;q.e=o.e;if(o.up)q.u=o.up;if(q.s)q.h=o.lv>0?1:0}
  var row=[o.n.replace(/[<>"&]/g,""),k==="cant"?0:o.lv,"Evocation",o.t,o.r.replace(/[<>"&]/g,"")||"Self","V"+(o.c?"C":""),o.c?10:0,q,(o.txt||"Written in by hand.").replace(/[<>&]/g,"")];d[kind].push({lv:d.lv,row:row});if(k==="sp")d.f=o.lv;d.own=null;d.see=mkSpell(row).id;luDraw()}
document.addEventListener("click",function(e){var b=e.target.closest("#sheet [data-lu],#sheet [data-li]");if(!b)return;var d=ui.lu,x=b.dataset.lu,a=x?x.split(":"):[];
  if(b.dataset.li){d.see=d.see===b.dataset.li?null:b.dataset.li;luDraw();var se=$("#sheet .lui.see");if(se)se.scrollIntoView({block:"nearest"});return}
  if(x==="start"){if(!d||d.L!==LV+1||d.edit||d.only)ui.lu=luNew(LV+1);luOpen();return}
  if(x==="open"){d=ui.lu=luNew(LV);d.only=[openPicks("c")?"cant":"",openPicks("p")?"sp":""].filter(Boolean);d.lv="open"+S.learn.length+"_"+Date.now();luOpen();return}
  if(x==="edit"){ui.lu=luNew(LV,1);luOpen();return}
  if(x==="down"){ui.lu=null;luDown();return}
  if(!d)return;
  if(x==="next"){var st=luSteps();if(d.only&&d.i>=st.length-1){if(d.p.length+d.c.length)luDone();else closeModal();return}if(d.i>=st.length-1){luDone();return}d.i++;luOpen();return}
  if(x==="prev"){d.i--;luOpen();return}
  if(x==="back"){luDraw();return}
  if(a[0]==="hp"){if(a[1]==="roll")luRoll();else{d.hp=4;d.how="avg";luDraw()}return}
  if(a[0]==="mode"){if(d.mode!==a[1]){d.mode=a[1];d.ab=[]}luDraw();return}
  if(a[0]==="ab"){var on=d.ab.indexOf(a[1])>=0;if(d.mode==="two")d.ab=on?[]:[a[1],a[1]];else if(d.mode==="feat")d.ab=on?[]:[a[1]];else if(on)d.ab=d.ab.filter(function(q){return q!==a[1]});else if(d.ab.length<2)d.ab.push(a[1]);luDraw();return}
  if(a[0]==="f"){d.f=+a[1];luOpen();return}
  if(a[0]==="take"){var k=luSteps()[d.i]==="cant"?"c":"p",had=d[k].filter(function(q){return mkSpell(rowIn(q)).id===a[1]})[0];if(had)d[k].splice(d[k].indexOf(had),1);else{d[k].push({lv:d.lv,n:BOOKSP[a[1]].name});d.see=null}luDraw();return}
  if(a[0]==="swap"){if(d.out[a[1]]){d.out[a[1]]=null;luDraw()}else luSwap(a[1]);return}
  if(a[0]==="out"){d.out[a[1]]=a[2];luDraw();return}
  if(x==="cant"){d.cant=1;luSwap("c");return}
  if(a[0]==="mm"){var n=a[1],i=d.mm.indexOf(n);if(i>=0)d.mm.splice(i,1);else if(d.mm.length<2)d.mm.push(n);luDraw();return}
  if(x==="own"){luOwn();return}
  if(x==="ownok"){luOwnOK();return}});
document.addEventListener("input",function(e){var d=ui.lu;if(!d)return;if(e.target.id==="luFn"){d.feat.n=e.target.value;var nx=document.querySelector('#sheet [data-lu="next"]');if(nx){nx.disabled=!d.feat.n.trim();nx.classList.toggle("hot",!nx.disabled)}}else if(e.target.id==="luFd")d.feat.d=e.target.value});
$("#lvlBtn").onclick=lvlModal;
derive();lvlUI();
$("#longRest").onclick=function(){if(needHP("Long Rest"))return;modal('<h2>Long Rest</h2><p>Back to full HP with all spell slots, Sorcery Points, Innate Sorcery, free castings and Hit Dice. Temporary HP, made slots and Concentration end.'+(S.exh?" Exhaustion goes down to "+(S.exh-1)+".":"")+'</p><div class="row"><button class="btn hot" id="lrGo">Take the Long Rest</button><button class="btn" data-close>Cancel</button></div>');
  $("#lrGo").onclick=function(){closeModal();mut(function(){log({k:"rest",title:"Long Rest",brk:"Everything refilled"});var keep={log:S.log,insp:S.insp,conds:S.conds.filter(function(c){return c!=="Unconscious"&&c!=="Prone"}),exh:Math.max(0,S.exh-1),inv:S.inv,coins:S.coins,ddb:S.ddb,ups:S.ups,learn:S.learn,drop:S.drop,mms:S.mms};S=fresh();S.ddb=keep.ddb;S.ddbLR=1;["ups","learn","drop","mms"].forEach(function(k){S[k]=keep[k]});derive();S.hp=MAXHP;S.sp=MAXSP;S.hd=LV;S.inv=keep.inv;S.eqvDone=1;S.coins=keep.coins;S.temp=0;S.free.cure=1;S.log=keep.log;S.insp=keep.insp;S.conds=keep.conds;S.exh=keep.exh;ui.sel={};ui.mm={};ui.pend=ui.pendAtk=ui.crit=ui.cl=null;ui.flash={sp:1,innate:1,hd:1};for(var fl in SLOTS)ui.flash["slot"+fl]=1});if(hist.length){hist[hist.length-1].n="Long Rest";histSave()}var d=document.createElement("div");d.className="dawn";document.body.appendChild(d);setTimeout(function(){d.remove()},1600);FX.rain("#ffc24a");renderHot(1)}};

/* ---------- Version A: right dock, phone sheets, vitals strip, tray drawer ---------- */
var INVD=document.createElement("div");INVD.id="invd";INVD.className="invd";
function measure(){var tr=document.querySelector(".tray"),z=ui.zoom||1,th=tr?tr.getBoundingClientRect().height:0,R=document.documentElement.style;R.setProperty("--trayh",th+"px");R.setProperty("--trayhz",(th/z)+"px");R.setProperty("--vhz",(innerHeight/z)+"px");R.setProperty("--z",z);var fl=$("#floatres");if(fl&&!phoneOn()&&tr)fl.style.bottom=(th/z+10)+"px"}
function dockState(){var d=$("#dock");if(!d)return;var v=ui.view,res=$("#result"),hasRes=!!(res&&res.parentNode&&res.parentNode.id==="dockres"&&!res.classList.contains("idle")),card=((v==="combat"||v==="all")&&!!document.querySelector("#dock .detail"))||((v==="inv"||v==="all")&&!!document.querySelector("#dock .idc"));d.classList.toggle("empty",!hasRes&&!card);d.classList.toggle("has-res",hasRes);d.classList.toggle("has-card",card);dockPlaceSoon();
  document.body.classList.toggle("has-sheet",phoneOn()&&(((v==="combat"||v==="all")&&!!document.querySelector("#detail .detail"))||((v==="inv"||v==="all")&&!!document.querySelector("#invd .idc"))))}
/* the detail card floats beside whatever was picked instead of living in a side column */
function dockPlace(still){var d=$("#dock"),L=document.querySelector(".layout");if(!d||!L||!dockOn())return;if(d.classList.contains("empty")){d._set=0;d.style.transition="none";d.style.left="";d.style.top="";return}
  var a=(ui.view==="inv"&&invFrom&&document.querySelector("#inv ."+invFrom+".sel"))||document.querySelector(".tome .tile.sel")||document.querySelector(".tome .it.sel")||document.querySelector(".tome [data-slot].sel,.tome .slot.sel")||document.querySelector(".tome .pan.von");if(!a)return;
  var z=ui.zoom||1,vh=window.innerHeight,vw=document.documentElement.clientWidth,tr=document.querySelector(".tray"),bot=vh-(tr?tr.getBoundingClientRect().height:56)-10,vt=$("#vitals"),vr=vt&&document.body.classList.contains("vit")?vt.getBoundingClientRect().bottom:0,top=Math.max(8,vr>0?vr+8:8),gm=$("#gmenu");
  if(gm&&getComputedStyle(gm).position==="sticky"){var gb=gm.getBoundingClientRect();if(gb.top<80)top=Math.max(top,gb.bottom+6)} /* below 1181 the banners stick to the top, so the card stays under them */
  d.style.setProperty("--dockmax",Math.max(220,(bot-top)/z)+"px");
  var lr=L.getBoundingClientRect(),r=a.getBoundingClientRect(),dr=d.getBoundingClientRect(),w=dr.width,h=dr.height;
  var big=r.width>400,x=big?r.right-w-30:r.right+14;if(!big&&x+w>vw-10)x=r.left-w-14;if(x<10)x=10;
  var y=big?r.top+60:r.top-8;if(y+h>bot)y=bot-h;if(y<top)y=top;
  var nx=((x-lr.left)/z)+"px",ny=((y-lr.top)/z)+"px";if(!d._set||still===true){d.style.transition="none";d.style.left=nx;d.style.top=ny;d.offsetTop;if(!d._set)d.style.transition="";d._set=1;clearTimeout(d._tt);d._tt=setTimeout(function(){d.style.transition=""},120)}else{d.style.left=nx;d.style.top=ny}}
var dockPT=0;function dockPlaceSoon(){dockPlace();cancelAnimationFrame(dockPT);dockPT=requestAnimationFrame(function(){dockPlace();setTimeout(function(){dockPlace()},220)})}
window.addEventListener("resize",dockPlaceSoon);
var dockST=0;window.addEventListener("scroll",function(){if(!dockOn()||$("#dock").classList.contains("empty"))return;cancelAnimationFrame(dockST);dockST=requestAnimationFrame(function(){dockPlace(true)})},{passive:true});
function placeCards(){var dc=$("#dockcard"),det=$("#detail"),stg=document.querySelector(".stage");if(!dc||!det)return;
  if(dockOn()){if(det.parentNode!==dc)dc.insertBefore(det,dc.firstChild);if(INVD.parentNode!==dc)dc.appendChild(INVD)}
  else{if(stg&&det.parentNode!==stg)stg.insertBefore(det,stg.firstChild);var box=$("#inv");if(box&&box.firstChild&&INVD.parentNode!==box){box.appendChild(INVD)}}
  if(!document.body.classList.contains("decide"))placeResult();dockState()}
/* where the banners end while they are stuck on top (tablet), or 0 */
function headEnd(){var gm=$("#gmenu"),r;if(!gm||getComputedStyle(gm).position!=="sticky")return 0;r=gm.getBoundingClientRect();return r.top<=46?r.bottom:0}
function bringIntoView(el){if(!el)return;if(el.closest("#dock"))return;if(phoneOn()&&el.closest("#detail,#invd"))return;if(el.classList.contains("pop")){var pr=el.parentNode.getBoundingClientRect(),z=ui.zoom||1,ow=el.offsetWidth*z,pl=pr.left+el.offsetLeft*z,vw=document.documentElement.clientWidth,dx=pl+ow>vw-10?vw-10-pl-ow:0;if(pl+dx<10)dx=10-pl;if(dx)el.style.translate=dx/z+"px 0"}
  var go=function(){if(!el.isConnected)return;var r=el.getBoundingClientRect(),tr=document.querySelector(".tray"),gm=$("#gmenu"),bot=tr?tr.getBoundingClientRect().top-12:window.innerHeight,top=gm&&getComputedStyle(gm).position==="sticky"?44+gm.getBoundingClientRect().height+14:56,dy=r.bottom>bot?Math.min(r.bottom-bot,r.top-top):r.top<Math.max(8,headEnd())?r.top-top:0;if(Math.abs(dy)>1)scrollBy({top:dy,behavior:RM?"auto":"smooth"})};requestAnimationFrame(go);el.addEventListener("animationend",function(e){if(e.target===el)go()},{once:true});setTimeout(go,420)}
function renderVitals(){var v=$("#vitals");if(!v)return;var p=Math.max(0,Math.min(100,S.hp/MAXHP*100));
  v.innerHTML='<div class="vrow"><button class="vhp'+(S.hp<=5?" low":"")+'" data-act="vtop" aria-label="Hit points '+S.hp+' of '+MAXHP+(S.temp?', plus '+S.temp+' temporary':'')+'. Jump to the top"><span class="vheart">'+ic("cure")+'</span><b class="num">'+S.hp+'</b><small>/ '+MAXHP+'</small><span class="vbar"><i style="width:'+p+'%"></i>'+(S.temp?'<u style="left:'+Math.min(100,p)+'%;width:'+Math.max(3,Math.min(100,S.temp/MAXHP*100))+'%"></u>':'')+'</span>'+(S.temp?'<span class="vtemp" title="Temporary HP">'+ic("shield")+'<b class="num">'+S.temp+'</b></span>':'')+'</button>'+
  '<span class="vac"'+tipAttr("Armor Class","An attack has to roll this number or higher to hit you.")+'>'+ic("shield")+'<b class="num">'+calcAC().ac+'</b>AC</span>'+
  (S.conc?'<button class="vconc" data-act="concInfo" aria-label="Open '+esc(S.conc)+'">'+ic("ring")+'<span>'+esc(S.conc)+'</span>'+(typeof S.concLeft==="number"?'<b class="num">'+S.concLeft+'</b>':'')+'</button>':'')+'<button class="btn hitb" data-act="hit" aria-label="Damage"><span class="lgl">Damage</span><span class="shl">Damage</span></button></div>'}
function modeUI(){var m=$("#tmode"),tr=document.querySelector(".tray");if(m)m.textContent=ui.mode==="a"?"Adv":ui.mode==="d"?"Dis":"";if(tr)tr.dataset.mode=ui.mode;if(poolOn())drawPool()}
function closeTray(){var tr=document.querySelector(".tray");if(!tr)return;tr.classList.remove("open");var b=$("#tmore");if(b)b.setAttribute("aria-expanded","false")}
$("#tmore").onclick=function(){var tr=document.querySelector(".tray"),o=!tr.classList.contains("open");tr.classList.toggle("open",o);this.setAttribute("aria-expanded",String(o))};
document.addEventListener("pointerdown",function(e){var tr=document.querySelector(".tray");if(tr&&tr.classList.contains("open")&&!e.target.closest(".tray"))closeTray()});
$("#logBtn").addEventListener("click",closeTray);$("#syBtn").addEventListener("click",closeTray);$("#ddbBtn").addEventListener("click",function(){closeTray();ddbModal()});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeTray()});
document.addEventListener("click",function(e){var vt=e.target.closest('[data-act="vtop"]');if(vt){scrollTo({top:0,behavior:RM?"auto":"smooth"});if(!phoneOn())setTimeout(function(){$("#amt").focus({preventScroll:true})},350);return}
  if(e.target.closest("#vitals .vconc")&&ui.view!=="combat"&&ui.view!=="all"){setView("combat");bringIntoView(document.querySelector("#detail .detail"))}});
(function(){var g=null;
  document.addEventListener("pointerdown",function(e){var h=e.target.closest(".grab");if(!h||!phoneOn())return;var sh=h.closest(".detail,.idc");if(!sh)return;g={sh:sh,y:e.clientY,dy:0};sh.classList.add("dragging");e.preventDefault()});
  document.addEventListener("pointermove",function(e){if(!g)return;g.dy=Math.max(0,e.clientY-g.y);g.sh.style.transform="translateY("+g.dy+"px)"});
  function end(){if(!g)return;var x=g;g=null;x.sh.classList.remove("dragging");if(x.dy>70){if(x.sh.classList.contains("detail")){closeDetail()}else{ui.invSel=null;ui.slotSel=null;renderInv()}}else x.sh.style.transform=""}
  document.addEventListener("pointerup",end);document.addEventListener("pointercancel",end)})();
(function(){var t=0;function on(){measure();placeCards();if(!ui.zoomMan){var nz=autoZoom();if(nz!==ui.zoom){ui.zoom=nz;applyZoom()}}}
  addEventListener("resize",function(){clearTimeout(t);t=setTimeout(on,120)});if(WIDE.addEventListener){WIDE.addEventListener("change",on);PHONE.addEventListener("change",on)}})();
if(window.ResizeObserver){new ResizeObserver(function(){measure()}).observe(document.querySelector(".tray"))}
if(window.IntersectionObserver){new IntersectionObserver(function(es){document.body.classList.toggle("vit",!es[0].isIntersecting)},{threshold:0}).observe($("#orb"))}
/* ---------- A2: scorched page edges, drawn as a vector mask at each leaf's real size ---------- */
var RAGSEL=".pan,#detail .detail,#invd .idc,#result,.sheet,.rpop,#banners .banner,#dock .dkempty,#logd";
function ragSeed(el){if(!el._rs)el._rs=1+Math.floor(Math.random()*9973);return el._rs}
function ragMask(el){var w=el.offsetWidth,h=el.offsetHeight;if(w<20||h<20)return;var key=w+"x"+h;if(el._rk===key)return;el._rk=key;
  var big=w*h>160000,D=big?11:7,st=big?7:5,seed=ragSeed(el),k=0;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  var ph=[rnd()*6.3,rnd()*6.3,rnd()*6.3];function off(t){k++;return D*(.5+.22*Math.sin(t*.045+ph[0])+.16*Math.sin(t*.13+ph[1])+.1*Math.sin(t*.31+ph[2]))+rnd()*D*.35}
  var p=[],x,y,t=0;for(x=0;x<w;x+=st,t+=st)p.push([x,off(t)]);for(y=0;y<h;y+=st,t+=st)p.push([w-off(t),y]);for(x=w;x>0;x-=st,t+=st)p.push([x,h-off(t)]);for(y=h;y>0;y-=st,t+=st)p.push([off(t),y]);
  var d="M"+p.map(function(q){return q[0].toFixed(1)+" "+q[1].toFixed(1)}).join("L")+"Z";
  var svg="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 "+w+" "+h+"' preserveAspectRatio='none'><path d='"+d+"' fill='white'/></svg>";
  el.style.setProperty("--rag-m",'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")')}
(function(){if(!window.ResizeObserver)return;var ro=new ResizeObserver(function(es){es.forEach(function(e){ragMask(e.target)})}),seen=new WeakSet(),q=0;
  function scan(){q=0;Array.prototype.forEach.call(document.querySelectorAll(RAGSEL),function(el){if(!seen.has(el)){seen.add(el);ro.observe(el)}})}
  scan();new MutationObserver(function(){if(!q)q=requestAnimationFrame(scan)}).observe(document.body,{childList:true,subtree:true})})();
var sv="combat";try{sv=localStorage.getItem("tlecatl-view")||"combat"}catch(e){}if(["combat","checks","traits","inv"].indexOf(sv)<0)sv="combat";ui.view=sv;renderMenu();setView(sv,true);
$("#hpCur").textContent=S.hp;idle();render();renderHot(1);placeCards();modeUI();measure();setTimeout(placeInk,300);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(placeInk);
/* ---------- one sheet on the phone and the computer. Only inside Claude, where the page has its own private storage.
   The whole sheet is one document, stamped with a tag. SY.seen is the last tag this device has read or written, SY.dirty says something changed here since.
   Another tag with nothing changed here: take it. Another tag and changes here too: ask which one to keep. Nothing is written before the storage has answered. ---------- */
var SYK="tlecatl-sync-v1",SY={st:"local",seen:null,dirty:0,cloud:null,doc:null,busy:0,ready:0,ask:null,past:{},fails:0,t:0,dev:"",at:0,by:""};
(function(){var o=null;try{o=JSON.parse(localStorage.getItem(SYK)||"null")}catch(e){}if(o&&typeof o==="object"){SY.seen=typeof o.seen==="string"?o.seen:null;SY.dirty=o.dirty?1:0;SY.dev=String(o.dev||"");SY.at=+o.at||0;SY.by=o.by==="phone"?"phone":"computer"}
  if(!SY.dev)SY.dev=Math.random().toString(36).slice(2,8)})();
function syWho(){return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)?"phone":"computer"}
function syKeep(){try{localStorage.setItem(SYK,JSON.stringify({seen:SY.seen,dirty:SY.dirty,dev:SY.dev,at:SY.at,by:SY.by}))}catch(e){}}
function sySame(a,b){function k(s){var c={},x;Object.keys(s).sort().forEach(function(x){if(x!=="log")c[x]=s[x]});return JSON.stringify(c)}return k(a)===k(b)}
function syAgo(t){var m=Math.round((Date.now()-t)/6e4);return m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+" h ago":new Date(t).toLocaleDateString("en-US",{month:"short",day:"numeric"})}
function syShow(st){SY.st=st;var b=$("#syBtn");if(!b)return;var t={local:"Save",link:"Syncing",busy:"Syncing",ok:"Synced",wait:"Not synced",ask:"2 versions"}[st];b.innerHTML=(st==="ok"?dic("tick"):"")+"<span>"+t+"</span>";b.dataset.st=st;b.setAttribute("aria-label",t);if($("#sheet .syw")&&!$("#overlay").hidden)syModal()}
/* every save ends here */
function sySaved(){SY.dirty=1;SY.at=Date.now();SY.by=syWho();syKeep();if(SY.ready&&!SY.ask)syLater(900)}
function syLater(ms){clearTimeout(SY.t);SY.t=setTimeout(syPush,ms)}
function syPush(){clearTimeout(SY.t);if(!SY.doc||!SY.ready||SY.busy||SY.ask||!SY.dirty)return;if(SY.cloud&&SY.cloud.tag!==SY.seen){syMeet();return}
  var j=JSON.stringify(S),tag=Date.now().toString(36)+"-"+SY.dev,at=SY.at||Date.now(),by=syWho();SY.busy=1;syShow("busy");
  SY.doc.set({v:1,tag:tag,at:at,by:by,sheet:j}).then(function(){SY.busy=0;SY.fails=0;if(SY.seen)SY.past[SY.seen]=1;if(SY.cloud)SY.past[SY.cloud.tag]=1;SY.seen=tag;SY.cloud={tag:tag,sheet:j,at:at,by:by};SY.dirty=JSON.stringify(S)===j?0:1;syKeep();syShow(SY.dirty?"busy":"ok");if(SY.next){var n=SY.next;SY.next=null;syGot(n)}else if(SY.dirty)syLater(600)},
    function(e){var c=e&&e.code;SY.busy=0;if(c==="unavailable"||c==="resource_exhausted"){syShow("wait");SY.fails++;syLater(Math.min(60000,3000*Math.pow(2,SY.fails)))}else syOff()})}
function syOff(){SY.doc=null;SY.ready=0;clearTimeout(SY.t);syShow(SY.seen?"wait":"local")}
/* what the storage says now */
function syGot(sn){if(sn.metadata&&(sn.metadata.fromCache||sn.metadata.hasPendingWrites))return;if(SY.busy){SY.next=sn;return}
  clearTimeout(SY.slow);SY.ready=1;var mine=saved!=null&&!sySame(S,fresh());
  if(!sn.exists){SY.cloud=null;SY.seen=null;if(SY.dirty||mine){SY.dirty=1;syPush()}else syShow("ok");return}
  var d=sn.data();if(!d||typeof d.sheet!=="string"||typeof d.tag!=="string"){syOff();return}
  if(SY.past[d.tag])return;SY.cloud={tag:d.tag,sheet:d.sheet,at:+d.at||0,by:d.by==="phone"?"phone":"computer"};
  if(SY.seen===null&&mine)SY.dirty=1;syMeet()}
function syMeet(){var c=SY.cloud,got;if(!c||SY.busy)return;if(c.tag===SY.seen){if(SY.dirty)syPush();else syShow("ok");return}
  got=readSave(c.sheet);if(!got){syOff();return}
  if(sySame(got,S)){sySeen(c);return}
  if(SY.dirty){SY.ask=c;syShow("ask");syAsk();return}
  /* not in the middle of a roll or a window */
  if(document.body.classList.contains("decide")||!$("#overlay").hidden||ui.hit||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")){clearTimeout(SY.m);SY.m=setTimeout(syMeet,1200);return}
  swapSheet(got);sySeen(c)}
function sySeen(c){if(SY.seen&&SY.seen!==c.tag)SY.past[SY.seen]=1;SY.seen=c.tag;SY.dirty=0;SY.ask=null;SY.at=c.at;SY.by=c.by;syKeep();syShow("ok")}
function syCard(k,who,s,at){var slots=0,x;for(x=1;x<=9;x++)slots+=s.used[x]||0;return '<button class="btn lub" data-sy="'+k+'"><b>'+who+'</b><span>Level '+(3+s.ups.length)+', '+s.hp+' HP</span><small>'+s.sp+' Sorcery Point'+(s.sp===1?"":"s")+'</small><small>'+(slots?slots+" slot"+(slots>1?"s":"")+" used":"No slots used")+'</small><small>'+(at?syAgo(at):"")+'</small></button>'}
function syAsk(){var c=SY.ask,g=c&&readSave(c.sheet);if(!g)return;if(!$("#overlay").hidden&&!$("#sheet .syw"))return;
  modal('<div class="lu syw"><h2>Two versions</h2><p class="lus">The sheet changed in two places. Keep one.</p><div class="lu2">'+syCard("mine","This "+syWho(),S,SY.at)+syCard("other",c.by===syWho()?"The other one":"Your "+c.by,g,c.at)+'</div><div class="row lunav"><button class="btn" data-close>Later</button></div></div>')}
function syModal(){if(SY.ask){syAsk();return}var on=SY.st!=="local";
  modal('<div class="lu syw"><h2>Your sheet</h2><div class="lug"><span class="lur"><span>'+(on?"Phone and computer":"Saved on")+'</span><b>'+{local:"This device",link:"Connecting",busy:"Syncing",ok:"Synced",wait:"Offline"}[SY.st]+'</b></span>'+(on&&SY.at?'<span class="lur"><span>Last change</span><b>'+syAgo(SY.at)+', '+SY.by+'</b></span>':"")+'</div>'+
    (on?"":'')+'<div class="row lusm"><button class="btn" data-sy="copy"'+tipAttr("Copy sheet","Puts the whole sheet on your clipboard, as a backup or to move it to another copy.")+'>Copy sheet</button><button class="btn" data-sy="paste"'+tipAttr("Paste a sheet","Replaces this sheet with one you copied. You can undo it.")+'>Paste sheet</button><button class="btn" data-close>Close</button></div></div>')}
function syPaste(bad){modal('<div class="lu"><h2>Paste a sheet</h2><label class="luf"><span>The copied sheet</span><textarea id="syT" rows="5" spellcheck="false"></textarea></label>'+(bad?'<p class="lus luerr" role="alert">That isn\u2019t a copied sheet.</p>':"")+'<div class="row lunav"><button class="btn" data-sy="open">Back</button><button class="btn hot" data-sy="use">Use it</button></div></div>');$("#syT").focus({preventScroll:true})}
document.addEventListener("click",function(e){var b=e.target.closest("[data-sy]");if(!b)return;var k=b.dataset.sy,c=SY.ask;
  if(k==="open")syModal();
  else if(k==="mine"&&c){SY.past[c.tag]=1;SY.seen=c.tag;SY.ask=null;SY.dirty=1;syKeep();closeModal();syPush()}
  else if(k==="other"&&c){var g=readSave(c.sheet);closeModal();if(g){swapSheet(g,"Took the sheet from your "+c.by);sySeen(c);show({title:"Sheet from your "+c.by,total:"\u2713",brk:"The one from here is one Undo away.",col:"#cdb07a",actions:[{label:"Undo",fn:undo}]})}}
  else if(k==="copy"){var j=JSON.stringify(S),ok=function(){b.textContent="Copied"},no=function(){syPaste();var t=$("#syT");t.value=j;t.readOnly=true;t.select();var u=document.querySelector('[data-sy="use"]');if(u)u.remove();$("#sheet h2").textContent="Copy this"};try{navigator.clipboard.writeText(j).then(ok,no)}catch(x){no()}}
  else if(k==="paste")syPaste();
  else if(k==="use"){var v=$("#syT").value.trim(),r=null,p=null;try{r=JSON.parse(v)}catch(x){}if(r&&Array.isArray(r.inv)&&typeof r.hp==="number")p=readSave(v);if(!p){syPaste(1);return}
    closeModal();swapSheet(p,"Pasted a sheet");sySaved();show({title:"Pasted a sheet",total:"\u2713",brk:"Level "+(3+S.ups.length)+", "+S.hp+" HP.",col:"#cdb07a",actions:[{label:"Undo",fn:undo}]})}});
/* leaving the page: send what is waiting */
document.addEventListener("visibilitychange",function(){if(document.hidden)syPush()});
(function(){var C=window.claude;if(!C||typeof C.use!=="function")return;syShow("link");SY.slow=setTimeout(function(){if(!SY.ready)syShow("wait")},12000);
  C.use("db").then(function(db){if(!db){clearTimeout(SY.slow);syShow("local");return}SY.doc=db.doc("sheet/tlecatl");SY.doc.onSnapshot(syGot,function(){syOff()})}).catch(function(){clearTimeout(SY.slow);syShow("local")})})();
})();
