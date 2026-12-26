# MSC redesign plan

Manarat Science Club, rebuilt on Astryx with a hand-drawn sticker system.

## 1. Art direction

| Layer | Decision |
| --- | --- |
| Palette | Red `#E4322B`, blue `#1B4DFF`, yellow `#FFC53D`, ink `#12100E` on warm paper `#FAF5EA`. No green, purple or gradients: the illustration set stays inside four inks. |
| Surface | Light only. Paper background, off-white cards, ink borders. Dark tokens exist so the theme is complete, but the site renders `mode="light"`. |
| Type | Space Grotesk for everything; Newsreader italic as a single accent for one emphasised word per heading. Tracking tightens as size grows, leading loosens in body copy (apple-design §15). |
| Shape | Slab corners: 6px base radius scaled 1.15, 1.5px ink borders, hard 2px shadow offset instead of soft blur. |
| Motion | Ambient loops follow wobli's four beats, rest → action → settle → reset, 4–7s, with a long hold. Feedback is on pointer-down, never on release. Only momentum gets overshoot. `prefers-reduced-motion` shows the still frame. |

## 2. Page architecture

```
Header         brand mark · divisions · events · journal · join
Hero           bold statement + dish illustration + floating mini stickers + metrics
About          lorem copy + flask illustration + three fact tokens
Divisions      5 rows, alternating sides: number, name, description, lead, illustration
Events         dynamic list (DB) + real month calendar + "next up" callout
Journal        latest 3 published posts + notebook illustration
Footer         brand, sitemap, contact, ig/yt links, illustrated stamp
```

Astryx components carry the frame: `Section` for bands, `Grid` for galleries, `VStack`/`HStack` for rhythm, `Heading`/`Text` for type, `Card` for the five divisions and journal entries, `Button` for calls to action, `Calendar` for the month grid, `Divider` and `Avatar` where they earn it. No raw `<div>` in new code; illustration SVG is the only hand-drawn markup.

## 3. Illustration system

Every illustration is a **single hero object doing one thing** (wobli general description), drawn flat with a thick ink outline, an ink extrusion behind the face, and a slab base plate that supplies the isometric depth. Colours are role classes, never baked hex, so the whole set can be re-skinned.

Each one ships as a React SVG component animated with CSS keyframes on `transform` only:

| Class | Preset | Beat |
| --- | --- | --- |
| `mv-scan` | dish sweeps 8°, signal rings pulse | 7s |
| `mv-bubble` | bubbles rise and pop, liquid settles | 5s |
| `mv-wave` | pennant swings, pole taps | 4.5s |
| `mv-shutter` | lens pushes, flash pops, photo slides | 5s |
| `mv-page` | atom orbit turns, page corner lifts | 6s |
| `mv-type` | cursor blinks, chip bobs | 4s |
| `mv-turn` | gears mesh and turn together | 8s |
| `mv-pop` | date tile pops out of the calendar | 6s |
| `mv-write` | pen writes, line draws, sparkle lands | 6s |
| `mv-spark` | star twinkle, 20-frame beat | 5s |

### General description (sent with every idea)

> Every illustration is a single UI object or device performing one club action on a loop, built for landing-page heroes, section markers and empty states.
>
> - One hero object. A single isometric sticker, like a dish, a camera or a flask, on a slab base. No rooms, no scenery.
> - One clear story. Each loop shows one moment, like scanning, announcing, publishing or building, and reads within a second.
> - Seamless loop. Rest, action, settle, reset. Two to four seconds of story, a long still hold, then the loop closes on the pose it started from.
> - Four inks. Red, blue, yellow and black, with paper and tint for neutrals. No gradients, no shadows, no logos.
> - Morph, don't swap. A tile becomes a date, a screen becomes a check, along a shared outline.
> - Clean parts. Flat geometric shapes, soft rounded corners, one 5-unit stroke weight, detail kept to one or two ink lines.

### Prompt cards

Each card is the exact ask handed to the drawing skill (`fun-isometric`) and the motion skill (`apple-design`).

**1. Hero: radio dish**
- Object: a radio telescope dish on a pedestal, scanning the sky.
- Animation: the dish sweeps eight degrees, signal rings ripple out of the feed horn, a sparkle lands on the peak, then it settles back and holds.
- `/fun-isometric a radio telescope dish on a pedestal scanning the sky, facing top right, motion wiggle, colours brand #E4322B #1B4DFF`

**2. About: flask**
- Object: an erlenmeyer flask with three bubbles.
- Animation: bubbles rise one after another, the top one pops, the liquid line settles, then holds.
- `/fun-isometric an erlenmeyer flask with rising bubbles, facing top right, motion bob, colours brand #FFC53D #E4322B`

**3. Activity: pennant**
- Object: a pennant flag on a pole with bunting.
- Animation: the flag swings once, the pole taps the plate, bunting lags two frames behind, then still.
- `/fun-isometric a pennant flag on a pole with bunting, facing top right, motion wiggle, colours brand #E4322B #FFC53D`

**4. Media: camera**
- Object: a camera with a lens and a photo sliding out.
- Animation: the lens presses in, the flash pops on that frame, a photo card slides out and holds, then retracts.
- `/fun-isometric a camera with a lens and a photo sliding out, facing top right, motion press, colours brand #1B4DFF #FFC53D`

**5. Academic: open book**
- Object: an open book with an orbiting atom above it.
- Animation: the atom orbit turns a half revolution, the page corner lifts and falls, a sparkle on the settle, then hold.
- `/fun-isometric an open book with an orbiting atom above it, facing top right, motion twist, colours brand #1B4DFF #E4322B`

**6. IT: laptop**
- Object: a laptop with a terminal window and a code chip.
- Animation: the cursor blinks twice, a line of code draws, the chip bobs one step, then holds.
- `/fun-isometric a laptop with a terminal window and a code chip, facing top right, motion slide, colours brand #1B4DFF #FFC53D`

**7. Engineering and Innovation: gears**
- Object: two meshing gears with a bolt plate.
- Animation: the large gear turns a quarter, the small gear turns the opposite way at twice the speed, the bolt pops on the settle, then holds.
- `/fun-isometric two meshing gears on a bolt plate, facing top right, motion twist, colours brand #FFC53D #E4322B`

**8. Events: calendar**
- Object: a calendar card with a date tile lifting out.
- Animation: the tile lifts, turns, and settles proud of the card with a sparkle; the ring at the top sways a degree.
- `/fun-isometric a calendar card with a date tile lifting out, facing top right, motion hop, colours brand #FFC53D #E4322B`

**9. Journal: notebook**
- Object: an open notebook with a pen writing a line.
- Animation: the pen writes a stroke, the line draws behind it, a sparkle lands at the full stop, then the pen lifts and holds.
- `/fun-isometric an open notebook with a pen writing a line, facing top right, motion slide, colours brand #E4322B #1B4DFF`

**10–11. Mini stickers: atom, spark**
- Used as floating accents around the hero and section markers.
- `/fun-isometric a single atom with three orbits, facing top right, motion drift, colours brand #1B4DFF #FFC53D`
- `/fun-isometric a four point sparkle, facing top right, motion twinkle, colours brand #FFC53D #E4322B`

## 4. Build order

1. Install and initialise Astryx, read the generated agent docs.
2. Build the `msc` theme (tokens, type, radius, motion) and wire `Theme` in the root layout.
3. Layer the CSS: Astryx reset/base/theme under the legacy surfaces so both worlds coexist.
4. Draw the sticker kit (`Plate`, `Pop`, `Spark`) and the eleven illustrations.
5. Rebuild the header, hero, about, divisions, events, journal and footer.
6. Move copy into `en.json` (i18n rule), verify types, then look at every band in the browser in light mode and at reduced motion.
