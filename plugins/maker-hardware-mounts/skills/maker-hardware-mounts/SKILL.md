---
name: maker-hardware-mounts
description: Ready-made mounts, holes and look-alike models for Bambu Lab Maker's Supply hardware. Use it when someone designs a 3D print around that hardware, in 3D Builds or in another CAD program. It covers screws, nuts, heat inserts, magnets, bearings, springs, CyberBrick boards, joysticks, motors, servos, gears, timing belts, fans, batteries, lamp kits, LEDs and their cables. Use it also to choose such parts, to look up a store ID, pack size or wire length, or to write build steps that use them.
license: MIT
---

# Maker hardware mounts

379 entries for parts from Bambu Lab's Maker's Supply store. Each has hole or mount files with measured sizes, a model of the real part in its real colors, the store ID, and a note on whether the fit was tried with real hardware. Sizes come from Bambu's own models and listings. This is an unofficial project.

Don't guess a size for one of these parts and don't redraw one. Look it up here. If something isn't here, say so and ask for a measurement. `find` also names store items that this library leaves out, and why. `data/not_covered.json` has the date when the store was last compared: tell the person if they mention a newer part.

## Find and copy parts

`scripts/get.mjs` needs only Node. It reads this folder and the project folder you name, writes part files there, and uses no network. SKILL below is the folder that holds this file.

```
node SKILL/scripts/get.mjs find joystick
node SKILL/scripts/get.mjs info XA011
node SKILL/scripts/get.mjs add XA011 project
node SKILL/scripts/get.mjs packs AA093=10 AA222=4
node SKILL/scripts/get.mjs steps project
node SKILL/scripts/get.mjs wires XA011
node SKILL/scripts/get.mjs power IC001 IA005 LA008+IA007 KA009=2
node SKILL/scripts/get.mjs cable XC006 project joystick.socket_1 radio.socket_2 --places=places.txt --name=joy_a
node SKILL/scripts/get.mjs belt RD006 20 40
node SKILL/scripts/get.mjs pulley RD006 project --teeth=20 --bore=5
```

`add` prints the line that places the part, its screws, its cables, and whether the fit was tested. Without Node, read `data/index.json` for the file that holds a part. Each file in `parts/` is plain text: facts first, then one section for each part file.

## Rules for every build

These hold for any design that uses bought parts. The list will grow.

1. **Only store parts and prints.** Everything in the design is either a Maker's Supply part or printed. The person needs no other shop and no workshop: no metal, wood or acrylic to cut, no bar, sheet, weight, spring or damper from elsewhere, no saw, drill or vise. Fine to ask for: filament, glue, tape, grease, batteries, and common tools such as a hex key, screwdriver, tweezers, pliers, knife, sandpaper, or an iron for heat inserts. Check this when you choose how the thing works, before you model it. If an idea needs another material, take another idea: `reference/hardware.md`, "Do it with store parts", has weights, slow motion and more. If nothing else works, say so and ask before you design. The person may always choose to bring in something of their own.
2. **Few kinds of screws.** Use as few types and lengths as you can, as long as no joint gets weaker or works worse. Many boards already share the BT2x6 screw (AA093), and a lid can often use it too: with a 1.7 mm deep head pocket and 1.5 mm of plastic under the head, 4.3 mm of thread holds in the post.
3. **Design to the pack.** Pack sizes shape the design, not only the shopping list. Most small screws come 20 to a pack: if 20 would do, don't design with 21. Count while you still choose the joints, before you model them, and run `packs` on the list. When a few parts would open a new pack, change the design: fewer fasteners in a lid that has a lip, a snap fit where it is strong enough, or a type that is in the design already and has some left over. The same goes for magnets, bearings, pins, springs and cables. Never drop a screw that a joint needs. Run `packs` again when the design is done, and give the result as the shopping list in your reply. Only the build steps leave pack sizes out.
4. **Lean towards common parts.** Every part in this library is fine to use. Some are marked `PREFERRED`, because makers often have them at hand: `find preferred` lists them and what each is for, such as CB004 for a very strong magnet and CA003 for a less strong one. When the design needs something in that range, take the preferred part if it does the job as well. Take another one when the preferred part is too large, too heavy, too weak, too long for the wall, or would add one more kind of screw. Never bend a design around it, and never change a size that a module sets, such as the screw of a board. In the same way, socket-head screws (SHCS) are the usual choice over button-head ones (BHCS). That is a preference, not a rule: a button head is right where the design or the person wants it.
5. **Modules arrive assembled.** A joystick's metal stick, a button's cap, a rocker's lever and a knob's shaft are part of their module. Show each module as one piece, and never write a step that installs those bits. A printed cap that goes on top is a separate part and does get a step.
6. **Show the real thing.** Put the stand-in from this skill in the design for every bought part, with its own colors. Keep its ID and name in the title and designation.
7. **Prefer tested fits.** `find` and `info` say what was tried with real hardware, and what failed. "Expected to fit" means that the same design was tested in another size: treat it like a tested one. Never use a fit that failed when another one is there. Use an untested one when it's the right part, tell the person, and suggest printing a small test piece of that fit first.
8. **Plan the wires.** Every cable gets its real plugs, its real length, its colors, a way to go, and a place for the length that is left over. See below.
9. **Leave room to work.** A screwdriver has to reach each screw straight on, a plug has to reach its socket with the part in place or in an earlier step, and a battery, its switch and a charging port have to stay reachable. The USB-C port on the CyberBrick core board XA003 is no charging port: it only loads a program, which is rare. On the transmitter XA005 and the receiver XA004, give it no opening, and never choose the place of the board because of it.
10. **Say what isn't known.** Which socket a cable goes to, how a board is programmed, and polarity are in Bambu's manuals. Name the manual. Don't draw a guessed circuit.
11. **Plug and play.** Maker's Supply projects need no soldering. Connect everything with the store's cables, splitters and boards. Never ask for solder, a cut or stripped wire, heat-shrink, a fuse, a resistor, a multimeter or loose electronic parts. The Power Distribution Board IA005 already cuts the power on overload or a short circuit, so add no protection of your own. Plan the current instead: `reference/power.md`. If an idea can't work without soldering, say so and offer one that can.
12. **One power cord.** Plan the power of the whole design before you choose a light or a motor, and aim for one cord. Parts with a USB plug soldered on (the TT motor LA001, the light puck MH001, the strip KA004) take a cord each. So when a design has a light on the Power Distribution Board IA005 and something that turns, use an N20 motor (LA002 to LA008) on the same board, not a TT motor. The same goes the other way round: no light puck next to a motor that runs from the board. Run `power` on the parts, sources included: it counts the cords and adds up volts and amps. Sometimes two cords are right, for example for a 24 V strip or a kit with an adapter of its own. Then tell the person how many and why. `reference/power.md` has the rest.
13. **Read "Know first".** `add` and `info` print it for parts that have a catch, such as the Power Distribution Board IA005 (one side for switches and jumpers, the other for devices), the magnetic power connectors XE003, and the servos PG001 and PG002 (their screws are in the box).
14. **Leave room for solder and plugs.** Stand-ins show the sockets and some long pins, but not the solder joints under a board. Keep 2 mm free under all of it, and more where `info` lists something lower. Behind each plug the wires need room to bend, and thick battery wires need far more than thin ones: `reference/wires.md`, "Room past the plug".
15. **Prove that it closes.** "No overlap" in the finished position isn't enough. A printed remote passed that check with 0.6 mm to spare, and didn't close. For a case with hardware in both halves:
    - Count in what the model leaves out: plugs, the bend of their wires, 2 mm of solder, and the spare cable.
    - Bring the halves together as a person does, straight and tilted, from 12 mm open, in steps of 1 mm or less at the end. At each step, measure the least gap from the hardware in one half to everything in the other.
    - Do it again with one half 1 mm off to each side.
    - Aim for 3 mm between hardware in opposite halves, and 1 mm from hardware to a printed wall. Only the 0.6 mm that failed comes from a print. These two are estimates.
    - Put the way that works in the closing step, such as "bring them straight together, then slide up".
16. **One way in.** Every board here with two or four screws has symmetrical holes. It goes onto its posts turned around or face down just as well, and in a tight case that can keep the halves from closing. Add a printed stop beside a corner, a socket or the USB port that lets the board in one way only. Then try every other way on the model: each one has to hit the stop. Say in the step which way is right (`reference/build-it.md`, "Which way round").

## Place a mount or a hole in 3D Builds

Every file has Z = 0 on the surface of your part, with Z pointing out of it. A `_mount` is added to your part, a `_cut` is taken away.

```
posts = import("xa011_mount.part", origin: [-20 mm, -10 mm, 0])
pocket = cut(import: "ea001_cut.part", origin: [30 mm, 0, 0])
```

- `origin:` is where **your** zero lies in the file's own axes, so a spot at X, Y on a surface at height Z is `[-X, -Y, -Z]`. The name `origin:` must be there.
- Turned counterclockwise at X, Y:
  - 90°: `origin: place(origin: [-Y, X, 0], z: [0, 0, 1], x: [0, -1, 0])`
  - 180°: `origin: place(origin: [X, Y, 0], z: [0, 0, 1], x: [-1, 0, 0])`
  - 270°: `origin: place(origin: [Y, -X, 0], z: [0, 0, 1], x: [0, 1, 0])`
- To change a size, name the file first: `use m = part("xa011_mount.part", seat: 8 mm)`, then `import(m, origin: ...)` or `cut(import: m, ...)`. Usual params: `seat` is a board's height, `fit` adds room across, `reach` is a hole's depth, `squeeze` is how hard a bearing's ribs press.
- The warning "The finished part is 2 separate pieces" about a `_mount` file is harmless: its posts join when you import it into your part.
- Some entries have both a `_mount` and a `_cut`. Import the mount first, then cut.
- The stand-in has a frame `surface` for the same spot. Give your part a frame there, and join the two: `joint on = fixed(tray.joy_spot, joystick.surface, same_way: true)`. If you changed `seat`, move your frame by the difference.
- A `_strap` is a separate print over a motor or battery, and a `_cap` one that presses onto a button. Both have the same frame `surface`.

`reference/fits.md` says which hole to choose for screws, magnets, bearings and LEDs, and how to print them.

## More guides

Read the one that fits before you design:

- `reference/hardware.md`: weights, slow motion and other jobs done with store parts; how to hold bought parts in a print. Crush ribs, magnets and their poles, flat roofs, holes that print face down, heat.
- `reference/power.md`: anything electric. One cord for the whole design, which source and which motor, volts and amps, batteries, which cable goes from what to what.
- `reference/lamps.md`: any lamp or light. The light puck MH001 with its USB cable, shades, LED strips.
- `reference/belts.md`: anything that turns. Timing belts, pulleys with matching teeth or smooth ones, gear kits, motors.
- `reference/fits.md`: which hole to choose, and rules for single parts and kits.

A kit with several parts has one entry for each: `info MH001` lists MH001-A, MH001-B and so on. The kit is bought once, so name its ID once.

## Build it

The person should see every bought part on the table with its ID and name, then see it go in at the step that needs it. `reference/build-it.md` has the pattern and an example. In short:

- Model every bought part with a stand-in. Only what can't be modeled goes in `buy`: filament and cells.
- In the note of the step that uses it, write the count, a name that a person understands, and the ID in brackets: "1 × 3x20 mm steel pin (DA020)". Never the ID alone. `add` prints the name to use. No pack sizes and no "13 in all": while building, nobody needs them.
- Work lies flat on the table, with the side that is worked on facing up. A part that something is added to stays standing the way it stands in the finished design until a move turns it, so give each one `{"on": "cover", "up": "-y"}` before its first `add`. `reference/build-it.md`, "Lay every part down".
- When the tab is written, run `steps FOLDER`. It finds things that are neither from the store nor printed, parts that stand on end, IDs without a name, and pack sizes. Fix what it lists.
- Give each group of screws its own body, so that each step adds only the ones it uses.
- A cable is one part, plugs and wires together, drawn by `cable`. It lies on the table whole, and goes in with one move. Don't use the `wires` of a Build it step for cables with plugs: the plugs then lie on the table bare, and the wires jump while they move.
- Wherever the core board XA003 goes onto a shield (XA004 or XA005), write: "The core board may already be on the shield. If it isn't, find the symbols printed on both boards, line them up, and press it on."

- The RGB LED KB003 has very delicate wires. Every step that handles it warns: "Careful: the thin wires break off easily. Hold the LED by the edges of its small board, never by the wires." `steps` checks this.

## Wires

Run `wires CODE` for each part with a plug or a lead, and read `reference/wires.md` before you lay out the inside of a case. In short:

- The lengths are real, and you can't cut them. Place parts so that the cable reaches along the way it will really take. Whatever is left over needs a home: a round post to wind it on, or a pocket.
- Past each plug, leave at least 3 mm for SH1.0, 5 mm for PH2.0 and 8 mm for XH2.54, the plug of the CyberBrick battery.
- Use the plug the cable has. Board cables have small white plugs and plain wires. Only servos and push rods have the flat orange, red and brown cable with a black servo plug.
- `cable ID FOLDER A B` draws the cable as one part, at its full length, from socket to socket, and winds the spare length around a post that you name. Run it when the parts at both ends have their final places, and again when one of them moves.

## LED channels

COB LED strips press-fit into grooves that were tested with real parts: `add KA008` for the 200 mm strip, `add KA009` for the 300 mm strip, `add KA011` for the strips of the Wireless Lighting Kit. The 200 mm groove is narrower than the others, so don't swap them. Print the part lying down along the path of the LED, flat side down. The outlines for a curved path are in `reference/fits.md`.

## Wireless lighting

The Wireless Lighting Kit lights strips and beads without a wire to the lamp shade. `find wireless` lists its board, transmitter coil, receiver coils, strips and beads. Rules for its coils are in `reference/fits.md`, and so are the ones for the other kits: wireless charger, levitation, clock, mouse, music boxes, walker, boat motor, bubble machine, vacuum and sound electronics.

## In another CAD program

The rules above hold everywhere. For sizes, read the part's section in `parts/`: each file lists plain sketches, heights and hole positions in millimeters, which you can rebuild with your CAD program's own tools. `info` gives the outline, the board height, the screw positions and the sockets.

## When you hand over

Tell the person which fits were tested and which weren't, the smallest gap when a case closes and where it is, how the design is powered and with how many cords, the store list with packs (from `packs`), and anything that they have to look up in Bambu's manuals.
