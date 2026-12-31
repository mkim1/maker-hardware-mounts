# Which fit to choose

`info CODE` lists the files of a part. The ending of a file's name says what it is for. `add CODE project --fits=cut_side` picks another one.

## Screws

| File | Use it in | Shape |
|---|---|---|
| `_cut` | the part that the screw passes through, head flush | head pocket and clearance hole |
| `_cut_inset` | the same, head 1 mm below the surface | deeper pocket |
| `_cut_surface` | the same, head on top | clearance hole only |
| `_cut_thread` | the part behind, which the screw bites into | thread hole |
| `_cut_onepart` | one part that holds both head and thread | head pocket on a thread hole |

- A joint needs two of them: a clearance hole in front and a `_cut_thread` behind, on the same axis.
- The thread holes for BT2, BT2.6 and BT3 are the best of three sizes in a test print. Those for BT1.6 and BT2.5 follow the same rule and are not tried yet.
- BT screws (self-tapping) cut their own thread in plastic. M screws need a nut, a heat insert or a metal thread.
- Set `reach` to how deep the hole should go. Leave at least 1 mm of hole beyond the screw's tip.
- Choose the length so that a BT screw bites at least twice its diameter.
- Stand-ins carry a frame `seat` where the head rests.

## Magnets

| File | Holds with | For |
|---|---|---|
| `_cut` | glue. Narrow cuts take the extra glue | a face that prints flat, up or down |
| `_cut_friction` | friction, no glue: pressed in with a thumb | the same |
| `_cut_side` | glue | an upright wall: its roof prints without support |
| `_cut_side_friction` | friction | an upright wall |

- **Both ways work.** Glue sockets fit in every plain round and rectangular size that was tried, from 4 to 50 mm. The friction sockets for round magnets were chosen from printed tests with 4, 8 and 25 mm. Take glue when the magnet is pulled hard or often, or when a child could get at a loose one.
- Rectangular magnets without glue: 3 mm thick and more were tried and hold. The 1 and 2 mm thick ones have a slightly looser socket that is expected to fit but was not printed.
- Take the friction file that matches how the face prints. Holes in an upright wall come out wider, so `_cut_side_friction` is drawn smaller. In the wrong place it is too tight or too loose.
- A magnet that holds only by friction has to resist the pull of its partner. Without glue, a pocket that is open at the back or the side is safer: then the pull presses the magnet against plastic (`hardware.md`, "Hidden magnet").
- In an upright wall, the file's Z points out of the wall and its Y points up as printed.
- On a face that points down, sink the hole one layer deeper.
- Two magnets that meet must attract. Tell the person to mark the poles before gluing.
- Keep 1.6 mm of plastic around the glue cuts.

## Dowel pins

| File | Holds |
|---|---|
| `_cut` | the best of three in the test print: 0.3 mm over size, because a small hole prints narrower than drawn |
| `_cut_tight` | 0.05 mm over size: the pin has to be pressed in |
| `_cut_ribs` | for good, with three crush ribs. Tested for D2, D3 and D5 |

- Start with `_cut`. If a pin must never come out, use `_cut_ribs` in that part.
- A hinge: `_cut_tight` or `_cut_ribs` in one part, `_cut` in the other.
- The holes are 10 mm deep. Short pins need a shallower one, so cut it from a higher surface or let the pin stick out.

## Springs

- **Extension springs** hang on a printed post. The screw goes in last, on top of the loop, and closes the post: an open post lets the loop slip off. BA005 to BA008 also need an M2 washer AC002 under the head, because the head alone is narrower than the loop.
- **Torsion springs** lie in a pocket. The lower leg sits in a groove along +X, level with the lowest turn; the upper leg swings just above the surface. A cover, or a BT2.5 screw through the middle (`_cut_thread`), keeps the coil down. Never hold the coil on a printed upright pin: it breaks between its layers.
- Turn a torsion spring only in the direction that winds it tighter, and no farther than `info` says.
- The upper leg needs something to push: a wall, a hook or a slot in the moving part.

## Suction caps

- Flat and mushroom heads go into a keyhole slot. Print that slot in an upright wall or facing the bed. Facing up it still works, but the lip strings.
- Caps with a hole stand in a socket, with a pin or screw through the cross hole.

## Bearings and bushings

- `_cut` is a pocket with crush ribs: the part starts loose and gets tight at the floor. `squeeze` sets how tight.
- Print with 4 walls around the pocket. Most ball bearings here were tested at the default.
- Press on the outer ring only.

## Boards, motors, batteries

- `_mount` gives posts, a cradle or a pocket that becomes part of your print. The screws bite straight into the posts.
- A motor also has a `_strap`, a separate print held by two screws. Print it lying on its side, so that the layers run along the bend, and tighten the screws only until the motor sits still.
- The button XA008 has a `_cap`, a separate print that presses onto it. Its hole is tested: 5.55 mm deep, 7.0 mm wide at the mouth and 6.6 mm at the floor. 6.35 mm deep failed: the button is that tall above its housing, so the cap met the housing. For another push-on cap, too: make the hole shallower than the button is tall, by more than its travel. Here the difference is 0.8 mm.
- Stand-ins don't show the solder joints under a board. Keep 2 mm free there, also from the part in the other half of a case (rule 14 of the skill).
- Boards go onto their posts the wrong way round too. Add a printed stop (rule 16 of the skill).
- XA004 and XA005 are shields. The core board XA003 is bought separately and plugs in at the shield's frame `core`: `joint core_on = fixed(shield.core, core.surface, same_way: true)`. In the assembly steps it goes on after the shield is screwed down.
- Shield and core board often come already pressed together, for example out of a kit. Say so in the step that adds the core board: "The core board may already be on the shield. If it isn't, find the symbols printed on both boards, line them up, and press it on."
- The USB-C port on the core board loads a program and nothing else. People need it rarely, and it can't charge the battery. So don't give it an opening or a free side, and don't turn or move the board for it: place the board for its sockets, its switch and short wires. Opening the case to load a new program is fine.
- Boards without screw holes slide into their holders (XA013, XA014, XA016, XA018, KB001 to KB003, ZC003-A): `info` says from which side, and how much room to leave in front of it. Build that step before anything blocks the way.
- The wire of a servo PG001 or PG002 leaves low on the short side next to the shaft. Both posts of the mount have an opening for it. Leave that side free outside the mount, and push the plug through before the servo goes in.
- The RGB LED KB003 slides into its holder wires first. Its wires are very delicate: leave the first 10 mm behind the LED straight and loose, let no lid or edge press on them, and mount the LED late, so that nobody works around it.
- On the XA004 the core board hangs below the shield, so plug it in before you screw the shield down.

## LED channels

Three grooves, one for each kind of 1 mm COB strip. All were tested with real parts. One wall is straight, the other has a lip that leans in, so the LED snaps in and stays.

| Strip | Entry | Groove |
|---|---|---|
| COB strip 200 mm | KA008 | 1.56 mm wide, 1.37 mm deep |
| COB strip 300 mm | KA009 | 2.37 mm wide, 2.09 mm deep |
| 300 mm strips of the Wireless Lighting Kit | KA011-KA017 | 2.37 mm wide, 2.08 mm deep |

- `_cut` is the groove, to cut into your part. `_rail` is the same groove in a thin rail of its own, 50 mm long, to import. For the 200 and 300 mm strips the wall of that rail is a guess. `info` says what was tested.
- **Print it with the flat side down, lying along the path of the LED.** The flat side is the open one. The groove's length then runs in the plane of the layers. Printed standing up, the thin lip can split between layers.
- KA007, KA008 and KA009 have a small board at one end, and **the board has to be held**, or it hangs on its solder joints. KA007 has the groove for its 100 mm of strip and the holder for the board in one file. For KA008 and KA009 add `"COB end board"` where the groove ends: the strip leaves it at Y = -8.5 mm. Your part must be at least 8.3 mm thick there, and the slot for the wire goes on to where the wire leaves.
- In the steps: plug the wire into the board, tuck the board's strip end under the two hooks, press the socket end down until it clicks, then press the strip into its groove, starting at the board.
- For a longer or curved groove, sweep the outline along the path. Draw it where the path starts, square to it. The outlines (x across, z up, 0 is the surface):

```
KA008: [[0.779 mm, -0.416 mm], [0.43 mm, -0.01 mm], [0.851 mm, 0.5 mm], [-0.779 mm, 0.5 mm], [-0.779 mm, -0.522 mm], [-0.764 mm, -0.688 mm], [-0.72 mm, -0.848 mm], [-0.648 mm, -0.995 mm], [-0.551 mm, -1.124 mm], [-0.433 mm, -1.23 mm], [-0.298 mm, -1.309 mm], [-0.152 mm, -1.358 mm], [0, -1.374 mm], [0.152 mm, -1.358 mm], [0.298 mm, -1.309 mm], [0.433 mm, -1.23 mm], [0.551 mm, -1.124 mm], [0.648 mm, -0.995 mm], [0.72 mm, -0.848 mm], [0.764 mm, -0.688 mm], [0.779 mm, -0.522 mm]]
KA009: [[1.187 mm, -0.634 mm], [0.65 mm, -0.01 mm], [1.072 mm, 0.5 mm], [-1.187 mm, 0.5 mm], [-1.187 mm, -0.795 mm], [-1.164 mm, -1.048 mm], [-1.097 mm, -1.291 mm], [-0.987 mm, -1.516 mm], [-0.839 mm, -1.712 mm], [-0.659 mm, -1.873 mm], [-0.454 mm, -1.993 mm], [-0.232 mm, -2.067 mm], [0, -2.092 mm], [0.232 mm, -2.067 mm], [0.454 mm, -1.993 mm], [0.659 mm, -1.873 mm], [0.839 mm, -1.712 mm], [0.987 mm, -1.516 mm], [1.097 mm, -1.291 mm], [1.164 mm, -1.048 mm], [1.187 mm, -0.795 mm]]
KA011-KA017: [[1.189 mm, -0.614 mm], [0.67 mm, -0.01 mm], [1.091 mm, 0.5 mm], [-1.189 mm, 0.5 mm], [-1.189 mm, -0.776 mm], [-1.166 mm, -1.029 mm], [-1.099 mm, -1.273 mm], [-0.989 mm, -1.498 mm], [-0.842 mm, -1.695 mm], [-0.662 mm, -1.857 mm], [-0.456 mm, -1.977 mm], [-0.234 mm, -2.051 mm], [0, -2.076 mm], [0.234 mm, -2.051 mm], [0.456 mm, -1.977 mm], [0.662 mm, -1.857 mm], [0.842 mm, -1.695 mm], [0.989 mm, -1.498 mm], [1.099 mm, -1.273 mm], [1.166 mm, -1.029 mm], [1.189 mm, -0.776 mm]]
```

```
sketch groove_section on yz(-60 mm) {
  groove = polygon(OUTLINE)
}
groove = cut(groove_section, along: [[-60 mm, 0, 0], [0, 0, 0], [40 mm, 30 mm, 0]], bend: 20 mm)
```

## Magnetic power connector XE003

Two round halves of 7 mm that snap together and carry power, 5 V and 1 A at most. For modules that people join and rearrange.

**Two kinds.** One half has a small pin in the middle, the other a flat contact. Bambu calls them male and female. Each connects only to the other kind.
- Give every module the same kind where power comes in, and the other kind where it goes out. The base has only "out". Then any module fits on any other.
- Two outputs, or two inputs, never connect. Make them look different in the print, so nobody has to try: a foot against a socket, a step, a mark.
- A pack holds two of each kind. Modules with one "in" and one "out" use packs up evenly. Every extra "out" leaves an "in" over. Count both kinds before you give the number of packs.
- The contacts are round, one inside the other, so a module may be turned to any angle. It needs no key for polarity.

**Let it float.** The halves have to meet squarely, and small errors in a print are enough to spoil that. Don't screw them down and don't glue them. Give each one a pocket with 0.3 mm of play on every side, in depth too. The magnets then pull the two halves in line. This pocket was checked on the computer, not in a print yet: suggest printing one pair first.

```
// Z = 0 is the outside face. The connector goes in from behind.
sketch board_plan on xy(-3.2 mm) { room = rect(8.3 mm, 19.6 mm, center: [-0.05 mm, 0]) }
board_room = cut(board_plan, depth: 20 mm)
sketch can_plan on xy(1 mm) { room = circle(d: 7.6 mm, center: [-0.05 mm, 0]) }
can_room = cut(can_plan, depth: 10 mm)
frame contact = place(origin: [0, 0, -10.4 mm], z: [0, 0, 1], x: [1, 0, 0])
```

- Join the stand-in's frame `surface` to `contact`. Its round end is then flush with the outside face, so two halves touch when two prints do.
- Behind the board, a cover with two ribs of 5 x 4 mm at Y = 7 and -7 keeps it in. They end at Z = -4.7, which is 0.3 mm behind the board.
- The socket stands in the middle of the back and faces +X. Leave 12 x 6 mm there for the plug, and a loose bend in the cable, so that it doesn't pull the connector to one side.
- The print carries the load, not the connector: a lip, a step or extra magnets hold a module in place. If extra magnets are used, check that they pull the same way as the connector.
- In the steps: "It should wiggle a little. Don't glue it."

## Wireless Lighting Kit

- KC023 is the control board, the 77 mm transmitter coil, their 100 mm cable and 20 beads. Receivers KC024 (50 mm) and KC025 (15 mm) and the strips KA011-KA017 are sold on their own, and so are the beads.
- Keep every receiver and bead 10 mm or more above the transmitter coil, parallel to it. The page gives a range of up to 140 mm; light fades with distance.
- Bambu's limit for everything lit at once is 1 W. Don't let two receivers touch.
- The coils KC023-B and KC024 snap in: one edge under the two fixed hooks, then press the other side down until the two posts click. No glue. To take a coil out, bend the posts outward.
- No metal near the coils: no screws, magnets or heat inserts between or beside them.
- The board needs 5 V, 2 A over USB-C. Leave its port and button in reach, and air above its silver heatsink.
- A receiver connects to its strip with a 50 mm SH1.0 cable. That short cable decides where the strip can start.

## Wireless Charger Kit K012

- One box holds the charger board (K012-A) with its coil (K012-B), a switch board (K012-C), two power splitter boards (K012-D), ten LED lights (K012-E: eight with a 45 mm wire, two with 150 mm), three connecting wires (one short, two long), two clear light guide rods (K012-F), four foam feet (K012-G), a gear motor, and screws. None of these is sold on its own under that ID, so list the kit K012 once under bought parts.
- Board and coil are one piece: the coil hangs on two 90 mm wires. Plan both places together, and put them in together.
- The coil lies flat, winding toward the phone, under a thin flat plate. No metal, magnets or screws in the area of the coil.
- The board has a red capacitor that Bambu's 3D model lacks. It is drawn 6 mm high, which is an estimate: leave 7.5 mm above the board there, or ask the person to measure it.
- The gear motor has the body of LA002 to LA004: `add LA002` for its cradle.
- The kit charges phones with 5 to 15 W over USB-C. Leave the port, the slide switch and some air around the board.

## Music boxes K014 and K015

- K014 is wound with a key from behind, K015 is turned with a crank. Both stand on a flat wall and are held by the three M3x8 screws from their box, put in from the other side of that wall. Don't buy screws for them.
- The wall has to be 4 mm thick at the screws. In a thicker wall the cut file widens the holes behind that, so that the heads sink in.
- K014: the key hole has to stay reachable. K015: the crank needs a free circle of about 24 mm beside the box, and an opening in any side wall that it passes.
- Let the wall be the sound board: thin, wide and in one piece with the box.

## Wind-up walker MD001

- `add MD001` gives a cut for the underside of a figure. Its Z = 0 is that underside. It follows Bambu's own cut-out for this part, so figures made for it work the same way.
- Keep the figure light and its weight low and centered over the feet, and let nothing hang lower than the rim of the hole.
- The knob sits on the +X side of the cut. Turn the cut so that the knob comes out where fingers can reach it, and don't make the wall there thicker than 4 mm.
- The knob does not come off. It slides in with the walker through a slot that is open at the rim; don't close that slot. In the build steps: turn the walker so that the knob points at the slot, then push it in. Say not to wind it too tight.

## Levitation kit ZC008

- `add ZC008-A` gives posts for the base, `ZC008-B` the seat in the thing that floats, `ZC008-C` the touch switch behind a wall, `ZC008-D` the power socket.
- The floating thing weighs about 80 g with its magnet, 200 g at most, and its weight sits low and on the axis. Its underside hangs about 15 mm above the base.
- No iron or magnets within 20 cm: no steel screws, inserts or bearings in the base's lid or in the floating part. The M3 or BT screws that hold the base sit at its corners and have to be non-magnetic (stainless 316 or nylon).
- The base gets warm. Holes in the bottom and in the side walls, and no plastic against its metal plates.
- In the steps: the person holds the magnet level above the middle until it is caught. That takes a few tries.

## Clock movement MH011

- MH011: dial 2 mm thick at the hole. The hands reach 47 mm from the middle, so make the dial 100 mm wide or more, and keep marks lower than 3 mm. The back stays open for the knob and the AA cell. A hole near the top of the back hangs it on a screw.

## Watch ZC037

One kit makes one wristwatch. In the box: the quartz movement, its stem, a metal hour wheel, 2 dial washers, 2 hour hands, 2 minute hands, a domed crystal 40.5 mm wide, 5 small screws, and a sticky pen that picks up the small parts. Case, dial, crown, the ring around the movement, case back and strap are printed. The sizes come from Bambu's drawings and from its own watch case, the MakerWatch. Nothing of it was test printed for this library yet, so say so, and print the crystal rim and the movement's seat as small tests first.

| Part | File | Holds it |
|---|---|---|
| Movement in a soft ring | `ZC037-C` | a printed TPU ring; the case back presses on it. No glue. The usual way for a watch that is worn |
| Movement straight in the dial | `ZC037-A` | two dots of glue or the case back. For a desk piece or a watch of one hard plastic |
| Crystal | `ZC037-B --fits=cut_friction` | snaps in. `cut` is the wider seat, for glue |
| Crown | `ZC037-D` | a drop of glue on the stem |
| Case back | `ZC037-E --fits=cut,cut_thread` | 4 of the 5 screws, H1.5 hex key |
| Hands, screws | `add ZC037-HOUR-HAND`, `ZC037-MINUTE-HAND`, `ZC037-SCREW` | hands are pressed on |

**Layers, from the dial side of the movement toward the eye:**

| Distance | What |
|---|---|
| 0 to 0.8 mm | dial over the movement, with a 2.2 mm hole. Bambu's is only 0.4 mm there. Never more than 1.5 mm with the washer, or the hour hand touches it |
| below 1.8 mm | everything on the dial within 12 mm of the middle: the hands sweep above it |
| 1.95 to 2.4 mm | hour hand, 8.5 mm long |
| 2.45 to 2.75 mm | minute hand, 11.5 mm long, and the end of the post |
| 3 mm or more | underside of the crystal's edge. Numbers near the rim may rise to 4.5 mm, more than 13 mm from the middle |

- The case is about 46 mm wide and 11 mm high in Bambu's watch. The movement is only 13.8 x 18.2 mm, so there is room for screws at the corners: Bambu has them 11.7 and 16.2 mm from the middle.
- The stem runs 1.1 mm behind the dial side and comes out at the side of the 3 or the 12, 24.8 mm from the middle at most. Put the hole of `ZC037-D` on that line. The crown needs 3 mm of the stem, so the outside of the case is 18 to 21.5 mm from the middle there. The crystal's rim is wider than that: cut a notch, 9 mm wide, into the side below the rim, and let the crown sit in it.
- The case back comes off with the four screws: the coin cell SR626SW behind it lasts about a year. Never glue the back on.
- It isn't waterproof. Rain is fine, a shower isn't. Say so in the guide.
- Strap: TPU, for a wrist of 140 to 175 mm. A piece of 1.75 mm filament makes the pivot pin. Leave 0.3 mm of room around it.
- Small parts: keep them away from small children, and say so in the guide.

**Order of the steps:** movement into the ring; ring into the case from behind, with the washer between movement and dial; stem in from the side, until it clicks; hour hand, then minute hand, pressed on straight from the front, both pointing to 12; turn the crown once around the clock and see that the hands touch nothing; wipe and snap in the crystal; close the back with four screws; cut the stem to length and glue the crown on; strap. The movement lies on something soft with a hole for the battery side while the hands go on. Pick up the hands with the sticky pen, and never press on them from the side.

## Mouse MH002

- The height of the board above the table decides if the sensor works. Keep the base plate 2 mm thick and the posts as they are.
- The cover is 1.2 mm thick at the buttons and free on three sides, so a click bends it. It touches each switch without pressing it.
- The AA cell lies beside the board. Put its lid where the hand doesn't press.

## Boat motor MH010

- The back wall of the boat is 3 mm at the clip. A motor hangs low and far back: put weight, such as the cabin, toward the front.
- Print the hull in one piece with 4 walls, or seal it. Check the float line in the design: weight in grams equals the water it pushes aside in cubic centimeters.

## Bubble machine ZC006, water pump ZC004

- Soap and water run down: keep cells, switches and boards above or in their own room, and lead the tube with a low loop so drops fall off.
- The kits ZC004 and ZC005 also hold a ready pump gearbox made for toy pistols. It isn't in this library.

## Vacuum ZC011

- Order of the air: nozzle, dust chamber, filter ZC011-E, fan ZC011-A, a wide way out. Every joint in front of the fan has to be tight: a lip with foam or a printed TPU ring.
- The board ZC011-B sits in the air that comes out of the fan. The pack ZC011-D goes low in the handle side, for balance.

## Sound and motion electronics ZC007 and ZC010

- Main board, button board, speaker, one 18650 cell (cradle PC001) and two LED strips of 435 x 10 mm, 5 mm screws included. For any project that lights up or makes a sound when it is moved.
- The motion sensor is on the main board: fix that board firmly to the part that moves.
- The sounds are files on its TF card. Bambu's manual on the store page says how to change them.
- The metal tubes that come with these kits aren't modeled here.
